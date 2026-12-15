import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import AddSimilarityCheck from "@/components/SimilarityChecks/AddSimilarityCheck"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/similarity-checks/new")({
  component: AddSimilarityCheckPage,
  head: () => ({
    meta: [
      {
        title: "Tambah Cek Similarity - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

function AddSimilarityCheckPage() {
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
            to="/similarity-checks"
            aria-label="Kembali ke daftar cek similarity"
          >
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tambah Data Cek Similarity
          </h1>
          <p className="text-muted-foreground">
            Isi detail pengecekan similarity mahasiswa.
          </p>
        </div>
      </div>

      <AddSimilarityCheck />
    </div>
  )
}
