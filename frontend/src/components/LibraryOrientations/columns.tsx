import type { ColumnDef } from "@tanstack/react-table"

import type { LibraryOrientationPublic, OrientationMethod } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { LibraryOrientationActionsMenu } from "./LibraryOrientationActionsMenu"

const methodLabels: Record<OrientationMethod, string> = {
  online: "Online",
  offline: "Offline",
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function centeredHeader(label: string) {
  return () => <span className="block text-center">{label}</span>
}

export const columns: ColumnDef<DataTableFeatures, LibraryOrientationPublic>[] =
  [
    {
      accessorKey: "orientation_date",
      header: centeredHeader("Tanggal"),
      cell: ({ row }) => (
        <span className="block text-center whitespace-nowrap">
          {formatDate(row.original.orientation_date)}
        </span>
      ),
    },
    {
      accessorKey: "orientation_title",
      header: centeredHeader("Judul Orientasi"),
      cell: ({ row }) => (
        <span className="block text-center font-medium">
          {row.original.orientation_title}
        </span>
      ),
    },
    {
      accessorKey: "method",
      header: centeredHeader("Metode"),
      cell: ({ row }) => (
        <span className="block text-center">
          {methodLabels[row.original.method]}
        </span>
      ),
    },
    {
      accessorKey: "speaker_name",
      header: centeredHeader("Pembicara"),
      cell: ({ row }) => (
        <span className="block text-center text-muted-foreground">
          {row.original.speaker_name}
        </span>
      ),
    },
    {
      accessorKey: "number_of_participants",
      header: centeredHeader("Jumlah Peserta"),
      cell: ({ row }) => (
        <span className="block text-center whitespace-nowrap">
          {row.original.number_of_participants}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <LibraryOrientationActionsMenu orientation={row.original} />
        </div>
      ),
    },
  ]
