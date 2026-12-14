import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { LibrarianCertificationPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteLibrarianCertification from "./DeleteLibrarianCertification"
import EditLibrarianCertification from "./EditLibrarianCertification"

interface LibrarianCertificationActionsMenuProps {
  certification: LibrarianCertificationPublic
}

export const LibrarianCertificationActionsMenu = ({
  certification,
}: LibrarianCertificationActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditLibrarianCertification
          certification={certification}
          onSuccess={() => setOpen(false)}
        />
        <DeleteLibrarianCertification
          id={certification.id}
          onSuccess={() => setOpen(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
