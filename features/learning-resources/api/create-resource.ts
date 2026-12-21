import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { learningResourceKeys } from "./query-keys";
import type { CreateResourceFormData } from "../schemas/create-resource-schema";
import { ServerErrorResponse } from "@/types/api";
import { LearningResource } from "../types/api/learning-resource";

export const createResource = (
  data: CreateResourceFormData
): Promise<LearningResource> => {
  const formData = new FormData();

  if (data.file) {
    formData.append("file", data.file);
  }
  if (data.url) {
    formData.append("url", data.url);
  }

  formData.append("title", data.title);
  formData.append("subject_level_assignment_id", data.subject_level_assignment_id);

  if (data.class_section_id) {
    formData.append("class_section_id", data.class_section_id);
  }
  if (data.curriculum_topic_id) {
    formData.append("curriculum_topic_id", data.curriculum_topic_id);
  }
  if (data.description) {
    formData.append("description", data.description);
  }
  if (data.publish !== undefined) {
    formData.append("publish", String(data.publish));
  }

  return api.post("learning-resources", formData);
};

export const useCreateResource = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LearningResource,
    ServerErrorResponse,
    CreateResourceFormData
  >({
    mutationFn: (data) => {
      return createResource(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learningResourceKeys.all });
    },
  });
};
