import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Check } from "lucide-react"
import { useForm } from "react-hook-form"

import { RoomReservationsService } from "@/client"
import { Button } from "@/components/ui/button"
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
  const navigate = useNavigate()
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
      navigate({ to: "/room-reservations" })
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
    <div className="rounded-lg border bg-card shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="p-5 sm:p-6">
            <RoomReservationFields form={form} />
          </div>

          <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted-foreground">* Wajib diisi</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={mutation.isPending}
                onClick={() => navigate({ to: "/room-reservations" })}
                className="h-[46px] rounded-[10px] border-[#8a919c] bg-white text-slate-900 hover:bg-slate-50 dark:bg-white dark:text-slate-900"
              >
                Batal
              </Button>
              <LoadingButton
                type="submit"
                loading={mutation.isPending}
                className="h-[46px] rounded-[10px] bg-[#00796b] text-white hover:bg-[#00695c]"
              >
                <Check className="mr-2 size-4" />
                Simpan
              </LoadingButton>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default AddRoomReservation
