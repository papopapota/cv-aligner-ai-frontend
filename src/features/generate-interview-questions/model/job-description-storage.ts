import { interviewJobDescriptionSchema } from "./request-schema"

export const INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY =
  "interview-job-description"

export function saveInterviewJobDescription(jobDescription: string): void {
  if (typeof window === "undefined") {
    return
  }

  const parsed = interviewJobDescriptionSchema.safeParse(jobDescription)

  if (!parsed.success) {
    return
  }

  window.sessionStorage.setItem(
    INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY,
    parsed.data
  )
}

export function readInterviewJobDescription(): string | null {
  if (typeof window === "undefined") {
    return null
  }

  const parsed = interviewJobDescriptionSchema.safeParse(
    window.sessionStorage.getItem(INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY)
  )

  return parsed.success ? parsed.data : null
}

export function clearInterviewJobDescription(): void {
  if (typeof window === "undefined") {
    return
  }

  window.sessionStorage.removeItem(INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY)
}
