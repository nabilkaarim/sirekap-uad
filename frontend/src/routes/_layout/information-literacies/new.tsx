import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import AddInformationLiteracy from "@/components/InformationLiteracies/AddInformationLiteracy"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/information-literacies/new")({
  component: AddInformationLiteracyPage,
  head: () => ({
    meta: [
      {
        title: "Tambah Literasi Informasi - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

function AddInformationLiteracyPage() {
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
            to="/information-literacies"
            aria-label="Kembali ke daftar literasi informasi"
          >
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tambah Data Literasi Informasi
          </h1>
          <p className="text-muted-foreground">
            Isi detail kegiatan literasi informasi.
          </p>
        </div>
      </div>

      <AddInformationLiteracy />
    </div>
  )
}
