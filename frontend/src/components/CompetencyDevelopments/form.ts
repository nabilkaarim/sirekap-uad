import { z } from "zod"

export const competencyTypeOptions = [
  { value: "workshop", label: "Workshop" },
  { value: "seminar", label: "Seminar" },
  { value: "bimtek", label: "Bimtek" },
  { value: "lainnya", label: "Lainnya" },
] as const

export const competencyDevelopmentFormSchema = z.object({
  activity_date: z.string().min(1, { message: "Tanggal kegiatan wajib diisi" }),
  activity_title: z
    .string()
    .min(1, { message: "Judul kegiatan wajib diisi" })
    .max(255, { message: "Judul kegiatan maksimal 255 karakter" }),
  librarian_name: z
    .string()
    .min(1, { message: "Nama pustakawan wajib diisi" })
    .max(255, { message: "Nama pustakawan maksimal 255 karakter" }),
  competency_type: z.enum(["workshop", "seminar", "bimtek", "lainnya"]),
  organizer: z
    .string()
    .min(1, { message: "Penyelenggara kegiatan wajib diisi" })
    .max(255, { message: "Penyelenggara kegiatan maksimal 255 karakter" }),
})

export type CompetencyDevelopmentFormData = z.infer<
  typeof competencyDevelopmentFormSchema
>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
