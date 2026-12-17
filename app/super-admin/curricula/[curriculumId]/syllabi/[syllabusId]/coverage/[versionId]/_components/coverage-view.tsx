"use client";

import { useMemo, useState } from "react";

import { Spinner } from "@/components/animations";
import { BackButton } from "@/components/common";
import {
  RecordTableEmpty,
  RecordTableFrame,
  RecordTableHeader,
  RecordTableRow,
} from "@/components/common/record-table-section/record-table-frame";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { Select } from "@/components/ui/form";
import { useGetStandardsCoverage } from "@/features/curricula/api/get-standards-coverage";
import { useGetStandardSet } from "@/features/curricula/api/get-standard-set";
import { useGetSyllabus } from "@/features/curricula/api/get-syllabus";
import { useGetVersionTree } from "@/features/curricula/api/get-version-tree";
import { useListStandardSets } from "@/features/curricula/api/list-standard-sets";
import type { Standard } from "@/features/curricula/types/api/standard-set";
import type {
  CoverageObjective,
  CoverageStandard,
  StandardsCoverage,
} from "@/features/curricula/types/api/standards-coverage";
import type { SyllabusTopicNode } from "@/features/curricula/types/api/syllabus-topic";
import { useProgressRouter } from "@/features/page-loader";
import { cn } from "@/lib/utils";

interface Props {
  curriculumId: string;
  syllabusId: string;
  versionId: string;
}

/** One table line: a top-level standard (bold) or a sub-standard, with its coverage. */
interface CoverageRow {
  kind: "parent" | "leaf";
  id: string;
  code: string;
  description: string;
  retired: boolean;
  objectives: CoverageObjective[];
}

/** Standard / Covered by / Status. */
const GRID_TEMPLATE = "38% 46% 16%";

/** Sums the objectives in a topic tree, subtopics included. */
function countObjectives(topics: SyllabusTopicNode[] = []): number {
  return topics.reduce(
    (total, topic) =>
      total +
      (topic.objectives?.length ?? 0) +
      countObjectives(topic.subtopics),
    0
  );
}

