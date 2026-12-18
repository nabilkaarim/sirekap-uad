import type { ColumnDef } from "@tanstack/react-table"

import type { RoomReservationPublic } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { RoomReservationActionsMenu } from "./RoomReservationActionsMenu"

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function formatTime(value: string) {
  return value.slice(0, 5)
}

function centeredHeader(label: string) {
  return () => <span className="block text-center">{label}</span>
}

export const columns: ColumnDef<DataTableFeatures, RoomReservationPublic>[] = [
  {
    accessorKey: "reservation_date",
    header: centeredHeader("Tanggal Reservasi"),
    cell: ({ row }) => (
      <span className="block text-center whitespace-nowrap">
        {formatDate(row.original.reservation_date)}
      </span>
    ),
  },
  {
    accessorKey: "reserver_name",
    header: centeredHeader("Nama Pemesan"),
    cell: ({ row }) => (
      <span className="block text-center font-medium">
        {row.original.reserver_name}
      </span>
    ),
  },
  {
    accessorKey: "organization",
    header: centeredHeader("Organisasi"),
    cell: ({ row }) => (
      <span className="block text-center text-muted-foreground">
        {row.original.organization}
      </span>
    ),
  },
  {
    accessorKey: "room_name",
    header: centeredHeader("Ruang"),
    cell: ({ row }) => (
      <span className="block text-center">{row.original.room_name}</span>
    ),
  },
  {
    id: "time",
    header: centeredHeader("Waktu"),
    cell: ({ row }) => (
      <span className="block text-center whitespace-nowrap">
        {formatTime(row.original.start_time)} -{" "}
        {formatTime(row.original.end_time)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-center">
        <RoomReservationActionsMenu reservation={row.original} />
      </div>
    ),
  },
]
