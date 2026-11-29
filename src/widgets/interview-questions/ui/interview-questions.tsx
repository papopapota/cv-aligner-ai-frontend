"use client"

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react"
import Link from "next/link"
import { CircleAlert, Sparkles } from "lucide-react"

import type { InterviewQuestionItem } from "@/entities/interview-question"
import {
  generateInterviewQuestionsRequestSchema,
  readInterviewJobDescription,
  useGenerateInterviewQuestionsMutation,
} from "@/features/generate-interview-questions"
import {
  getOptimizationResultSnapshot,
  parseOptimizationResult,
  subscribeToOptimizationResult,
} from "@/features/optimize-cv"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  FormField,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@/shared/ui"

type QuestionTab = "technical" | "behavioral"

function QuestionList({ items }: { items: InterviewQuestionItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No hay preguntas en esta categoría"
        description="Vuelve a generarlas con una descripción más detallada."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, index) => (
        <Card key={`${item.question}-${index}`}>
          <CardHeader>
            <CardTitle>Pregunta {index + 1}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-lg text-ink">{item.question}</p>
            <div className="border-l-2 border-primary/30 pl-4">
              <p className="text-sm text-muted-foreground">Respuesta sugerida</p>
              <p className="text-base text-ink">{item.suggested_answer}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function InterviewQuestions() {
  const [jobDescription, setJobDescription] = useState(
    () => readInterviewJobDescription() ?? ""
  )
  const [validationError, setValidationError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<QuestionTab>("technical")
  const { mutate, isPending, data, error } =
    useGenerateInterviewQuestionsMutation()

  const rawResult = useSyncExternalStore(
    subscribeToOptimizationResult,
    getOptimizationResultSnapshot,
    () => null
  )
  const cvId = useMemo(
    () => parseOptimizationResult(rawResult)?.cv_id ?? null,
    [rawResult]
  )

  if (!cvId) {
    return (
      <EmptyState
        title="Necesitas un CV analizado"
        description="Sube tu CV y genera el diagnóstico ATS para poder crear preguntas de entrevista."
        action={
          <Link href="/upload" className={buttonVariants()}>
            Cargar documentos
          </Link>
        }
      />
    )
  }

  const handleJobDescriptionChange = (value: string) => {
    setJobDescription(value)
    setValidationError(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsed = generateInterviewQuestionsRequestSchema.safeParse({
      cvId,
      jobDescription,
    })

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Revisa la descripción de la oferta."
      )
      return
    }

    setValidationError(null)
    mutate(parsed.data)
  }

  const serverError = error?.message ?? null
  const totalQuestions = data
    ? data.technical_questions.length + data.behavioral_questions.length
    : 0

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField
          id="interview-job-description"
          label="Descripción de la oferta"
          error={validationError ?? undefined}
          hint="Recuperamos la descripción de tu último análisis. Puedes editarla antes de generar."
        >
          <Textarea
            id="interview-job-description"
            value={jobDescription}
            onChange={(event) => handleJobDescriptionChange(event.target.value)}
            maxLength={20000}
            rows={6}
            aria-invalid={Boolean(validationError)}
          />
        </FormField>

        <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Generaremos 5 preguntas técnicas y 5 comportamentales con respuestas
            sugeridas.
          </p>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Spinner />
                Generando...
              </>
            ) : (
              <>
                <Sparkles aria-hidden="true" />
                {data ? "Regenerar preguntas" : "Generar preguntas"}
              </>
            )}
          </Button>
        </div>
      </form>

      {serverError ? (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>No se pudieron generar las preguntas</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      ) : null}

      {data ? (
        <div className="flex flex-col gap-4 border-t border-line pt-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl text-ink">Preguntas generadas</h2>
            <Badge variant="secondary">{totalQuestions} preguntas</Badge>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              if (value === "technical" || value === "behavioral") {
                setActiveTab(value)
              }
            }}
          >
            <TabsList>
              <TabsTrigger value="technical">
                Técnicas ({data.technical_questions.length})
              </TabsTrigger>
              <TabsTrigger value="behavioral">
                Comportamentales ({data.behavioral_questions.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="technical" className="pt-4">
              <QuestionList items={data.technical_questions} />
            </TabsContent>
            <TabsContent value="behavioral" className="pt-4">
              <QuestionList items={data.behavioral_questions} />
            </TabsContent>
          </Tabs>
        </div>
      ) : null}
    </div>
  )
}
