import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { RepositoryPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteRepository from "./DeleteRepository"
import EditRepository from "./EditRepository"

interface RepositoryActionsMenuProps {
  entry: RepositoryPublic
}

export const RepositoryActionsMenu = ({
  entry,
}: RepositoryActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditRepository entry={entry} onSuccess={() => setOpen(false)} />
        <DeleteRepository id={entry.id} onSuccess={() => setOpen(false)} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
