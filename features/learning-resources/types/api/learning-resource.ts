export type LearningResourceSubject = {
  id: string;
  name: string;
};

export type LearningResourceTopic = {
  id: string;
  title: string;
};

export type LearningResourceClassSection = {
  id: string;
  name: string;
};

export type LearningResourceUploadedBy = {
  id: string;
  name: string;
  email: string;
};

export type Kind =
  | "pdf"
  | "link"
  | "document"
  | "image"
  | "audio"
  | "video"
  | "presentation";

export type LearningResource = {
  id: string;
  title: string;
  description: string | null;
  kind: Kind;
  kind_label: string;
  status: "draft" | "archived" | "published";
  status_label: string;
  subject_level_assignment_id: string;
  subject: LearningResourceSubject;
  class_section_id: string | null;
  class_section: LearningResourceClassSection | null;
  curriculum_topic_id: string | null;
  topic: LearningResourceTopic | null;
  original_filename: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  url: string | null;
  download_url: string | null;
  uploaded_by: LearningResourceUploadedBy;
  published_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};
