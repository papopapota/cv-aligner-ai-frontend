"use client"

import { useMutation } from "@tanstack/react-query"

import {
  interviewQuestionsResponseSchema,
  type InterviewQuestionsResponse,
} from "@/entities/interview-question"
import { postJson } from "@/shared/api"
import {
  generateInterviewQuestionsRequestSchema,
  type GenerateInterviewQuestionsInput,
} from "../model"

export async function generateInterviewQuestions(
  input: GenerateInterviewQuestionsInput
): Promise<InterviewQuestionsResponse> {
  const { cvId, jobDescription } =
    generateInterviewQuestionsRequestSchema.parse(input)

  return postJson({
    url: `/cvs/${cvId}/interview-questions`,
    body: { job_description: jobDescription },
    schema: interviewQuestionsResponseSchema,
  })
}

export function useGenerateInterviewQuestionsMutation() {
  return useMutation<
    InterviewQuestionsResponse,
    Error,
    GenerateInterviewQuestionsInput
  >({
    mutationFn: generateInterviewQuestions,
  })
}
