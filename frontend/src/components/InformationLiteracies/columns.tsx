import type { ColumnDef } from "@tanstack/react-table"

import type {
  InformationLiteracyPublic,
  OrientationMethod,
  TrainingType,
} from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { InformationLiteracyActionsMenu } from "./InformationLiteracyActionsMenu"

const trainingTypeClassNames: Record<TrainingType, string> = {
  reguler:
    "border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  request:
    "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
}

const trainingTypeLabels: Record<TrainingType, string> = {
  reguler: "Reguler",
  request: "Request",
}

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

export const columns: ColumnDef<
  DataTableFeatures,
  InformationLiteracyPublic
>[] = [
  {
    accessorKey: "implementation_date",
    header: "Tanggal",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.implementation_date)}
      </span>
    ),
  },
  {
    accessorKey: "training_title",
    header: "Judul Pelatihan",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.training_title}</span>
    ),
  },
  {
    accessorKey: "training_type",
    header: "Jenis Pelatihan",
    cell: ({ row }) => (
      <Badge
        className={cn(
          "border",
          trainingTypeClassNames[row.original.training_type],
        )}
      >
        {trainingTypeLabels[row.original.training_type]}
      </Badge>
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
    accessorKey: "material_type",
    header: "Jenis Materi",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.material_type}
      </span>
    ),
  },
  {
    accessorKey: "speaker_name",
    header: "Pemateri",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.speaker_name}</span>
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
        <InformationLiteracyActionsMenu literacy={row.original} />
      </div>
    ),
  },
]
