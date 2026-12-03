import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { RotateCcw, Search } from "lucide-react"
import { useState } from "react"

import { SimilarityChecksService, type SimilarityTool } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import AddSimilarityCheck from "@/components/SimilarityChecks/AddSimilarityCheck"
import { columns } from "@/components/SimilarityChecks/columns"
import PendingSimilarityChecks from "@/components/SimilarityChecks/PendingSimilarityChecks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const Route = createFileRoute("/_layout/similarity-checks")({
  component: SimilarityChecks,
  head: () => ({
    meta: [
      {
        title: "Cek Similarity - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

interface Filters {
  study_program: string
  tool: string
  date_from: string
  date_to: string
}

const emptyFilters: Filters = {
  study_program: "",
  tool: "all",
  date_from: "",
  date_to: "",
}

function SimilarityChecksTable({ filters }: { filters: Filters }) {
  const { data: result, isPending } = useQuery({
    queryKey: ["similarity-checks", filters],
    queryFn: async () =>
      (
        await SimilarityChecksService.readSimilarityChecks({
          query: {
            skip: 0,
            limit: 100,
            study_program: filters.study_program || undefined,
            tool:
              filters.tool === "all"
                ? undefined
                : (filters.tool as SimilarityTool),
            date_from: filters.date_from || undefined,
            date_to: filters.date_to || undefined,
          },
        })
      ).data,
  })

  if (isPending) {
    return <PendingSimilarityChecks />
  }

  if (!result || result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">Belum ada data</h3>
        <p className="text-muted-foreground">
          Tambahkan data cek similarity atau ubah filter pencarian.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Menampilkan {result.data.length} dari {result.count} data
      </p>
      <DataTable columns={columns} data={result.data} />
    </div>
  )
}

function SimilarityChecks() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)

  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cek Similarity</h1>
          <p className="text-muted-foreground">
            Rekap pengecekan similarity mahasiswa
          </p>
        </div>
        <AddSimilarityCheck />
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-sm font-medium"
              htmlFor="filter-study-program"
            >
              Prodi
            </label>
            <Input
              id="filter-study-program"
              placeholder="Cari prodi..."
              value={filters.study_program}
              onChange={(event) =>
                updateFilter("study_program", event.target.value)
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="filter-tool">
              Tools
            </label>
            <Select
              value={filters.tool}
              onValueChange={(value) => updateFilter("tool", value)}
            >
              <SelectTrigger id="filter-tool">
                <SelectValue placeholder="Semua tools" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua tools</SelectItem>
                <SelectItem value="turnitin">Turnitin</SelectItem>
                <SelectItem value="compilatio">Compilatio</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="filter-date-from">
              Dari Tanggal
            </label>
            <Input
              id="filter-date-from"
              type="date"
              value={filters.date_from}
              onChange={(event) =>
                updateFilter("date_from", event.target.value)
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="filter-date-to">
              Sampai Tanggal
            </label>
            <Input
              id="filter-date-to"
              type="date"
              value={filters.date_to}
              onChange={(event) => updateFilter("date_to", event.target.value)}
            />
          </div>

          <div className="flex items-end">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setFilters(emptyFilters)}
            >
              <RotateCcw className="mr-2 size-4" />
              Reset
            </Button>
          </div>
        </div>
      </div>

      <SimilarityChecksTable filters={filters} />
    </div>
  )
}
