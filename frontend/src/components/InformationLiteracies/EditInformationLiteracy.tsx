import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import {
  InformationLiteraciesService,
  type InformationLiteracyPublic,
} from "@/client"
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
import { handleError } from "@/utils"
import {
  type InformationLiteracyFormData,
  informationLiteracyFormSchema,
} from "./form"
import InformationLiteracyFields from "./InformationLiteracyFields"

interface EditInformationLiteracyProps {
  literacy: InformationLiteracyPublic
  onSuccess: () => void
}

const EditInformationLiteracy = ({
  literacy,
  onSuccess,
}: EditInformationLiteracyProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<InformationLiteracyFormData>({
    resolver: zodResolver(informationLiteracyFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      implementation_date: literacy.implementation_date,
      training_type: literacy.training_type,
      method: literacy.method,
      material_type: literacy.material_type,
      speaker_name: literacy.speaker_name,
      number_of_participants: String(literacy.number_of_participants),
      training_title: literacy.training_title,
    },
  })

  const mutation = useMutation({
    mutationFn: (data: InformationLiteracyFormData) =>
      InformationLiteraciesService.updateInformationLiteracy({
        path: { id: literacy.id },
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
      showSuccessToast("Data literasi informasi berhasil diperbarui")
      setIsOpen(false)
      onSuccess()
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
              <DialogTitle>Edit Data Literasi Informasi</DialogTitle>
              <DialogDescription>
                Perbarui detail kegiatan literasi informasi.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <InformationLiteracyFields form={form} />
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

export default EditInformationLiteracy
