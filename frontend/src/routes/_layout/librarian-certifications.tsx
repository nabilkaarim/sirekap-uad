import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { RotateCcw, Search } from "lucide-react"
import { type FormEvent, useState } from "react"

import {
  type CertificationSearchField,
  type CertificationStatus,
  LibrarianCertificationsService,
} from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import AddLibrarianCertification from "@/components/LibrarianCertifications/AddLibrarianCertification"
import { columns } from "@/components/LibrarianCertifications/columns"
import { certificationStatusOptions } from "@/components/LibrarianCertifications/form"
import PendingLibrarianCertifications from "@/components/LibrarianCertifications/PendingLibrarianCertifications"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const Route = createFileRoute("/_layout/librarian-certifications")({
  component: LibrarianCertifications,
  head: () => ({
    meta: [
      {
        title: "Sertifikasi Pustakawan - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

interface Filters {
  search: string
  search_field: CertificationSearchField
  status: string
  date_from: string
  date_to: string
}

const emptyFilters: Filters = {
  search: "",
  search_field: "librarian_name",
  status: "all",
  date_from: "",
  date_to: "",
}

function LibrarianCertificationsTable({ filters }: { filters: Filters }) {
  const { data: result, isPending } = useQuery({
    queryKey: ["librarian-certifications", filters],
    queryFn: async () =>
      (
        await LibrarianCertificationsService.readLibrarianCertifications({
          query: {
            skip: 0,
            limit: 100,
            search: filters.search || undefined,
            search_field: filters.search_field,
            status:
              filters.status === "all"
                ? undefined
                : (filters.status as CertificationStatus),
            date_from: filters.date_from || undefined,
            date_to: filters.date_to || undefined,
          },
        })
      ).data,
  })

  if (isPending) {
    return <PendingLibrarianCertifications />
  }

  if (!result || result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">Belum ada data</h3>
        <p className="text-muted-foreground">
          Tambahkan data sertifikasi pustakawan atau ubah filter pencarian.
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

function LibrarianCertifications() {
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
            Sertifikasi Pustakawan
          </h1>
          <p className="text-muted-foreground">
            Rekap data pustakawan tersertifikasi
          </p>
        </div>
        <AddLibrarianCertification />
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
                  placeholder="Cari data sertifikasi pustakawan"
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
                  updateDraft("search_field", value as CertificationSearchField)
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
                  <SelectItem value="cluster">Klaster</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[250px_auto_auto_auto]">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" htmlFor="filter-status">
                Status
              </label>
              <Select
                value={draftFilters.status}
                onValueChange={(value) => updateDraft("status", value)}
              >
                <SelectTrigger
                  id="filter-status"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Semua status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua status</SelectItem>
                  {certificationStatusOptions.map((option) => (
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

      <LibrarianCertificationsTable filters={filters} />
    </div>
  )
}
