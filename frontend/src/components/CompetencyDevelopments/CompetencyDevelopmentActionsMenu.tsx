import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { CompetencyDevelopmentPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteCompetencyDevelopment from "./DeleteCompetencyDevelopment"
import EditCompetencyDevelopment from "./EditCompetencyDevelopment"

interface CompetencyDevelopmentActionsMenuProps {
  development: CompetencyDevelopmentPublic
}

export const CompetencyDevelopmentActionsMenu = ({
  development,
}: CompetencyDevelopmentActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditCompetencyDevelopment
          development={development}
          onSuccess={() => setOpen(false)}
        />
        <DeleteCompetencyDevelopment
          id={development.id}
          onSuccess={() => setOpen(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
