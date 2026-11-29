const fetchMock = globalThis.fetch as unknown as jest.MockedFunction<
  typeof fetch
>

import { beforeEach, describe, expect, jest, it } from "@jest/globals"

import { API_URL } from "@/shared/api"
import { generateInterviewQuestions } from "./generate-interview-questions"

const CV_ID = "11111111-1111-4111-8111-111111111111"

function createInput() {
  return {
    cvId: CV_ID,
    jobDescription: "  Buscamos React y TypeScript.  ",
  }
}

function createPayload() {
  return {
    technical_questions: [
      {
        question: "¿Cómo optimizarías una lista grande?",
        suggested_answer: "Usaría virtualización y memoización.",
      },
    ],
    behavioral_questions: [
      {
        question: "Describe un proyecto en equipo.",
        suggested_answer: "Coordinamos entregables con tableros semanales.",
      },
    ],
  }
}

function mockJsonResponse(
  payload: unknown,
  { ok = true, status = 200 }: { ok?: boolean; status?: number } = {}
): Response {
  return {
    ok,
    status,
    json: jest.fn(async () => payload),
  } as unknown as Response
}

describe("generateInterviewQuestions", () => {
  beforeEach(() => {
    fetchMock.mockReset()
    window.sessionStorage.clear()
  })

  it("envía el job_description al endpoint del CV con el token", async () => {
    window.sessionStorage.setItem("access_token", "token-prueba")
    fetchMock.mockResolvedValue(mockJsonResponse(createPayload()))

    const result = await generateInterviewQuestions(createInput())

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/cvs/${CV_ID}/interview-questions`,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer token-prueba",
        }),
        body: JSON.stringify({
          job_description: "Buscamos React y TypeScript.",
        }),
      })
    )
    expect(result.technical_questions).toHaveLength(1)
    expect(result.behavioral_questions[0]?.question).toBe(
      "Describe un proyecto en equipo."
    )
  })

  it("propaga el mensaje de error del backend", async () => {
    fetchMock.mockResolvedValue(
      mockJsonResponse(
        { detail: "No se pudieron generar las preguntas." },
        { ok: false, status: 500 }
      )
    )

    await expect(generateInterviewQuestions(createInput())).rejects.toThrow(
      "No se pudieron generar las preguntas."
    )
  })

  it("rechaza una respuesta con formato inesperado", async () => {
    fetchMock.mockResolvedValue(mockJsonResponse({ technical_questions: [] }))

    await expect(generateInterviewQuestions(createInput())).rejects.toThrow(
      "La respuesta del servidor no tiene el formato esperado."
    )
  })

  it("no realiza la petición si el input no es válido", async () => {
    await expect(
      generateInterviewQuestions({
        cvId: "cv-invalido",
        jobDescription: "Buscamos React.",
      })
    ).rejects.toThrow()

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
