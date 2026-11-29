import Link from "next/link"

import { Badge, buttonVariants, PageHeader } from "@/shared/ui"
import { InterviewQuestions } from "@/widgets/interview-questions"

export function InterviewQuestionsView() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Preguntas de entrevista"
        description="Genera preguntas técnicas y comportamentales a partir de tu CV analizado y de la vacante seleccionada."
        actions={<Badge variant="outline">Preparación</Badge>}
      />

      <InterviewQuestions />

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/upload" className={buttonVariants({ variant: "outline" })}>
          Volver a carga
        </Link>
        <Link href="/analysis" className={buttonVariants()}>
          Ver diagnóstico ATS
        </Link>
      </div>
    </div>
  )
}
