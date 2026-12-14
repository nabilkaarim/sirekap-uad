import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Check } from "lucide-react"
import { useForm } from "react-hook-form"

import { LibraryOrientationsService } from "@/client"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import {
  type LibraryOrientationFormData,
  libraryOrientationFormSchema,
  todayIsoDate,
} from "./form"
import LibraryOrientationFields from "./LibraryOrientationFields"

const defaultValues: LibraryOrientationFormData = {
  orientation_date: todayIsoDate(),
  orientation_title: "",
  method: "offline",
  speaker_name: "",
  number_of_participants: "",
}

const AddLibraryOrientation = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<LibraryOrientationFormData>({
    resolver: zodResolver(libraryOrientationFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues,
  })

  const mutation = useMutation({
    mutationFn: (data: LibraryOrientationFormData) =>
      LibraryOrientationsService.createLibraryOrientation({
        body: {
          orientation_date: data.orientation_date,
          orientation_title: data.orientation_title,
          method: data.method,
          speaker_name: data.speaker_name,
          number_of_participants: Number(data.number_of_participants),
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data library orientation berhasil ditambahkan")
      navigate({ to: "/library-orientations" })
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["library-orientations"] })
    },
  })

  const onSubmit = (data: LibraryOrientationFormData) => {
    mutation.mutate(data)
  }

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="p-5 sm:p-6">
            <LibraryOrientationFields form={form} />
          </div>

          <div className="flex justify-end gap-2 border-t px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => navigate({ to: "/library-orientations" })}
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
        </form>
      </Form>
    </div>
  )
}

export default AddLibraryOrientation
