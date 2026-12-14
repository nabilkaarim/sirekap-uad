import type { ColumnDef } from "@tanstack/react-table"

import type {
  CertificationStatus,
  LibrarianCertificationPublic,
} from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { LibrarianCertificationActionsMenu } from "./LibrarianCertificationActionsMenu"

const statusClassNames: Record<CertificationStatus, string> = {
  lulus:
    "border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  belum_lulus:
    "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
}

const statusLabels: Record<CertificationStatus, string> = {
  lulus: "Lulus",
  belum_lulus: "Belum Lulus",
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
  LibrarianCertificationPublic
>[] = [
  {
    accessorKey: "librarian_name",
    header: "Nama Pustakawan",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.librarian_name}</span>
    ),
  },
  {
    accessorKey: "certification_date",
    header: "Waktu Sertifikasi",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.certification_date)}
      </span>
    ),
  },
  {
    accessorKey: "cluster",
    header: "Klaster",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.cluster}</span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge className={cn("border", statusClassNames[row.original.status])}>
        {statusLabels[row.original.status]}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <LibrarianCertificationActionsMenu certification={row.original} />
      </div>
    ),
  },
]
