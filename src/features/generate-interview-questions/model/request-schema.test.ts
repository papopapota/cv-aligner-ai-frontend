import { describe, expect, it } from "@jest/globals"

import { generateInterviewQuestionsRequestSchema } from "./request-schema"

const CV_ID = "11111111-1111-4111-8111-111111111111"

describe("generateInterviewQuestionsRequestSchema", () => {
  it("acepta un UUID y recorta la descripción", () => {
    const parsed = generateInterviewQuestionsRequestSchema.safeParse({
      cvId: CV_ID,
      jobDescription: "  Buscamos React y TypeScript.  ",
    })

    expect(parsed.success).toBe(true)
    expect(parsed.data?.jobDescription).toBe("Buscamos React y TypeScript.")
  })

  it("rechaza un cv_id que no es UUID", () => {
    const parsed = generateInterviewQuestionsRequestSchema.safeParse({
      cvId: "cv-invalido",
      jobDescription: "Buscamos React.",
    })

    expect(parsed.success).toBe(false)
  })

  it("rechaza una descripción vacía después de recortar", () => {
    const parsed = generateInterviewQuestionsRequestSchema.safeParse({
      cvId: CV_ID,
      jobDescription: "   ",
    })

    expect(parsed.success).toBe(false)
  })

  it("rechaza una descripción de más de 20000 caracteres", () => {
    const parsed = generateInterviewQuestionsRequestSchema.safeParse({
      cvId: CV_ID,
      jobDescription: "a".repeat(20001),
    })

    expect(parsed.success).toBe(false)
  })
})
