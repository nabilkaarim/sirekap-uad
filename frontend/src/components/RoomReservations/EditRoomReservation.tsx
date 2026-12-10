import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { type RoomReservationPublic, RoomReservationsService } from "@/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Form } from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import {
  type RoomReservationFormData,
  roomReservationFormSchema,
  toTimeInputValue,
} from "./form"
import RoomReservationFields from "./RoomReservationFields"

interface EditRoomReservationProps {
  reservation: RoomReservationPublic
  onSuccess: () => void
}

const EditRoomReservation = ({
  reservation,
  onSuccess,
}: EditRoomReservationProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<RoomReservationFormData>({
    resolver: zodResolver(roomReservationFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      room_name: reservation.room_name,
      reserver_name: reservation.reserver_name,
      organization: reservation.organization,
      reservation_date: reservation.reservation_date,
      start_time: toTimeInputValue(reservation.start_time),
      end_time: toTimeInputValue(reservation.end_time),
    },
  })

  const mutation = useMutation({
    mutationFn: (data: RoomReservationFormData) =>
      RoomReservationsService.updateRoomReservation({
        path: { id: reservation.id },
        body: {
          room_name: data.room_name,
          reserver_name: data.reserver_name,
          organization: data.organization,
          reservation_date: data.reservation_date,
          start_time: data.start_time,
          end_time: data.end_time,
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data reservasi ruang berhasil diperbarui")
      setIsOpen(false)
      onSuccess()
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["room-reservations"] })
    },
  })

  const onSubmit = (data: RoomReservationFormData) => {
    mutation.mutate(data)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuItem
        onSelect={(e) => e.preventDefault()}
        onClick={() => setIsOpen(true)}
      >
        <Pencil />
        Edit
      </DropdownMenuItem>
      <DialogContent
        closeLabel="Tutup"
        className="sm:max-w-[min(720px,calc(100%-2rem))] max-h-[90vh] overflow-y-auto px-8"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Edit Data Peminjaman Ruangan</DialogTitle>
              <DialogDescription>
                Perbarui detail pemesanan ruang perpustakaan.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <RoomReservationFields form={form} />
            </div>

            <DialogFooter className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">* Wajib diisi</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <DialogClose asChild>
                  <Button
                    variant="outline"
                    disabled={mutation.isPending}
                    className="h-[46px] rounded-[10px] border-[#8a919c] bg-white text-slate-900 hover:bg-slate-50 dark:bg-white dark:text-slate-900"
                  >
                    Batal
                  </Button>
                </DialogClose>
                <LoadingButton
                  type="submit"
                  loading={mutation.isPending}
                  className="h-[46px] rounded-[10px] bg-[#00796b] text-white hover:bg-[#00695c]"
                >
                  Simpan
                </LoadingButton>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default EditRoomReservation
