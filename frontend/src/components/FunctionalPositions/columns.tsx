import type { ColumnDef } from "@tanstack/react-table"

import type {
  FunctionalPositionPublic,
  JabfungStatus,
  LibraryLocation,
} from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { FunctionalPositionActionsMenu } from "./FunctionalPositionActionsMenu"

const statusClassNames: Record<JabfungStatus, string> = {
  staff:
    "border-transparent bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  kepala_unit:
    "border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
}

const statusLabels: Record<JabfungStatus, string> = {
  staff: "Staff",
  kepala_unit: "Kepala Unit",
}

const locationLabels: Record<LibraryLocation, string> = {
  kampus_1: "Kampus 1",
  kampus_2: "Kampus 2",
  kampus_3: "Kampus 3",
  kedokteran: "Kedokteran",
  kampus_4_timur: "Kampus 4 Timur",
  kampus_4_barat: "Kampus 4 Barat",
}

export const columns: ColumnDef<DataTableFeatures, FunctionalPositionPublic>[] =
  [
    {
      accessorKey: "librarian_name",
      header: "Nama Pustakawan",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.librarian_name}</span>
      ),
    },
    {
      accessorKey: "location",
      header: "Lokasi",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {locationLabels[row.original.location]}
        </span>
      ),
    },
    {
      accessorKey: "status_jabfung",
      header: "Status Jabfung",
      cell: ({ row }) => (
        <Badge
          className={cn(
            "border",
            statusClassNames[row.original.status_jabfung],
          )}
        >
          {statusLabels[row.original.status_jabfung]}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <FunctionalPositionActionsMenu position={row.original} />
        </div>
      ),
    },
  ]
