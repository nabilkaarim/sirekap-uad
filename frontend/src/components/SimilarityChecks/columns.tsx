import type { ColumnDef } from "@tanstack/react-table"

import type { SimilarityCheckPublic } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { cn } from "@/lib/utils"
import { SimilarityCheckActionsMenu } from "./SimilarityCheckActionsMenu"

const toolLabels: Record<SimilarityCheckPublic["tool"], string> = {
  turnitin: "Turnitin",
  compilatio: "Compilatio",
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function percentClassName(percent: number) {
  if (percent >= 30) return "text-red-600 font-semibold"
  if (percent >= 20) return "text-amber-600 font-semibold"
  return "text-green-600 font-semibold"
}

export const columns: ColumnDef<DataTableFeatures, SimilarityCheckPublic>[] = [
  {
    accessorKey: "check_date",
    header: "Tanggal",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDate(row.original.check_date)}
      </span>
    ),
  },
  {
    accessorKey: "title",
    header: "Judul",
    cell: ({ row }) => <span>{row.original.title}</span>,
  },
  {
    accessorKey: "requester_name",
    header: "Nama Pemohon",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.requester_name}</span>
    ),
  },
  {
    accessorKey: "study_program",
    header: "Prodi",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.study_program}
      </span>
    ),
  },
  {
    accessorKey: "tool",
    header: "Tools",
    cell: ({ row }) => <span>{toolLabels[row.original.tool]}</span>,
  },
  {
    accessorKey: "similarity_percent",
    header: "Hasil Cek",
    cell: ({ row }) => (
      <span
        className={cn(
          "whitespace-nowrap",
          percentClassName(row.original.similarity_percent),
        )}
      >
        {row.original.similarity_percent}%
      </span>
    ),
  },
  {
    accessorKey: "checker_name",
    header: "Pengecek",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.checker_name || "-"}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <SimilarityCheckActionsMenu check={row.original} />
      </div>
    ),
  },
]