function compareCode(a: CoverageStandard, b: CoverageStandard): number {
  return a.code.localeCompare(b.code, undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

/** Rebuilds the tree from coverage alone, sibling-ordered by code. */
function rowsFromCoverage(standards: CoverageStandard[]): CoverageRow[] {
  const byId = new Map(standards.map((standard) => [standard.id, standard]));
  const rootIds: string[] = [];
  const childIds = new Map<string, string[]>();

  for (const standard of standards) {
    const parentId =
      standard.parent_id && byId.has(standard.parent_id)
        ? standard.parent_id
        : null;

    if (!parentId) {
      rootIds.push(standard.id);
      continue;
    }

    const siblings = childIds.get(parentId) ?? [];
    siblings.push(standard.id);
    childIds.set(parentId, siblings);
  }

  const sortIds = (ids: string[]) =>
    ids.sort((a, b) => {
      const first = byId.get(a);
      const second = byId.get(b);
      if (!first || !second) return 0;
      return compareCode(first, second);
    });

  const rows: CoverageRow[] = [];
  const visit = (id: string) => {
    const standard = byId.get(id);
    if (!standard) return;

    rows.push({
      kind: standard.is_leaf ? "leaf" : "parent",
      id: standard.id,
      code: standard.code,
      description: standard.description,
      retired: standard.retired,
      objectives: standard.objectives,
    });
    sortIds(childIds.get(id) ?? []).forEach(visit);
  };

  sortIds(rootIds).forEach(visit);
  return rows;
}

/**
 * One row per standard in the set's real order. Every row carries its own
 * covered-by and status; top-level standards are marked so the row reads bold.
 */
function buildCoverageRows(
  standards: Standard[] | null,
  coverage: CoverageStandard[]
): CoverageRow[] {
  if (!standards || standards.length === 0) return rowsFromCoverage(coverage);

  const coverageById = new Map(
    coverage.map((standard) => [standard.id, standard])
  );
  const seen = new Set<string>();
  const rows: CoverageRow[] = [];

  const walk = (nodes: Standard[]) => {
    for (const node of nodes) {
      seen.add(node.id);
      const covered = coverageById.get(node.id);

      rows.push({
        kind: node.children.length > 0 ? "parent" : "leaf",
        id: node.id,
        code: node.code,
        description: node.description,
        retired: covered?.retired ?? node.retired,
        objectives: covered?.objectives ?? [],
      });

      walk(node.children);
    }
  };

  walk(standards);

  // Defensive: coverage can outlive a cached set tree; keep its leaves visible.
  for (const standard of coverage) {
    if (seen.has(standard.id) || !standard.is_leaf) continue;

    rows.push({
      kind: "leaf",
      id: standard.id,
      code: standard.code,
      description: standard.description,
      retired: standard.retired,
      objectives: standard.objectives,
    });
  }

  return rows;
}

function formatPercent(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** `T1 Whole numbers` when the API sends the topic code, else the title alone. */
function topicLabel(objective: CoverageObjective): string {
  return objective.topic_code
    ? `${objective.topic_code} ${objective.topic_title}`
    : objective.topic_title;
}

function KpiCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "success" | "error";
}) {
  return (
    <div className="flex flex-col gap-1 rounded-ml border border-primary-100 bg-white px-4 py-3.5">
      <Text weight="accent" scale="caption" className="text-neutrals-900">
        {label}
      </Text>
      <Text
        weight="bold"
        scale="feature"
        className={cn(
          "text-neutrals-900",
          tone === "success" && "text-success-200",
          tone === "error" && "text-error-200"
        )}
      >
        {value}
      </Text>
      <Text scale="caption" className="text-neutrals-600">
        {sub}
      </Text>
    </div>
  );
}

function SectionLoading() {
  return (
    <div className="flex min-h-40 items-center justify-center">
      <Spinner size={40} />
    </div>
  );
}

function SectionError({
  message,
  onRetry,
  loading,
}: {
  message: string;
  onRetry: () => void;
  loading?: boolean;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-4 text-center text-[0.875rem] text-neutrals-700">
      <span>{message}</span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={loading}
        onClick={onRetry}
      >
        Retry
      </Button>
    </div>
  );
}

/** Standards coverage for one syllabus version, set by set. */
export default function CoverageView({
  curriculumId,
  syllabusId,
  versionId,
}: Props) {
  const router = useProgressRouter();
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);

  const syllabusQuery = useGetSyllabus(syllabusId);
  const treeQuery = useGetVersionTree(versionId);

  const subjectId = syllabusQuery.data?.subject_id;
  const setsQuery = useListStandardSets(
    subjectId ? { subject_id: subjectId, active: true } : undefined,
    { enabled: Boolean(subjectId) }
  );

  const sets = setsQuery.data ?? [];
  const activeSetId = selectedSetId ?? sets[0]?.id;

  const coverageQuery = useGetStandardsCoverage(versionId, activeSetId);
  const coverage = coverageQuery.data;

  // Same cache key as the Standards tab and the link picker; only used to keep
  // the set's real order (the coverage payload has no sequence).
  const setDetailQuery = useGetStandardSet(activeSetId ?? "", {
    enabled: Boolean(activeSetId),
  });

  const rows = useMemo(
    () =>
      coverage
        ? buildCoverageRows(
            setDetailQuery.data?.standards ?? null,
            coverage.standards
          )
        : [],
    [coverage, setDetailQuery.data]
  );

  const linkedObjectives = useMemo(() => {
    if (!coverage) return 0;

    const ids = new Set<string>();
    for (const standard of coverage.standards) {
      for (const objective of standard.objectives) {
        ids.add(objective.id);
      }
    }
    return ids.size;
  }, [coverage]);

  const totalObjectives = useMemo(
    () => (treeQuery.data ? countObjectives(treeQuery.data.topics) : null),
    [treeQuery.data]
  );

  if (syllabusQuery.isError) {
    return (
      <SectionError
        message="Couldn't load this syllabus."
        onRetry={() => syllabusQuery.refetch()}
        loading={syllabusQuery.isRefetching}
      />
    );
  }

  if (syllabusQuery.isPending || !syllabusQuery.data) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size={48} />
      </div>
    );
  }

  const syllabus = syllabusQuery.data;
  const version = treeQuery.data?.version;
  const versionLabel = version?.version_label ? `v${version.version_label}` : "";
  const isDraft = version?.status === "draft";

  const title = [
    "Standard Coverage –",
    syllabus.subject.name,
    syllabus.education_level.name,
    versionLabel,
  ]
    .filter(Boolean)
    .join(" ");

  const backHref = `/super-admin/curricula/${
    syllabus.curriculum_id || curriculumId
  }/syllabi/${syllabusId}`;

  const setOptions = sets.map((set) => ({ value: set.id, label: set.name }));

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex min-w-0 items-center gap-3">
        <BackButton iconOnly label="Back to syllabus" url={backHref} />

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Text weight="accent" scale="highlight" className="text-neutrals-900">
            {title}
          </Text>

          {isDraft && (
            <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-[0.625rem] font-medium text-secondary-700">
              Draft — not published yet
            </span>
          )}
        </div>
      </div>

      <div className="flex w-full flex-col gap-5 rounded-ml bg-white p-6">
        <Text scale="content" className="text-neutrals-700">
          Which standards this syllabus version&apos;s objectives cover. Every
          standard shows what covers it; the coverage score counts the
          set&apos;s{" "}
          <span className="font-semibold">leaf standards</span> that aren&apos;t
          retired.
        </Text>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-[19rem] max-w-full">
            <Select
              name="standard_set_id"
              variant="compact"
              value={activeSetId}
              options={setOptions}
              placeholder="Select a standard set"
              isLoading={Boolean(subjectId) && setsQuery.isPending}
              isLoadingText="Loading sets"
              disabled={sets.length === 0}
              onChange={setSelectedSetId}
            />
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="ml-auto"
            onClick={() => router.push(backHref)}
          >
            Open Syllabus
          </Button>
        </div>

        {setsQuery.isError ? (
          <SectionError
            message="Couldn't load the standard sets."
            onRetry={() => setsQuery.refetch()}
            loading={setsQuery.isRefetching}
          />
        ) : !setsQuery.isPending && sets.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
            <Text scale="content" className="text-neutrals-700">
              No active standard sets for {syllabus.subject.name}. Install one on
              the Standards tab to compare standards with this syllabus.
            </Text>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => router.push("/super-admin/curricula/standard")}
            >
              Manage standard sets
            </Button>
          </div>
        ) : coverageQuery.isError ? (
          <SectionError
            message="Couldn't load the coverage."
            onRetry={() => coverageQuery.refetch()}
            loading={coverageQuery.isRefetching}
          />
        ) : coverageQuery.isPending || !coverage ? (
          <SectionLoading />
        ) : (
          <CoverageContent
            coverage={coverage}
            rows={rows}
            linkedObjectives={linkedObjectives}
            totalObjectives={totalObjectives}
          />
        )}
      </div>
    </div>
  );
}

