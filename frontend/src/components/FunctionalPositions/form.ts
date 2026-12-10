import { z } from "zod"

export const jabfungStatusOptions = [
  { value: "staff", label: "Staff" },
  { value: "kepala_unit", label: "Kepala Unit" },
] as const

export const locationOptions = [
  { value: "kampus_1", label: "Kampus 1" },
  { value: "kampus_2", label: "Kampus 2" },
  { value: "kampus_3", label: "Kampus 3" },
  { value: "kedokteran", label: "Kedokteran" },
  { value: "kampus_4_timur", label: "Kampus 4 Timur" },
  { value: "kampus_4_barat", label: "Kampus 4 Barat" },
] as const

export const functionalPositionFormSchema = z.object({
  librarian_name: z
    .string()
    .min(1, { message: "Nama pustakawan wajib diisi" })
    .max(255, { message: "Nama pustakawan maksimal 255 karakter" }),
  status_jabfung: z.enum(["staff", "kepala_unit"]),
  location: z.enum([
    "kampus_1",
    "kampus_2",
    "kampus_3",
    "kedokteran",
    "kampus_4_timur",
    "kampus_4_barat",
  ]),
})

export type FunctionalPositionFormData = z.infer<
  typeof functionalPositionFormSchema
>
