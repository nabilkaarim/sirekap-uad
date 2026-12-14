import { z } from "zod"

export const certificationStatusOptions = [
  { value: "lulus", label: "Lulus" },
  { value: "belum_lulus", label: "Belum Lulus" },
] as const

export const librarianCertificationFormSchema = z.object({
  librarian_name: z
    .string()
    .min(1, { message: "Nama pustakawan wajib diisi" })
    .max(255, { message: "Nama pustakawan maksimal 255 karakter" }),
  certification_date: z
    .string()
    .min(1, { message: "Waktu sertifikasi wajib diisi" }),
  cluster: z
    .string()
    .min(1, { message: "Klaster wajib diisi" })
    .max(255, { message: "Klaster maksimal 255 karakter" }),
  status: z.enum(["lulus", "belum_lulus"]),
})

export type LibrarianCertificationFormData = z.infer<
  typeof librarianCertificationFormSchema
>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
