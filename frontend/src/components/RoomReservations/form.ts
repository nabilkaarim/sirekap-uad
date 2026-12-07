import { z } from "zod"

export const roomNameOptions = [
  { value: "Ruang Literasi", label: "Ruang Literasi" },
  { value: "Ruang Rapat", label: "Ruang Rapat" },
] as const

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

export const roomReservationFormSchema = z
  .object({
    room_name: z.enum(["Ruang Literasi", "Ruang Rapat"]),
    reserver_name: z.string().min(1, { message: "Nama pemesan wajib diisi" }),
    organization: z.string().min(1, { message: "Organisasi wajib diisi" }),
    reservation_date: z
      .string()
      .min(1, { message: "Tanggal reservasi wajib diisi" }),
    start_time: z
      .string()
      .regex(timePattern, { message: "Jam mulai tidak valid" }),
    end_time: z
      .string()
      .regex(timePattern, { message: "Jam selesai tidak valid" }),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: "Jam selesai harus setelah jam mulai",
    path: ["end_time"],
  })

export type RoomReservationFormData = z.infer<typeof roomReservationFormSchema>

export function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function toTimeInputValue(value: string) {
  return value.slice(0, 5)
}
