export type SubjectAssignmentSubtopic = {
  id: string;
  code: string;
  title: string;
};

export type SubjectAssignmentTopic = {
  id: string;
  code: string;
  title: string;
  subtopics: SubjectAssignmentSubtopic[];
};

export type SubjectAssignmentTopicsResponse = {
  subject_level_assignment_id: string;
  syllabus_version: {
    id: string;
    label: string;
  };
  topics: SubjectAssignmentTopic[];
};
