import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { RoomReservationsService } from "@/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import {
  type RoomReservationFormData,
  roomReservationFormSchema,
  todayIsoDate,
} from "./form"
import RoomReservationFields from "./RoomReservationFields"

const defaultValues: RoomReservationFormData = {
  room_name: "Ruang Literasi",
  reserver_name: "",
  organization: "",
  reservation_date: todayIsoDate(),
  start_time: "08:00",
  end_time: "09:00",
}

const AddRoomReservation = () => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<RoomReservationFormData>({
    resolver: zodResolver(roomReservationFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues,
  })

  const mutation = useMutation({
    mutationFn: (data: RoomReservationFormData) =>
      RoomReservationsService.createRoomReservation({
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
      showSuccessToast("Data reservasi ruang berhasil ditambahkan")
      form.reset(defaultValues)
      setIsOpen(false)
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
      <DialogTrigger asChild>
        <Button className="my-4">
          <Plus className="mr-2" />
          Tambah Data
        </Button>
      </DialogTrigger>
      <DialogContent
        closeLabel="Tutup"
        className="sm:max-w-[min(720px,calc(100%-2rem))] max-h-[90vh] overflow-y-auto px-8"
      >
        <DialogHeader>
          <DialogTitle>Tambah Data Peminjaman Ruangan</DialogTitle>
          <DialogDescription>
            Isi detail pemesanan ruang perpustakaan.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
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

export default AddRoomReservation
