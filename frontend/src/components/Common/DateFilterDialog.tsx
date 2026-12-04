import { CalendarDays } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface DateFilterDialogProps {
  dateFrom: string
  dateTo: string
  onApply: (dateFrom: string, dateTo: string) => void
  description?: string
}

export function DateFilterDialog({
  dateFrom,
  dateTo,
  onApply,
  description = "Pilih rentang tanggal yang ingin ditampilkan.",
}: DateFilterDialogProps) {
  const [open, setOpen] = useState(false)
  const [draftFrom, setDraftFrom] = useState(dateFrom)
  const [draftTo, setDraftTo] = useState(dateTo)
  const isActive = Boolean(dateFrom || dateTo)

  useEffect(() => {
    if (open) {
      setDraftFrom(dateFrom)
      setDraftTo(dateTo)
    }
  }, [open, dateFrom, dateTo])

  const handleApply = () => {
    onApply(draftFrom, draftTo)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            "h-11 gap-2 px-4",
            isActive && "border-primary text-primary",
          )}
        >
          <CalendarDays className="size-4" />
          Filter Waktu
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Filter Waktu</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-sm font-medium"
              htmlFor="filter-date-from"
            >
              Dari Tanggal
            </label>
            <Input
              id="filter-date-from"
              type="date"
              value={draftFrom}
              onChange={(event) => setDraftFrom(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="filter-date-to">
              Sampai Tanggal
            </label>
            <Input
              id="filter-date-to"
              type="date"
              value={draftTo}
              onChange={(event) => setDraftTo(event.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Batal
          </Button>
          <Button type="button" onClick={handleApply}>
            Terapkan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
