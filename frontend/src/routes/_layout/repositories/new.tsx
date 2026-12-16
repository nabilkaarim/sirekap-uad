import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import AddRepository from "@/components/Repositories/AddRepository"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/repositories/new")({
  component: AddRepositoryPage,
  head: () => ({
    meta: [
      {
        title: "Tambah Data Repositori - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

function AddRepositoryPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <Button
          asChild
          variant="outline"
          size="icon"
          className="mt-0.5 shrink-0 rounded-[10px]"
        >
          <Link to="/repositories" aria-label="Kembali ke daftar repositori">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tambah Data Repositori
          </h1>
          <p className="text-muted-foreground">
            Isi detail naskah yang telah disetujui.
          </p>
        </div>
      </div>

      <AddRepository />
    </div>
  )
}
