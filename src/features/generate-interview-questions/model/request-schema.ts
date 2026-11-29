import { z } from "zod"

export const interviewJobDescriptionSchema = z
  .string()
  .trim()
  .min(1, "Incluye la descripción de la oferta.")
  .max(20000, "La descripción no puede superar 20000 caracteres.")

export const generateInterviewQuestionsRequestSchema = z.object({
  cvId: z.string().uuid(),
  jobDescription: interviewJobDescriptionSchema,
})

export type GenerateInterviewQuestionsInput = z.infer<
  typeof generateInterviewQuestionsRequestSchema
>
