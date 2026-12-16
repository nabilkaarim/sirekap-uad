import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Plus, RotateCcw, Search } from "lucide-react"
import { type FormEvent, useState } from "react"

import {
  type ManuscriptType,
  RepositoriesService,
  type RepositorySearchField,
} from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { DateFilterDialog } from "@/components/Common/DateFilterDialog"
import { StudyProgramFilter } from "@/components/Common/StudyProgramFilter"
import { columns } from "@/components/Repositories/columns"
import PendingRepositories from "@/components/Repositories/PendingRepositories"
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

export const Route = createFileRoute("/_layout/repositories/")({
  component: Repositories,
  head: () => ({
    meta: [
      {
        title: "Repositori - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

interface Filters {
  search: string
  search_field: RepositorySearchField
  study_program: string
  manuscript_type: string
  date_from: string
  date_to: string
}

const emptyFilters: Filters = {
  search: "",
  search_field: "title",
  study_program: "",
  manuscript_type: "all",
  date_from: "",
  date_to: "",
}

function RepositoriesTable({ filters }: { filters: Filters }) {
  const { data: result, isPending } = useQuery({
    queryKey: ["repositories", filters],
    queryFn: async () =>
      (
        await RepositoriesService.readRepositories({
          query: {
            skip: 0,
            limit: 100,
            search: filters.search || undefined,
            search_field: filters.search_field,
            study_program: filters.study_program || undefined,
            manuscript_type:
              filters.manuscript_type === "all"
                ? undefined
                : (filters.manuscript_type as ManuscriptType),
            date_from: filters.date_from || undefined,
            date_to: filters.date_to || undefined,
          },
        })
      ).data,
  })

  if (isPending) {
    return <PendingRepositories />
  }

  if (!result || result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">Belum ada data</h3>
        <p className="text-muted-foreground">
          Tambahkan data repositori atau ubah filter pencarian.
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

function Repositories() {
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
          <h1 className="text-2xl font-bold tracking-tight">Repositori</h1>
          <p className="text-muted-foreground">
            Arsip naskah yang telah disetujui
          </p>
        </div>
        <Button asChild className="my-4">
          <Link to="/repositories/new">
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
                  placeholder="Cari data repositori"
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
                  updateDraft("search_field", value as RepositorySearchField)
                }
              >
                <SelectTrigger
                  id="filter-search-field"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Pilih jenis pencarian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="title">Judul karya</SelectItem>
                  <SelectItem value="author">Nama pengarang</SelectItem>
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
              <label className="text-sm font-medium" htmlFor="filter-type">
                Jenis naskah
              </label>
              <Select
                value={draftFilters.manuscript_type}
                onValueChange={(value) => updateDraft("manuscript_type", value)}
              >
                <SelectTrigger
                  id="filter-type"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Semua jenis naskah" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua jenis naskah</SelectItem>
                  <SelectItem value="skripsi">Skripsi</SelectItem>
                  <SelectItem value="thesis">Tesis</SelectItem>
                  <SelectItem value="disertasi">Disertasi</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <DateFilterDialog
                dateFrom={draftFilters.date_from}
                dateTo={draftFilters.date_to}
                description="Pilih rentang tanggal approve naskah yang ingin ditampilkan."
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

      <RepositoriesTable filters={filters} />
    </div>
  )
}
