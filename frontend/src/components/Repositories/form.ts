import { z } from "zod"

export const manuscriptTypeOptions = [
  { value: "skripsi", label: "Skripsi" },
  { value: "thesis", label: "Tesis" },
  { value: "disertasi", label: "Disertasi" },
] as const

export const statusOptions = [
  { value: "approve", label: "Approve" },
  { value: "return", label: "Return" },
  { value: "retire", label: "Retire" },
] as const

export const repositoryFormSchema = z.object({
  approval_date: z.string().min(1, { message: "Tanggal approve wajib diisi" }),
  manuscript_title: z.string().min(1, { message: "Judul naskah wajib diisi" }),
  author_name: z.string().min(1, { message: "Nama pengarang wajib diisi" }),
  study_program: z.string().min(1, { message: "Prodi wajib diisi" }),
  manuscript_type: z.enum(["skripsi", "thesis", "disertasi"]),
  status: z.enum(["approve", "return", "retire"]),
  file_url: z
    .string()
    .min(1, { message: "URL file wajib diisi" })
    .url({ message: "URL file tidak valid" }),
})

export type RepositoryFormData = z.infer<typeof repositoryFormSchema>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
