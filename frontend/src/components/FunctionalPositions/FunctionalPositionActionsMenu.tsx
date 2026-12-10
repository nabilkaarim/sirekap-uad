import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { FunctionalPositionPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteFunctionalPosition from "./DeleteFunctionalPosition"
import EditFunctionalPosition from "./EditFunctionalPosition"

interface FunctionalPositionActionsMenuProps {
  position: FunctionalPositionPublic
}

export const FunctionalPositionActionsMenu = ({
  position,
}: FunctionalPositionActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditFunctionalPosition
          position={position}
          onSuccess={() => setOpen(false)}
        />
        <DeleteFunctionalPosition
          id={position.id}
          onSuccess={() => setOpen(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
