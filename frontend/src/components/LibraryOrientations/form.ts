import { z } from "zod"

export const orientationMethodOptions = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
] as const

export const libraryOrientationFormSchema = z.object({
  orientation_date: z
    .string()
    .min(1, { message: "Tanggal orientasi wajib diisi" }),
  orientation_title: z
    .string()
    .min(1, { message: "Judul orientasi wajib diisi" })
    .max(255, { message: "Judul orientasi maksimal 255 karakter" }),
  method: z.enum(["online", "offline"]),
  speaker_name: z
    .string()
    .min(1, { message: "Nama pembicara wajib diisi" })
    .max(255, { message: "Nama pembicara maksimal 255 karakter" }),
  number_of_participants: z
    .string()
    .min(1, { message: "Jumlah peserta wajib diisi" })
    .refine((value) => /^\d+$/.test(value) && Number(value) >= 1, {
      message: "Jumlah peserta minimal 1",
    }),
})

export type LibraryOrientationFormData = z.infer<
  typeof libraryOrientationFormSchema
>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
