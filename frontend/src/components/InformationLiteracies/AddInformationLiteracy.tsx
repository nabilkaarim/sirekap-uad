import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Check } from "lucide-react"
import { useForm } from "react-hook-form"

import { InformationLiteraciesService } from "@/client"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import {
  type InformationLiteracyFormData,
  informationLiteracyFormSchema,
  todayIsoDate,
} from "./form"
import InformationLiteracyFields from "./InformationLiteracyFields"

const defaultValues: InformationLiteracyFormData = {
  implementation_date: todayIsoDate(),
  training_type: "reguler",
  method: "offline",
  material_type: "",
  speaker_name: "",
  number_of_participants: "1",
  training_title: "",
}

const AddInformationLiteracy = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<InformationLiteracyFormData>({
    resolver: zodResolver(informationLiteracyFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues,
  })

  const mutation = useMutation({
    mutationFn: (data: InformationLiteracyFormData) =>
      InformationLiteraciesService.createInformationLiteracy({
        body: {
          implementation_date: data.implementation_date,
          training_type: data.training_type,
          method: data.method,
          material_type: data.material_type,
          speaker_name: data.speaker_name,
          number_of_participants: Number(data.number_of_participants),
          training_title: data.training_title,
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data literasi informasi berhasil ditambahkan")
      navigate({ to: "/information-literacies" })
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["information-literacies"] })
    },
  })

  const onSubmit = (data: InformationLiteracyFormData) => {
    mutation.mutate(data)
  }

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="p-5 sm:p-6">
            <InformationLiteracyFields form={form} />
          </div>

          <div className="flex justify-end gap-2 border-t px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => navigate({ to: "/information-literacies" })}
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

export default AddInformationLiteracy
