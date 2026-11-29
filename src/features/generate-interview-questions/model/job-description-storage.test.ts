import { beforeEach, describe, expect, it } from "@jest/globals"

import {
  clearInterviewJobDescription,
  INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY,
  readInterviewJobDescription,
  saveInterviewJobDescription,
} from "./job-description-storage"

describe("interview job description storage", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it("guarda y lee la descripción recortada", () => {
    saveInterviewJobDescription("  Buscamos React y TypeScript.  ")

    expect(readInterviewJobDescription()).toBe("Buscamos React y TypeScript.")
    expect(
      window.sessionStorage.getItem(INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY)
    ).toBe("Buscamos React y TypeScript.")
  })

  it("no guarda descripciones vacías", () => {
    saveInterviewJobDescription("   ")

    expect(readInterviewJobDescription()).toBeNull()
    expect(
      window.sessionStorage.getItem(INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY)
    ).toBeNull()
  })

  it("devuelve null cuando el valor guardado no es válido", () => {
    window.sessionStorage.setItem(
      INTERVIEW_JOB_DESCRIPTION_STORAGE_KEY,
      "a".repeat(20001)
    )

    expect(readInterviewJobDescription()).toBeNull()
  })

  it("permite limpiar la descripción", () => {
    saveInterviewJobDescription("Buscamos React.")

    clearInterviewJobDescription()

    expect(readInterviewJobDescription()).toBeNull()
  })
})
