import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import AddLibraryOrientation from "@/components/LibraryOrientations/AddLibraryOrientation"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/library-orientations/new")({
  component: AddLibraryOrientationPage,
  head: () => ({
    meta: [
      {
        title: "Tambah Library Orientation - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

function AddLibraryOrientationPage() {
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
            to="/library-orientations"
            aria-label="Kembali ke daftar library orientation"
          >
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tambah Data Library Orientation
          </h1>
          <p className="text-muted-foreground">
            Isi detail kegiatan library orientation.
          </p>
        </div>
      </div>

      <AddLibraryOrientation />
    </div>
  )
}
