import type { ColumnDef } from "@tanstack/react-table"
import { ExternalLink } from "lucide-react"

import type {
  ManuscriptType,
  RepositoryPublic,
  RepositoryStatus,
} from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { RepositoryActionsMenu } from "./RepositoryActionsMenu"

const manuscriptTypeLabels: Record<ManuscriptType, string> = {
  skripsi: "Skripsi",
  thesis: "Tesis",
  disertasi: "Disertasi",
}

const statusLabels: Record<RepositoryStatus, string> = {
  approve: "Approve",
  return: "Return",
  retire: "Retire",
}

const statusClassNames: Record<RepositoryStatus, string> = {
  approve:
    "border-transparent bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  return:
    "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  retire:
    "border-transparent bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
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

export const columns: ColumnDef<DataTableFeatures, RepositoryPublic>[] = [
  {
    accessorKey: "approval_date",
    header: centeredHeader("Tanggal Approve"),
    cell: ({ row }) => (
      <span className="block text-center whitespace-nowrap">
        {formatDate(row.original.approval_date)}
      </span>
    ),
  },
  {
    accessorKey: "author_name",
    header: centeredHeader("Nama Pengarang"),
    cell: ({ row }) => (
      <span className="block text-center text-muted-foreground">
        {row.original.author_name}
      </span>
    ),
  },
  {
    accessorKey: "study_program",
    header: centeredHeader("Prodi"),
    cell: ({ row }) => (
      <span className="block text-center text-muted-foreground">
        {row.original.study_program}
      </span>
    ),
  },
  {
    accessorKey: "manuscript_title",
    header: centeredHeader("Judul Naskah"),
    cell: ({ row }) => (
      <span className="block text-center font-medium">
        {row.original.manuscript_title}
      </span>
    ),
  },
  {
    accessorKey: "manuscript_type",
    header: centeredHeader("Jenis Naskah"),
    cell: ({ row }) => (
      <span className="block text-center">
        {manuscriptTypeLabels[row.original.manuscript_type]}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: centeredHeader("Status"),
    cell: ({ row }) => {
      const status = row.original.status ?? "approve"
      return (
        <div className="flex justify-center">
          <Badge className={cn("border", statusClassNames[status])}>
            {statusLabels[status]}
          </Badge>
        </div>
      )
    },
  },
  {
    accessorKey: "file_url",
    header: centeredHeader("File"),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <a
          href={row.original.file_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
        >
          Buka
          <ExternalLink className="size-3.5" />
        </a>
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-center">
        <RepositoryActionsMenu entry={row.original} />
      </div>
    ),
  },
]
