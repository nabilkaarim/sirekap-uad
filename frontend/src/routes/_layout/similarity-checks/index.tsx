import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Plus, RotateCcw, Search } from "lucide-react"
import { type FormEvent, useState } from "react"

import {
  SimilarityChecksService,
  type SimilaritySearchField,
  type SimilarityTool,
} from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { DateFilterDialog } from "@/components/Common/DateFilterDialog"
import { StudyProgramFilter } from "@/components/Common/StudyProgramFilter"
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
import { useStudyProgramSuggestions } from "@/hooks/useStudyProgramSuggestions"

export const Route = createFileRoute("/_layout/similarity-checks/")({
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
  search: string
  search_field: SimilaritySearchField
  study_program: string
  tool: string
  date_from: string
  date_to: string
}

const emptyFilters: Filters = {
  search: "",
  search_field: "requester",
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
            search: filters.search || undefined,
            search_field: filters.search_field,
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
  const [draftFilters, setDraftFilters] = useState<Filters>(emptyFilters)
  const { studyPrograms } = useStudyProgramSuggestions()

  const updateDraft = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setDraftFilters((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFilters(draftFilters)
  }

  const handleReset = () => {
    setDraftFilters(emptyFilters)
    setFilters(emptyFilters)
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
        <Button asChild className="my-4">
          <Link to="/similarity-checks/new">
            <Plus className="mr-2" />
            Tambah Data
          </Link>
        </Button>
      </div>

      <div className="rounded-lg border bg-card p-5 shadow-sm sm:p-6">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" htmlFor="filter-search">
                Cari
              </label>
              <div className="relative">
                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  id="filter-search"
                  placeholder="Cari data cek similarity"
                  className="h-11 rounded-[10px] pl-9"
                  value={draftFilters.search}
                  onChange={(event) =>
                    updateDraft("search", event.target.value)
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                className="text-sm font-medium"
                htmlFor="filter-search-field"
              >
                Jenis Pencarian
              </label>
              <Select
                value={draftFilters.search_field}
                onValueChange={(value) =>
                  updateDraft("search_field", value as SimilaritySearchField)
                }
              >
                <SelectTrigger
                  id="filter-search-field"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Pilih jenis pencarian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="requester">Nama pemohon</SelectItem>
                  <SelectItem value="study_program">Prodi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto_auto]">
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Prodi</span>
              <StudyProgramFilter
                value={draftFilters.study_program}
                options={studyPrograms}
                onChange={(value) => updateDraft("study_program", value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" htmlFor="filter-tool">
                Tools
              </label>
              <Select
                value={draftFilters.tool}
                onValueChange={(value) => updateDraft("tool", value)}
              >
                <SelectTrigger
                  id="filter-tool"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Semua tools" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua tools</SelectItem>
                  <SelectItem value="turnitin">Turnitin</SelectItem>
                  <SelectItem value="compilatio">Compilatio</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <DateFilterDialog
                dateFrom={draftFilters.date_from}
                dateTo={draftFilters.date_to}
                description="Pilih rentang tanggal pengecekan yang ingin ditampilkan."
                onApply={(dateFrom, dateTo) => {
                  setDraftFilters((current) => ({
                    ...current,
                    date_from: dateFrom,
                    date_to: dateTo,
                  }))
                }}
              />
            </div>

            <div className="flex items-end">
              <Button type="submit" className="h-11 min-w-24 px-8">
                Cari
              </Button>
            </div>

            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                className="h-11 min-w-24 px-8"
                onClick={handleReset}
              >
                <RotateCcw className="mr-2 size-4" />
                Reset
              </Button>
            </div>
          </div>
        </form>
      </div>

      <SimilarityChecksTable filters={filters} />
    </div>
  )
}
