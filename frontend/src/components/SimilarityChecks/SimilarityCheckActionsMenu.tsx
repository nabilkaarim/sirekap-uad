import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { SimilarityCheckPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteSimilarityCheck from "./DeleteSimilarityCheck"
import EditSimilarityCheck from "./EditSimilarityCheck"

interface SimilarityCheckActionsMenuProps {
  check: SimilarityCheckPublic
}

export const SimilarityCheckActionsMenu = ({
  check,
}: SimilarityCheckActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditSimilarityCheck check={check} onSuccess={() => setOpen(false)} />
        <DeleteSimilarityCheck id={check.id} onSuccess={() => setOpen(false)} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
