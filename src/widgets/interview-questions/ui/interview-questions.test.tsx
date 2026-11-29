import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { saveInterviewJobDescription } from "@/features/generate-interview-questions"
import { saveOptimizationResult } from "@/features/optimize-cv"
import { InterviewQuestions } from "./interview-questions"

const fetchMock = globalThis.fetch as jest.MockedFunction<typeof fetch>
const CV_ID = "11111111-1111-4111-8111-111111111111"

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response
}

function saveAnalyzedCv() {
  saveOptimizationResult({
    cv_id: CV_ID,
    optimized_content: "Contenido optimizado",
    original_variance_score: 0.8,
    optimized_variance_score: 0.2,
    writer_attempts: 2,
    is_within_threshold: true,
    original_ic: 47.4,
    optimized_ic: 52.5,
    original_per_dimension: { experience: 0.48 },
    optimized_per_dimension: { experience: 0.74 },
    gap_report: "Sin gaps relevantes.",
  })
}

function renderWidget() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <InterviewQuestions />
    </QueryClientProvider>
  )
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

describe("InterviewQuestions", () => {
  beforeEach(() => {
    fetchMock.mockReset()
    window.sessionStorage.clear()
  })

  it("pide un CV analizado cuando no hay resultado en sesión", () => {
    renderWidget()

    expect(screen.getByText("Necesitas un CV analizado")).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("valida la descripción antes de llamar al backend", async () => {
    saveAnalyzedCv()
    const user = userEvent.setup()

    renderWidget()
    await user.click(screen.getByRole("button", { name: /generar preguntas/i }))

    expect(
      await screen.findByText("Incluye la descripción de la oferta.")
    ).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("precarga la descripción del análisis y genera sin volver a tipear", async () => {
    saveAnalyzedCv()
    saveInterviewJobDescription("  Buscamos React y TypeScript.  ")
    fetchMock.mockResolvedValueOnce(jsonResponse(createPayload()))
    const user = userEvent.setup()

    renderWidget()

    expect(screen.getByLabelText("Descripción de la oferta")).toHaveValue(
      "Buscamos React y TypeScript."
    )
    await user.click(screen.getByRole("button", { name: /generar preguntas/i }))

    expect(
      await screen.findByText("¿Cómo optimizarías una lista grande?")
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(`/cvs/${CV_ID}/interview-questions`),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ job_description: "Buscamos React y TypeScript." }),
      })
    )
  })

  it("muestra ambas categorías de preguntas después de generarlas", async () => {
    saveAnalyzedCv()
    fetchMock.mockResolvedValueOnce(jsonResponse(createPayload()))
    const user = userEvent.setup()

    renderWidget()
    await user.type(
      screen.getByLabelText("Descripción de la oferta"),
      "Buscamos React y TypeScript."
    )
    await user.click(screen.getByRole("button", { name: /generar preguntas/i }))

    expect(
      await screen.findByText("¿Cómo optimizarías una lista grande?")
    ).toBeInTheDocument()
    expect(screen.getByText("Usaría virtualización y memoización.")).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(`/cvs/${CV_ID}/interview-questions`),
      expect.objectContaining({ method: "POST" })
    )

    await user.click(screen.getByRole("tab", { name: /comportamentales/i }))

    expect(
      await screen.findByText("Describe un proyecto en equipo.")
    ).toBeInTheDocument()
    expect(
      screen.getByText("Coordinamos entregables con tableros semanales.")
    ).toBeInTheDocument()
  })

  it("muestra el error devuelto por el backend", async () => {
    saveAnalyzedCv()
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ detail: "El CV todavía no está listo." }, 422)
    )
    const user = userEvent.setup()

    renderWidget()
    await user.type(
      screen.getByLabelText("Descripción de la oferta"),
      "Buscamos React y TypeScript."
    )
    await user.click(screen.getByRole("button", { name: /generar preguntas/i }))

    expect(await screen.findByText("El CV todavía no está listo.")).toBeInTheDocument()
  })
})
