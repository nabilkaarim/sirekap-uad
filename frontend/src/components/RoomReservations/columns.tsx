import type { ColumnDef } from "@tanstack/react-table"

import type { RoomName, RoomReservationPublic } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { RoomReservationActionsMenu } from "./RoomReservationActionsMenu"

const roomClassNames: Record<RoomName, string> = {
  "Ruang Literasi":
    "border-transparent bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  "Ruang Rapat":
    "border-transparent bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function formatTime(value: string) {
  return value.slice(0, 5)
}

export const columns: ColumnDef<DataTableFeatures, RoomReservationPublic>[] = [
  {
    accessorKey: "reservation_date",
    header: "Tanggal",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.reservation_date)}
      </span>
    ),
  },
  {
    accessorKey: "room_name",
    header: "Ruang",
    cell: ({ row }) => (
      <Badge className={cn("border", roomClassNames[row.original.room_name])}>
        {row.original.room_name}
      </Badge>
    ),
  },
  {
    accessorKey: "reserver_name",
    header: "Nama Pemesan",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.reserver_name}</span>
    ),
  },
  {
    accessorKey: "organization",
    header: "Organisasi",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.organization}</span>
    ),
  },
  {
    id: "time",
    header: "Waktu",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatTime(row.original.start_time)} -{" "}
        {formatTime(row.original.end_time)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <RoomReservationActionsMenu reservation={row.original} />
      </div>
    ),
  },
]
