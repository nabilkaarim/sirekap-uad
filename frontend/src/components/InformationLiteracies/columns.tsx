import type { ColumnDef } from "@tanstack/react-table"

import type {
  InformationLiteracyPublic,
  OrientationMethod,
  TrainingType,
} from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { InformationLiteracyActionsMenu } from "./InformationLiteracyActionsMenu"

const trainingTypeLabels: Record<TrainingType, string> = {
  reguler: "Reguler",
  request: "Request",
}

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

export const columns: ColumnDef<
  DataTableFeatures,
  InformationLiteracyPublic
>[] = [
  {
    accessorKey: "implementation_date",
    header: centeredHeader("Tanggal"),
    cell: ({ row }) => (
      <span className="block text-center whitespace-nowrap">
        {formatDate(row.original.implementation_date)}
      </span>
    ),
  },
  {
    accessorKey: "training_title",
    header: centeredHeader("Judul Pelatihan"),
    cell: ({ row }) => (
      <span className="block text-center font-medium">
        {row.original.training_title}
      </span>
    ),
  },
  {
    accessorKey: "training_type",
    header: centeredHeader("Jenis Pelatihan"),
    cell: ({ row }) => (
      <span className="block text-center">
        {trainingTypeLabels[row.original.training_type]}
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
    accessorKey: "material_type",
    header: centeredHeader("Jenis Materi"),
    cell: ({ row }) => (
      <span className="block text-center text-muted-foreground">
        {row.original.material_type}
      </span>
    ),
  },
  {
    accessorKey: "speaker_name",
    header: centeredHeader("Pemateri"),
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
        <InformationLiteracyActionsMenu literacy={row.original} />
      </div>
    ),
  },
]
