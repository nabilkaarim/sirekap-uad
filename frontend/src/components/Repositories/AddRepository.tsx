import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Check } from "lucide-react"
import { useForm } from "react-hook-form"

import { RepositoriesService } from "@/client"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"
import { useStudyProgramSuggestions } from "@/hooks/useStudyProgramSuggestions"
import { handleError } from "@/utils"
import {
  type RepositoryFormData,
  repositoryFormSchema,
  todayIsoDate,
} from "./form"
import RepositoryFields from "./RepositoryFields"

const AddRepository = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const { studyPrograms } = useStudyProgramSuggestions()

  const form = useForm<RepositoryFormData>({
    resolver: zodResolver(repositoryFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      approval_date: todayIsoDate(),
      manuscript_title: "",
      author_name: "",
      study_program: "",
      manuscript_type: "skripsi",
      status: "approve",
      file_url: "",
    },
  })

  const mutation = useMutation({
    mutationFn: (data: RepositoryFormData) =>
      RepositoriesService.createRepository({
        body: {
          approval_date: data.approval_date,
          manuscript_title: data.manuscript_title,
          author_name: data.author_name,
          study_program: data.study_program,
          manuscript_type: data.manuscript_type,
          status: data.status,
          file_url: data.file_url,
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data repositori berhasil ditambahkan")
      navigate({ to: "/repositories" })
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["repositories"] })
    },
  })

  const onSubmit = (data: RepositoryFormData) => {
    mutation.mutate(data)
  }

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 repository-form-grid">
              <RepositoryFields form={form} studyPrograms={studyPrograms} />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted-foreground">* Wajib diisi</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={mutation.isPending}
                onClick={() => navigate({ to: "/repositories" })}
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

export default AddRepository
