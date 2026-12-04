import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { SimilarityChecksService } from "@/client"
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
  type SimilarityCheckFormData,
  similarityCheckFormSchema,
  todayIsoDate,
} from "./form"
import SimilarityCheckFields from "./SimilarityCheckFields"

const AddSimilarityCheck = () => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const { studyPrograms } = useStudyProgramSuggestions()

  const form = useForm<SimilarityCheckFormData>({
    resolver: zodResolver(similarityCheckFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      check_date: todayIsoDate(),
      requester_name: "",
      study_program: "",
      tool: "turnitin",
      similarity_percent: "",
    },
  })

  const mutation = useMutation({
    mutationFn: (data: SimilarityCheckFormData) =>
      SimilarityChecksService.createSimilarityCheck({
        body: {
          check_date: data.check_date,
          requester_name: data.requester_name,
          study_program: data.study_program,
          tool: data.tool,
          similarity_percent: Number(data.similarity_percent),
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data cek similarity berhasil ditambahkan")
      form.reset({
        check_date: todayIsoDate(),
        requester_name: "",
        study_program: "",
        tool: "turnitin",
        similarity_percent: "",
      })
      setIsOpen(false)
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
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="my-4">
          <Plus className="mr-2" />
          Tambah Data
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Data Cek Similarity</DialogTitle>
          <DialogDescription>
            Isi detail pengecekan similarity mahasiswa.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <SimilarityCheckFields
                form={form}
                studyPrograms={studyPrograms}
              />
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={mutation.isPending}>
                  Batal
                </Button>
              </DialogClose>
              <LoadingButton type="submit" loading={mutation.isPending}>
                Simpan
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default AddSimilarityCheck
