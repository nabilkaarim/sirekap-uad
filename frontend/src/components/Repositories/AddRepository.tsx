import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { RepositoriesService } from "@/client"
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
import { useStudyProgramSuggestions } from "@/hooks/useStudyProgramSuggestions"
import { handleError } from "@/utils"
import {
  type RepositoryFormData,
  repositoryFormSchema,
  todayIsoDate,
} from "./form"
import RepositoryFields from "./RepositoryFields"

const AddRepository = () => {
  const [isOpen, setIsOpen] = useState(false)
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
      form.reset({
        approval_date: todayIsoDate(),
        manuscript_title: "",
        author_name: "",
        study_program: "",
        manuscript_type: "skripsi",
        status: "approve",
        file_url: "",
      })
      setIsOpen(false)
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
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="my-4">
          <Plus className="mr-2" />
          Tambah Data
        </Button>
      </DialogTrigger>
      <DialogContent
        closeLabel="Tutup"
        className="sm:max-w-[min(1040px,calc(100%-2rem))] max-h-[90vh] overflow-y-auto px-8"
      >
        <DialogHeader>
          <DialogTitle>Tambah Data Repositori</DialogTitle>
          <DialogDescription>
            Isi detail naskah yang telah disetujui.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2 repository-form-grid">
              <RepositoryFields form={form} studyPrograms={studyPrograms} />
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

export default AddRepository
