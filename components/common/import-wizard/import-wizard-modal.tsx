"use client";

import { useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { DocumentDownload } from "iconsax-reactjs";

import { Spinner } from "@/components/animations";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { DragNDrop } from "@/components/ui/form";
import FormModal from "@/components/ui/form-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "@/components/ui/table";
import {
  useApplyMapping,
  useCommitImport,
  useImportErrorReport,
  useImportTemplate,
  usePreviewMapping,
  useRollbackImport,
  useStartImportJob,
  useValidateImport,
} from "@/lib/imports/hooks";
import {
  importFileSchema,
  type ImportFileFormData,
} from "@/lib/imports/import-file-schema";
import type { ImportRecord, ImportRow } from "@/lib/imports/types";

const TOTAL_STEPS = 4;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Import entity, e.g. `syllabus_topics` or `standards`. */
  entityType: string;
  /** Sent as `context[key]` beside the file, e.g. the draft version id. */
  context?: Record<string, string>;
  templateLabel: string;
  templateHint?: string;
  /** Invalidated after a commit or rollback. */
  invalidateQueryKeys?: QueryKey[];
  onCommitted?: (job: ImportRecord) => void;
}

type WizardStep = 1 | 2 | 3 | 4;

/** `preview-mapping` maps field → file header; apply-mapping wants the inverse. */
function flipMapping(expectedColumns: Record<string, string>) {
  const mapping: Record<string, string> = {};

  for (const [field, header] of Object.entries(expectedColumns)) {
    if (header) mapping[header] = field;
  }

  return mapping;
}

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatErrors(errors: unknown): string {
  if (!errors) return "";
  if (typeof errors === "string") return errors;
  if (Array.isArray(errors)) return errors.map(String).join(" · ");
  if (typeof errors === "object") {
    return Object.entries(errors as Record<string, unknown>)
      .map(([, value]) =>
        Array.isArray(value) ? value.map(String).join(" · ") : String(value)
      )
      .join(" · ");
  }

  return "";
}

function rowDetails(row: ImportRow) {
  const values = Object.values(row.mapped_data ?? row.raw_data ?? {})
    .filter(Boolean)
    .slice(0, 3);

  return values.length > 0 ? values.join(" · ") : "—";
}

function ResultBadge({ row }: { row: ImportRow }) {
  const value = row.status.toLowerCase();
  const isInvalid = value === "invalid" || value === "error" || value === "failed";
  const isSkipped = row.is_duplicate || value === "skipped" || value === "duplicate";

  const className = isInvalid
    ? "bg-[#FDF6EC] text-error-200"
    : isSkipped
    ? "bg-neutrals-100 text-neutrals-700"
    : "bg-[#EDFDFA] text-success-200";

  return (
    <span
      className={`rounded-[12px] px-2.5 py-0.5 text-[0.75rem] leading-[1.2] ${className}`}
    >
      {isInvalid ? "Invalid" : isSkipped ? "Skipped" : "Valid"}
    </span>
  );
}

function CountCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-ml border border-primary-100 bg-primary-bg px-4 py-3">
      <Text scale="caption" className="text-neutrals-700">
        {label}
      </Text>
      <Text scale="highlight" weight="accent" className="text-neutrals-900">
        {value}
      </Text>
    </div>
  );
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * Generic CSV import wizard shared by the syllabus topic and standard imports:
 * upload → map columns → validate → commit/rollback, backed by `/imports`.
 */
