import type { ColumnDef } from "@tanstack/react-table"

import type { CompetencyDevelopmentPublic, CompetencyType } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { CompetencyDevelopmentActionsMenu } from "./CompetencyDevelopmentActionsMenu"

const typeClassNames: Record<CompetencyType, string> = {
  workshop:
    "border-transparent bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  seminar:
    "border-transparent bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  bimtek:
    "border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  lainnya:
    "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
}

const typeLabels: Record<CompetencyType, string> = {
  workshop: "Workshop",
  seminar: "Seminar",
  bimtek: "Bimtek",
  lainnya: "Lainnya",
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
  CompetencyDevelopmentPublic
>[] = [
  {
    accessorKey: "activity_date",
    header: "Tanggal",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.activity_date)}
      </span>
    ),
  },
  {
    accessorKey: "activity_title",
    header: "Judul Kegiatan",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.activity_title}</span>
    ),
  },
  {
    accessorKey: "librarian_name",
    header: "Nama Pustakawan",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.librarian_name}</span>
    ),
  },
  {
    accessorKey: "competency_type",
    header: "Jenis Pengembangan",
    cell: ({ row }) => (
      <Badge
        className={cn("border", typeClassNames[row.original.competency_type])}
      >
        {typeLabels[row.original.competency_type]}
      </Badge>
    ),
  },
  {
    accessorKey: "organizer",
    header: "Penyelenggara",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.organizer}</span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <CompetencyDevelopmentActionsMenu development={row.original} />
      </div>
    ),
  },
]
