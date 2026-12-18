import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Check } from "lucide-react"
import { type DefaultValues, useForm } from "react-hook-form"

import { SimilarityChecksService } from "@/client"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import {
  type SimilarityCheckFormData,
  similarityCheckFormSchema,
  todayIsoDate,
} from "./form"
import SimilarityCheckFields from "./SimilarityCheckFields"

const defaultValues: DefaultValues<SimilarityCheckFormData> = {
  check_date: todayIsoDate(),
  title: "",
  requester_name: "",
  tool: "turnitin",
  similarity_percent: "",
}

const AddSimilarityCheck = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<SimilarityCheckFormData>({
    resolver: zodResolver(similarityCheckFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues,
  })

  const mutation = useMutation({
    mutationFn: (data: SimilarityCheckFormData) =>
      SimilarityChecksService.createSimilarityCheck({
        body: {
          check_date: data.check_date,
          title: data.title,
          requester_name: data.requester_name,
          study_program: data.study_program,
          tool: data.tool,
          similarity_percent: Number(data.similarity_percent),
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data cek similarity berhasil ditambahkan")
      navigate({ to: "/similarity-checks" })
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["similarity-checks"] })
    },
  })

  const onSubmit = (data: SimilarityCheckFormData) => {
    mutation.mutate(data)
  }

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="p-5 sm:p-6">
            <SimilarityCheckFields form={form} />
          </div>

          <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted-foreground">* Wajib diisi</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={mutation.isPending}
                onClick={() => navigate({ to: "/similarity-checks" })}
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

export default AddSimilarityCheck