export default function ImportWizardModal({
  open,
  onOpenChange,
  title,
  entityType,
  context,
  templateLabel,
  templateHint = "CSV · required",
  invalidateQueryKeys = [],
  onCommitted,
}: Props) {
  const queryClient = useQueryClient();

  const [step, setStep] = useState<WizardStep>(1);
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<ImportRecord | null>(null);
  // Bumped on every close, so a mutation that resolves after the user closed
  // (or after they reopened and started a new import) can't touch this session.
  const sessionRef = useRef(0);

  const methods = useForm<ImportFileFormData>({
    resolver: zodResolver(importFileSchema),
    defaultValues: {},
  });

  const startJob = useStartImportJob();
  const preview = usePreviewMapping(jobId ?? "", {
    enabled: Boolean(jobId) && step === 2,
  });
  const applyMapping = useApplyMapping(jobId ?? "");
  const validateJob = useValidateImport(jobId ?? "");
  const commitJob = useCommitImport(jobId ?? "");
  const rollbackJob = useRollbackImport(jobId ?? "");
  const errorReport = useImportErrorReport(jobId ?? "", { enabled: false });
  const template = useImportTemplate(entityType, { enabled: false });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      // Invalidate in-flight callbacks from the session being closed.
      sessionRef.current += 1;
      methods.reset();
      setStep(1);
      setJobId(null);
      setJob(null);
    }
    onOpenChange(nextOpen);
  }

  function invalidate() {
    for (const key of invalidateQueryKeys) {
      queryClient.invalidateQueries({ queryKey: key });
    }
  }

  async function handleDownloadTemplate() {
    const { data } = await template.refetch();
    if (data) saveBlob(data, `${entityType}_template.csv`);
  }

  async function handleDownloadErrors() {
    const { data } = await errorReport.refetch();
    if (data) saveBlob(data, `${entityType}_errors.csv`);
  }

  /** True while the session that started a request is still the open one. */
  function isCurrent(session: number) {
    return session === sessionRef.current;
  }

  const onSubmit = (values: ImportFileFormData) => {
    const session = sessionRef.current;

    startJob.mutate(
      { file: values.file, entityType, context },
      {
        onSuccess: (createdJob) => {
          if (!isCurrent(session)) return;

          setJobId(createdJob.id);
          setJob(createdJob);
          setStep(2);
        },
      }
    );
  };

  function handleMapAndValidate() {
    if (!jobId || !preview.data) return;

    const session = sessionRef.current;

    applyMapping.mutate(
      { column_mapping: flipMapping(preview.data.expected_columns) },
      {
        onSuccess: () => {
          if (!isCurrent(session)) return;

          validateJob.mutate(undefined, {
            onSuccess: (validatedJob) => {
              if (!isCurrent(session)) return;

              setJob(validatedJob);
              setStep(3);
            },
          });
        },
      }
    );
  }

  function handleCommit() {
    if (!jobId) return;

    const session = sessionRef.current;

    commitJob.mutate(undefined, {
      onSuccess: (committedJob) => {
        // The rows landed whatever the modal is doing, so refresh either way.
        invalidate();

        if (!isCurrent(session)) return;

        setJob(committedJob);
        setStep(4);
        onCommitted?.(committedJob);
        toast.success("Import complete.");
      },
    });
  }

  function handleRollback() {
    if (!jobId) return;

    const session = sessionRef.current;

    rollbackJob.mutate(undefined, {
      onSuccess: () => {
        invalidate();

        // Never close a session that was opened after this one closed.
        if (!isCurrent(session)) return;

        toast.success("Import rolled back.");
        handleOpenChange(false);
      },
    });
  }

  const totalRows = job?.total_rows ?? 0;
  const invalidRows = job?.error_count ?? 0;
  const skippedRows = job?.skipped_count ?? 0;
  const validRows = Math.max(totalRows - invalidRows - skippedRows, 0);
  const rows = job?.rows ?? [];
  const isMapping = applyMapping.isPending || validateJob.isPending;

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description="Download the template, then upload your file"
      step={{ current: step, total: TOTAL_STEPS }}
    >
      <div className="flex flex-col gap-8 sm:min-h-[348.6px]">
        {step === 1 && (
          <>
            <div className="flex flex-wrap items-center gap-4 rounded-ml border border-primary-100 bg-primary-bg p-4">
              <div className="h-fit flex-1">
                <Text scale="content" className="text-neutrals-700">
                  {templateLabel}
                </Text>
                <Text scale="caption" className="text-neutrals-700">
                  {templateHint}
                </Text>
              </div>

              <Button
                type="button"
                variant="secondary"
                leftIcon={
                  <DocumentDownload size={16} className="text-primary" />
                }
                className="h-max"
                loading={template.isFetching}
                onClick={handleDownloadTemplate}
              >
                Download template
              </Button>
            </div>

            <FormProvider {...methods}>
              <form
                id="import-wizard-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void methods.handleSubmit(onSubmit)(event);
                }}
                className="flex min-h-0 flex-1 flex-col [&>div]:flex [&>div]:min-h-0 [&>div]:flex-1 [&>div]:flex-col"
              >
                <DragNDrop
                  name="file"
                  label="CSV here"
                  accept={{ "text/csv": [".csv"] }}
                  className="flex-1"
                  onDropRejected={() =>
                    methods.setError("file", {
                      message: "Only CSV files are accepted",
                    })
                  }
                />
              </form>
            </FormProvider>

            <div className="flex items-center gap-6 *:flex-1">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="import-wizard-form"
                size="lg"
                className="w-full"
                loading={startJob.isPending}
              >
                Upload
              </Button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex flex-col gap-1">
              <Text scale="content" className="text-neutrals-900">
                Map your columns
              </Text>
              <Text scale="caption" className="text-neutrals-700">
                We matched what we could. Check each SkoolPro field is pointing
                at the right column before validating.
              </Text>
            </div>

            {preview.isPending ? (
              <div className="flex h-40 items-center justify-center">
                <Spinner size={40} />
              </div>
            ) : preview.isError || !preview.data ? (
              <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-ml bg-primary-bg px-4 text-center text-[0.875rem] text-neutrals-700">
                <span>Couldn&apos;t read the file&apos;s columns.</span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={preview.isRefetching}
                  onClick={() => preview.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : (
              <TableWrapper>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SkoolPro field</TableHead>
                      <TableHead>Column in your file</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(preview.data.expected_columns).map(
                      ([field, header]) => (
                        <TableRow key={field}>
                          <TableCell className="text-neutrals-900">
                            {humanize(field)}
                          </TableCell>
                          <TableCell className="text-neutrals-700">
                            {header || "—"}
                          </TableCell>
                        </TableRow>
                      )
                    )}
                  </TableBody>
                </Table>
              </TableWrapper>
            )}

            <div className="flex items-center gap-6 *:flex-1">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={isMapping}
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button
                type="button"
                size="lg"
                className="w-full"
                loading={isMapping}
                disabled={!preview.data}
                onClick={handleMapAndValidate}
              >
                Map &amp; validate
              </Button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <Text scale="content" className="text-neutrals-900">
                  Validate
                </Text>
                <Text scale="caption" className="text-neutrals-700">
                  Every row checked. Fix invalid rows in your file and upload
                  again, or commit the valid ones now.
                </Text>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <CountCard label="Rows" value={totalRows} />
                <CountCard label="Valid" value={validRows} />
                <CountCard label="Skipped" value={skippedRows} />
                <CountCard label="Invalid" value={invalidRows} />
              </div>

              {invalidRows > 0 && (
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    leftIcon={
                      <DocumentDownload size={16} className="text-error-200" />
                    }
                    className="h-max"
                    loading={errorReport.isFetching}
                    onClick={handleDownloadErrors}
                  >
                    Download error report
                  </Button>
                </div>
              )}
            </div>

            {rows.length > 0 && (
              <TableWrapper>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Row</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead>Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="text-neutrals-700">
                          {row.row_number}
                        </TableCell>
                        <TableCell className="text-neutrals-900">
                          <span className="block">{rowDetails(row)}</span>
                          {formatErrors(row.errors) && (
                            <span className="mt-1 block text-[0.75rem] text-error-200">
                              {formatErrors(row.errors)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <ResultBadge row={row} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableWrapper>
            )}

            <div className="flex items-center gap-6 *:flex-1">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={commitJob.isPending}
                onClick={() => setStep(2)}
              >
                Back
              </Button>
              <Button
                type="button"
                size="lg"
                className="w-full"
                loading={commitJob.isPending}
                onClick={handleCommit}
              >
                Commit {validRows} {validRows === 1 ? "row" : "rows"}
              </Button>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div className="flex items-start gap-3 rounded-ml border border-success-100 bg-[#EDFDFA] p-4">
              <span className="text-success-200">✓</span>
              <div className="flex flex-col gap-2">
                <Text scale="content" weight="accent" className="text-neutrals-900">
                  Imported {job?.success_count ?? 0}{" "}
                  {(job?.success_count ?? 0) === 1 ? "row" : "rows"}.
                </Text>
                <Text scale="caption" className="text-neutrals-700">
                  {skippedRows} skipped as duplicates
                  {invalidRows > 0 ? ` · ${invalidRows} invalid` : ""}.
                </Text>
                <button
                  type="button"
                  onClick={handleRollback}
                  disabled={rollbackJob.isPending}
                  className="w-fit cursor-pointer text-[0.875rem] text-error-200 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {rollbackJob.isPending
                    ? "Rolling back…"
                    : "Roll back this import"}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6 *:flex-1">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={() => handleOpenChange(false)}
              >
                Close
              </Button>
            </div>
          </>
        )}
      </div>
    </FormModal>
  );
}
