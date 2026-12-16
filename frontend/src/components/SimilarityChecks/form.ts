import { z } from "zod"

import type { StudyProgram } from "@/client"

export const toolOptions = [
  { value: "turnitin", label: "Turnitin" },
  { value: "compilatio", label: "Compilatio" },
] as const

export const studyProgramOptions = [
  "Bahasa dan Sastra Arab",
  "Ilmu Hadis",
  "Pendidikan Agama Islam",
  "Perbankan Syariah",
  "Sastra Inggris",
  "Sastra Indonesia",
  "Ilmu Komunikasi",
  "Fisika",
  "Biologi",
  "Matematika",
  "Sistem Informasi",
  "Manajemen",
  "Ekonomi Pembangunan",
  "Akuntansi",
  "Bisnis Jasa Makanan",
  "Bimbingan dan Konseling",
  "Pendidikan Bahasa dan Sastra Indonesia",
  "Pendidikan Bahasa Inggris",
  "Pendidikan Matematika",
  "Pendidikan Fisika",
  "Pendidikan Biologi",
  "Pendidikan Guru Sekolah Dasar",
  "Pendidikan Guru PAUD",
  "Pendidikan Pancasila dan Kewarganegaraan",
  "Pendidikan Vokasional Teknologi Otomotif",
  "Pendidikan Vokasional Teknik Elektronika",
  "Informatika",
  "Teknik Industri",
  "Teknik Elektro",
  "Teknik Kimia",
  "Teknologi Pangan",
  "Hukum",
  "Psikologi",
  "Kesehatan Masyarakat",
  "Gizi",
  "Farmasi",
  "Kedokteran",
] as const satisfies readonly StudyProgram[]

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
