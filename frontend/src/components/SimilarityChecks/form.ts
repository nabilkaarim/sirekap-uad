import { z } from "zod"

import { studyProgramOptions } from "@/components/Common/studyPrograms"

export const toolOptions = [
  { value: "turnitin", label: "Turnitin" },
  { value: "compilatio", label: "Compilatio" },
] as const

export const similarityCheckFormSchema = z.object({
  check_date: z.string().min(1, { message: "Tanggal pengecekan wajib diisi" }),
  title: z.string().min(1, { message: "Judul wajib diisi" }),
  requester_name: z.string().min(1, { message: "Nama pemohon wajib diisi" }),
  study_program: z.enum(studyProgramOptions, {
    error: "Prodi wajib diisi",
  }),
  tool: z.enum(["turnitin", "compilatio"]),
  similarity_percent: z
    .string()
    .min(1, { message: "Hasil cek wajib diisi" })
    .refine(
      (value) => {
        const number = Number(value)
        return !Number.isNaN(number) && number >= 0 && number <= 100
      },
      { message: "Hasil cek harus berupa angka antara 0 dan 100" },
    ),
})

export type SimilarityCheckFormData = z.infer<typeof similarityCheckFormSchema>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
