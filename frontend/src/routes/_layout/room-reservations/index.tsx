import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Plus, RotateCcw, Search } from "lucide-react"
import { type FormEvent, useState } from "react"

import {
  type RoomName,
  type RoomReservationSearchField,
  RoomReservationsService,
} from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { DateFilterDialog } from "@/components/Common/DateFilterDialog"
import { columns } from "@/components/RoomReservations/columns"
import { roomNameOptions } from "@/components/RoomReservations/form"
import PendingRoomReservations from "@/components/RoomReservations/PendingRoomReservations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const Route = createFileRoute("/_layout/room-reservations/")({
  component: RoomReservations,
  head: () => ({
    meta: [
      {
        title: "Peminjaman Ruangan - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

interface Filters {
  search: string
  search_field: RoomReservationSearchField
  room_name: string
  date_from: string
  date_to: string
}

const emptyFilters: Filters = {
  search: "",
  search_field: "reserver_name",
  room_name: "all",
  date_from: "",
  date_to: "",
}

function RoomReservationsTable({ filters }: { filters: Filters }) {
  const { data: result, isPending } = useQuery({
    queryKey: ["room-reservations", filters],
    queryFn: async () =>
      (
        await RoomReservationsService.readRoomReservations({
          query: {
            skip: 0,
            limit: 100,
            search: filters.search || undefined,
            search_field: filters.search_field,
            room_name:
              filters.room_name === "all"
                ? undefined
                : (filters.room_name as RoomName),
            date_from: filters.date_from || undefined,
            date_to: filters.date_to || undefined,
          },
        })
      ).data,
  })

  if (isPending) {
    return <PendingRoomReservations />
  }

  if (!result || result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">Belum ada data</h3>
        <p className="text-muted-foreground">
          Tambahkan data reservasi ruang atau ubah filter pencarian.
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

function RoomReservations() {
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
            Peminjaman Ruangan
          </h1>
          <p className="text-muted-foreground">
            Rekap pemesanan ruang perpustakaan
          </p>
        </div>
        <Button asChild className="my-4">
          <Link to="/room-reservations/new">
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
                  placeholder="Cari data reservasi ruang"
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
                  updateDraft(
                    "search_field",
                    value as RoomReservationSearchField,
                  )
                }
              >
                <SelectTrigger
                  id="filter-search-field"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Pilih jenis pencarian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reserver_name">Nama pemesan</SelectItem>
                  <SelectItem value="organization">Organisasi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" htmlFor="filter-room">
                Ruang
              </label>
              <Select
                value={draftFilters.room_name}
                onValueChange={(value) => updateDraft("room_name", value)}
              >
                <SelectTrigger
                  id="filter-room"
                  className="h-11 w-full rounded-[10px]"
                >
                  <SelectValue placeholder="Semua ruang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua ruang</SelectItem>
                  {roomNameOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <DateFilterDialog
                dateFrom={draftFilters.date_from}
                dateTo={draftFilters.date_to}
                description="Pilih rentang tanggal reservasi yang ingin ditampilkan."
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

      <RoomReservationsTable filters={filters} />
    </div>
  )
}