function CoverageContent({
  coverage,
  rows,
  linkedObjectives,
  totalObjectives,
}: {
  coverage: StandardsCoverage;
  rows: CoverageRow[];
  linkedObjectives: number;
  totalObjectives: number | null;
}) {
  const percent = coverage.coverage_percent;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Coverage"
          value={percent === null ? "—" : `${formatPercent(percent)}%`}
          sub={`${coverage.covered} of ${coverage.counted} leaf standards`}
        />
        <KpiCard
          label="Covered"
          value={String(coverage.covered)}
          sub="leaf standards with an objective"
          tone="success"
        />
        <KpiCard
          label="Uncovered"
          value={String(coverage.uncovered.length)}
          sub="leaf standards without one"
          tone="error"
        />
        <KpiCard
          label="Linked Objectives"
          value={String(linkedObjectives)}
          sub={
            totalObjectives === null
              ? "in this version"
              : `of ${totalObjectives} in this version`
          }
        />
      </div>

      <RecordTableFrame>
        <RecordTableHeader
          columns={["Standard", "Covered by", "Status"]}
          gridTemplate={GRID_TEMPLATE}
        />

        {rows.length === 0 ? (
          <RecordTableEmpty className="justify-center py-10">
            <span className="text-[0.875rem] text-neutrals-700">
              This set has no standards yet.
            </span>
          </RecordTableEmpty>
        ) : (
          rows.map((row, index) => {
            const isLast = index === rows.length - 1;
            const isParent = row.kind === "parent";

            return (
              <RecordTableRow
                key={row.id}
                variant="grow"
                gridTemplate={GRID_TEMPLATE}
                isLast={isLast}
              >
                <div className="min-w-0 pr-2 text-[13px]">
                  <span className="block truncate">
                    <span
                      className={cn(
                        "font-mono",
                        isParent && "font-semibold",
                        row.retired ? "text-neutrals-500" : "text-neutrals-900"
                      )}
                    >
                      {row.code}
                    </span>{" "}
                    <span
                      className={cn(
                        isParent && "font-semibold",
                        row.retired ? "text-neutrals-500" : "text-neutrals-800"
                      )}
                    >
                      {row.description}
                    </span>
                  </span>
                </div>

                <div className="min-w-0 pr-2 text-[13px] text-neutrals-800">
                  {row.objectives.length === 0 ? (
                    <span className="text-neutrals-400">—</span>
                  ) : (
                    <ul className="flex flex-col gap-0.5">
                      {row.objectives.map((objective) => (
                        <li key={objective.id} className="truncate">
                          {topicLabel(objective)} · &ldquo;
                          {objective.statement}&rdquo;
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pr-2 text-[13px]">
                  {row.retired ? (
                    <span className="text-neutrals-600">Retired</span>
                  ) : row.objectives.length > 0 ? (
                    <span className="text-success-200">Covered</span>
                  ) : (
                    <span className="text-error-200">Uncovered</span>
                  )}
                </div>
              </RecordTableRow>
            );
          })
        )}
      </RecordTableFrame>
    </>
  );
}
