import type { ColumnDef } from "@tanstack/react-table"

import type { SimilarityCheckPublic } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { cn } from "@/lib/utils"
import { SimilarityCheckActionsMenu } from "./SimilarityCheckActionsMenu"

const toolLabels: Record<SimilarityCheckPublic["tool"], string> = {
  turnitin: "Turnitin",
  compilatio: "Compilatio",
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00`))
}

function percentClassName(percent: number) {
  if (percent >= 30) return "text-red-600 font-semibold"
  if (percent >= 20) return "text-amber-600 font-semibold"
  return "text-green-600 font-semibold"
}

function centeredHeader(label: string) {
  return () => <span className="block text-center">{label}</span>
}

export const columns: ColumnDef<DataTableFeatures, SimilarityCheckPublic>[] = [
  {
    accessorKey: "check_date",
    header: centeredHeader("Tanggal"),
    cell: ({ row }) => (
      <span className="block text-center whitespace-nowrap">
        {formatDate(row.original.check_date)}
      </span>
    ),
  },
  {
    accessorKey: "title",
    header: centeredHeader("Judul"),
    cell: ({ row }) => (
      <span className="block text-center">{row.original.title}</span>
    ),
  },
  {
    accessorKey: "requester_name",
    header: centeredHeader("Nama Pemohon"),
    cell: ({ row }) => (
      <span className="block text-center font-medium">
        {row.original.requester_name}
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
    accessorKey: "tool",
    header: centeredHeader("Tools"),
    cell: ({ row }) => (
      <span className="block text-center">{toolLabels[row.original.tool]}</span>
    ),
  },
  {
    accessorKey: "similarity_percent",
    header: centeredHeader("Hasil Cek"),
    cell: ({ row }) => (
      <span
        className={cn(
          "block text-center whitespace-nowrap",
          percentClassName(row.original.similarity_percent),
        )}
      >
        {row.original.similarity_percent}%
      </span>
    ),
  },
  {
    accessorKey: "checker_name",
    header: centeredHeader("Pengecek"),
    cell: ({ row }) => (
      <span className="block text-center text-muted-foreground">
        {row.original.checker_name || "-"}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-center">
        <SimilarityCheckActionsMenu check={row.original} />
      </div>
    ),
  },
]
