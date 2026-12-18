import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import AddRoomReservation from "@/components/RoomReservations/AddRoomReservation"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/room-reservations/new")({
  component: AddRoomReservationPage,
  head: () => ({
    meta: [
      {
        title: "Tambah Data Peminjaman Ruangan - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

function AddRoomReservationPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <Button
          asChild
          variant="outline"
          size="icon"
          className="mt-0.5 shrink-0 rounded-[10px]"
        >
          <Link
            to="/room-reservations"
            aria-label="Kembali ke daftar peminjaman ruangan"
          >
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tambah Data Peminjaman Ruangan
          </h1>
          <p className="text-muted-foreground">
            Isi detail pemesanan ruang perpustakaan.
          </p>
        </div>
      </div>

      <AddRoomReservation />
    </div>
  )
}
