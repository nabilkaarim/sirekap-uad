import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { type SimilarityCheckPublic, SimilarityChecksService } from "@/client"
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
import { useStudyProgramSuggestions } from "@/hooks/useStudyProgramSuggestions"
import { handleError } from "@/utils"
import { type SimilarityCheckFormData, similarityCheckFormSchema } from "./form"
import SimilarityCheckFields from "./SimilarityCheckFields"

interface EditSimilarityCheckProps {
  check: SimilarityCheckPublic
  onSuccess: () => void
}

const EditSimilarityCheck = ({
  check,
  onSuccess,
}: EditSimilarityCheckProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const { studyPrograms } = useStudyProgramSuggestions()

  const form = useForm<SimilarityCheckFormData>({
    resolver: zodResolver(similarityCheckFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      check_date: check.check_date,
      title: check.title,
      requester_name: check.requester_name,
      study_program: check.study_program,
      tool: check.tool,
      similarity_percent: String(check.similarity_percent),
    },
  })

  const mutation = useMutation({
    mutationFn: (data: SimilarityCheckFormData) =>
      SimilarityChecksService.updateSimilarityCheck({
        path: { id: check.id },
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
      showSuccessToast("Data cek similarity berhasil diperbarui")
      setIsOpen(false)
      onSuccess()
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
              <DialogTitle>Edit Data Cek Similarity</DialogTitle>
              <DialogDescription>
                Perbarui detail pengecekan similarity.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <SimilarityCheckFields
                form={form}
                studyPrograms={studyPrograms}
              />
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

export default EditSimilarityCheck
