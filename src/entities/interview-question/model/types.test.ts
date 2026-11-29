import { describe, expect, it } from "@jest/globals"

import { interviewQuestionsResponseSchema } from "./types"

describe("interviewQuestionsResponseSchema", () => {
  it("valida preguntas técnicas y comportamentales", () => {
    const parsed = interviewQuestionsResponseSchema.safeParse({
      technical_questions: [
        {
          question: "¿Cómo implementarías un caché?",
          suggested_answer: "Usaría Redis con expiración corta.",
        },
      ],
      behavioral_questions: [
        {
          question: "Cuéntame un conflicto con tu equipo.",
          suggested_answer: "Escuché ambas posiciones y propuse un acuerdo.",
        },
      ],
    })

    expect(parsed.success).toBe(true)
  })

  it("acepta listas vacías", () => {
    const parsed = interviewQuestionsResponseSchema.safeParse({
      technical_questions: [],
      behavioral_questions: [],
    })

    expect(parsed.success).toBe(true)
  })

  it("rechaza respuestas sin alguna de las listas", () => {
    const parsed = interviewQuestionsResponseSchema.safeParse({
      technical_questions: [],
    })

    expect(parsed.success).toBe(false)
  })

  it("rechaza preguntas sin respuesta sugerida", () => {
    const parsed = interviewQuestionsResponseSchema.safeParse({
      technical_questions: [{ question: "¿Qué es TypeScript?" }],
      behavioral_questions: [],
    })

    expect(parsed.success).toBe(false)
  })
})
