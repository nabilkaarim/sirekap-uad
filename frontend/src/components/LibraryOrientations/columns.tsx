import type { ColumnDef } from "@tanstack/react-table"

import type { LibraryOrientationPublic, OrientationMethod } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { LibraryOrientationActionsMenu } from "./LibraryOrientationActionsMenu"

const methodClassNames: Record<OrientationMethod, string> = {
  online:
    "border-transparent bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  offline:
    "border-transparent bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
}

const methodLabels: Record<OrientationMethod, string> = {
  online: "Online",
  offline: "Offline",
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export const columns: ColumnDef<DataTableFeatures, LibraryOrientationPublic>[] =
  [
    {
      accessorKey: "orientation_date",
      header: "Tanggal",
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatDate(row.original.orientation_date)}
        </span>
      ),
    },
    {
      accessorKey: "orientation_title",
      header: "Judul Orientasi",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.orientation_title}</span>
      ),
    },
    {
      accessorKey: "method",
      header: "Metode",
      cell: ({ row }) => (
        <Badge className={cn("border", methodClassNames[row.original.method])}>
          {methodLabels[row.original.method]}
        </Badge>
      ),
    },
    {
      accessorKey: "speaker_name",
      header: "Pembicara",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.speaker_name}
        </span>
      ),
    },
    {
      accessorKey: "number_of_participants",
      header: "Jumlah Peserta",
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {row.original.number_of_participants}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <LibraryOrientationActionsMenu orientation={row.original} />
        </div>
      ),
    },
  ]
