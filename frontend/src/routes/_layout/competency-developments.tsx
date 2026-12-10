import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { RotateCcw, Search } from "lucide-react"
import { type FormEvent, useState } from "react"

import {
  CompetencyDevelopmentsService,
  type CompetencySearchField,
  type CompetencyType,
} from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import AddCompetencyDevelopment from "@/components/CompetencyDevelopments/AddCompetencyDevelopment"
import { columns } from "@/components/CompetencyDevelopments/columns"
import { competencyTypeOptions } from "@/components/CompetencyDevelopments/form"
import PendingCompetencyDevelopments from "@/components/CompetencyDevelopments/PendingCompetencyDevelopments"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const Route = createFileRoute("/_layout/competency-developments")({
  component: CompetencyDevelopments,
  head: () => ({
    meta: [
      {
        title: "Pengembangan Kompetensi - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

interface Filters {
  search: string
  search_field: CompetencySearchField
  competency_type: string
  date_from: string
  date_to: string
}

const emptyFilters: Filters = {
  search: "",
  search_field: "librarian_name",
  competency_type: "all",
  date_from: "",
  date_to: "",
}

function CompetencyDevelopmentsTable({ filters }: { filters: Filters }) {
  const { data: result, isPending } = useQuery({
    queryKey: ["competency-developments", filters],
    queryFn: async () =>
      (
        await CompetencyDevelopmentsService.readCompetencyDevelopments({
          query: {
            skip: 0,
            limit: 100,
            search: filters.search || undefined,
            search_field: filters.search_field,
            competency_type:
              filters.competency_type === "all"
                ? undefined
                : (filters.competency_type as CompetencyType),
            date_from: filters.date_from || undefined,
            date_to: filters.date_to || undefined,
          },
        })
      ).data,
  })

  if (isPending) {
    return <PendingCompetencyDevelopments />
  }

  if (!result || result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">Belum ada data</h3>
        <p className="text-muted-foreground">
          Tambahkan data pengembangan kompetensi atau ubah filter pencarian.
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

function CompetencyDevelopments() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [draftFilters, setDraftFilters] = useState<Filters>(emptyFilters)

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
          <h1 className="text-2xl font-bold tracking-tight">
            Pengembangan Kompetensi Pustakawan
          </h1>
          <p className="text-muted-foreground">
            Rekap aktivitas pengembangan kompetensi pustakawan
          </p>
        </div>
        <AddCompetencyDevelopment />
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
                  placeholder="Cari data pengembangan kompetensi"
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
                  updateDraft("search_field", value as CompetencySearchField)
                }
              >
                <SelectTrigger
                  id="filter-search-field"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Pilih jenis pencarian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="librarian_name">
                    Nama pustakawan
                  </SelectItem>
                  <SelectItem value="organizer">Penyelenggara</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[250px_auto_auto_auto]">
            <div className="flex flex-col gap-1.5">
              <label
                className="text-sm font-medium"
                htmlFor="filter-competency-type"
              >
                Jenis Pengembangan
              </label>
              <Select
                value={draftFilters.competency_type}
                onValueChange={(value) => updateDraft("competency_type", value)}
              >
                <SelectTrigger
                  id="filter-competency-type"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Semua jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua jenis</SelectItem>
                  {competencyTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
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
                className="h-11 w-full rounded-[10px]"
                value={draftFilters.date_from}
                onChange={(event) =>
                  updateDraft("date_from", event.target.value)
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
                className="h-11 w-full rounded-[10px]"
                value={draftFilters.date_to}
                onChange={(event) => updateDraft("date_to", event.target.value)}
              />
            </div>

            <div className="flex items-end gap-2">
              <Button type="submit" className="h-11 min-w-24 px-8">
                Cari
              </Button>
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

      <CompetencyDevelopmentsTable filters={filters} />
    </div>
  )
}
