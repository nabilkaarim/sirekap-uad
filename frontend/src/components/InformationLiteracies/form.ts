import { z } from "zod"

export const trainingTypeOptions = [
  { value: "reguler", label: "Reguler" },
  { value: "request", label: "Request" },
] as const

export const methodOptions = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
] as const

export const informationLiteracyFormSchema = z.object({
  implementation_date: z
    .string()
    .min(1, { message: "Tanggal pelaksanaan wajib diisi" }),
  training_type: z.enum(["reguler", "request"]),
  method: z.enum(["online", "offline"]),
  material_type: z
    .string()
    .min(1, { message: "Jenis materi wajib diisi" })
    .max(255, { message: "Jenis materi maksimal 255 karakter" }),
  speaker_name: z
    .string()
    .min(1, { message: "Nama pemateri wajib diisi" })
    .max(255, { message: "Nama pemateri maksimal 255 karakter" }),
  number_of_participants: z
    .string()
    .min(1, { message: "Jumlah peserta wajib diisi" })
    .refine((value) => /^\d+$/.test(value) && Number(value) >= 1, {
      message: "Jumlah peserta minimal 1",
    }),
  training_title: z
    .string()
    .min(1, { message: "Judul pelatihan wajib diisi" })
    .max(255, { message: "Judul pelatihan maksimal 255 karakter" }),
})

export type InformationLiteracyFormData = z.infer<
  typeof informationLiteracyFormSchema
>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
