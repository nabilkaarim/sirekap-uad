import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { InformationLiteracyPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteInformationLiteracy from "./DeleteInformationLiteracy"
import EditInformationLiteracy from "./EditInformationLiteracy"

interface InformationLiteracyActionsMenuProps {
  literacy: InformationLiteracyPublic
}

export const InformationLiteracyActionsMenu = ({
  literacy,
}: InformationLiteracyActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditInformationLiteracy
          literacy={literacy}
          onSuccess={() => setOpen(false)}
        />
        <DeleteInformationLiteracy
          id={literacy.id}
          onSuccess={() => setOpen(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
