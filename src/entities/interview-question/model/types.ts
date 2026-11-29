import { z } from "zod"

export const interviewQuestionItemSchema = z.object({
  question: z.string(),
  suggested_answer: z.string(),
})

export const interviewQuestionsResponseSchema = z.object({
  technical_questions: z.array(interviewQuestionItemSchema),
  behavioral_questions: z.array(interviewQuestionItemSchema),
})

export type InterviewQuestionItem = z.infer<typeof interviewQuestionItemSchema>
export type InterviewQuestionsResponse = z.infer<
  typeof interviewQuestionsResponseSchema
>
