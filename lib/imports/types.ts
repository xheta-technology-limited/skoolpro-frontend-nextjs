/** One parsed row of an import job. */
export type ImportRow<Mapped extends Record<string, string> = Record<string, string>> = {
  id: string;
  row_number: number;
  status: string;
  errors: unknown;
  is_duplicate: boolean;
  raw_data: Record<string, string> | null;
  mapped_data: Mapped | null;
};

/** An import job, generic over the column mapping it expects. */
export type ImportRecord<
  ColumnMapping extends Record<string, string> = Record<string, string>,
> = {
  id: string;
  module: string;
  entity_type: string;
  original_filename: string;
  status: string;
  column_mapping: ColumnMapping;
  total_rows: number | null;
  success_count: number;
  error_count: number;
  skipped_count: number;
  started_at: string | null;
  completed_at: string | null;
  rolled_back_at: string | null;
  rows?: ImportRow<ColumnMapping>[];
  created_at: string;
};

/** Body for `apply-mapping`: file header → SkoolPro field. */
export type ApplyMappingPayload = {
  column_mapping: Record<string, string>;
};

export type ApplyMappingResponse<
  ColumnMapping extends Record<string, string> = Record<string, string>,
> = ImportRecord<ColumnMapping> & {
  column_mapping: ColumnMapping;
  rows: ImportRow<ColumnMapping>[];
};

/** `preview-mapping` returns the file's headers beside the expected fields. */
export type PreviewMappingResponse = {
  file_headers: string[];
  expected_columns: Record<string, string>;
};
