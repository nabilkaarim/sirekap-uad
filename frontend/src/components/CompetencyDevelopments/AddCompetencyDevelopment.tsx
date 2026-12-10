import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { CompetencyDevelopmentsService } from "@/client"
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
import CompetencyDevelopmentFields from "./CompetencyDevelopmentFields"
import {
  type CompetencyDevelopmentFormData,
  competencyDevelopmentFormSchema,
  todayIsoDate,
} from "./form"

const defaultValues: CompetencyDevelopmentFormData = {
  activity_date: todayIsoDate(),
  activity_title: "",
  librarian_name: "",
  competency_type: "workshop",
  organizer: "",
}

const AddCompetencyDevelopment = () => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<CompetencyDevelopmentFormData>({
    resolver: zodResolver(competencyDevelopmentFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues,
  })

  const mutation = useMutation({
    mutationFn: (data: CompetencyDevelopmentFormData) =>
      CompetencyDevelopmentsService.createCompetencyDevelopment({
        body: {
          activity_date: data.activity_date,
          activity_title: data.activity_title,
          librarian_name: data.librarian_name,
          competency_type: data.competency_type,
          organizer: data.organizer,
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data pengembangan kompetensi berhasil ditambahkan")
      form.reset(defaultValues)
      setIsOpen(false)
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["competency-developments"] })
    },
  })

  const onSubmit = (data: CompetencyDevelopmentFormData) => {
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
          <DialogTitle>Tambah Data Pengembangan Kompetensi</DialogTitle>
          <DialogDescription>
            Isi detail aktivitas pengembangan kompetensi pustakawan.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <CompetencyDevelopmentFields form={form} />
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

export default AddCompetencyDevelopment
