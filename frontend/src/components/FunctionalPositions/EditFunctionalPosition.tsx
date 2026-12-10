import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import {
  type FunctionalPositionPublic,
  FunctionalPositionsService,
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
import FunctionalPositionFields from "./FunctionalPositionFields"
import {
  type FunctionalPositionFormData,
  functionalPositionFormSchema,
} from "./form"

interface EditFunctionalPositionProps {
  position: FunctionalPositionPublic
  onSuccess: () => void
}

const EditFunctionalPosition = ({
  position,
  onSuccess,
}: EditFunctionalPositionProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<FunctionalPositionFormData>({
    resolver: zodResolver(functionalPositionFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      librarian_name: position.librarian_name,
      status_jabfung: position.status_jabfung,
      location: position.location,
    },
  })

  const mutation = useMutation({
    mutationFn: (data: FunctionalPositionFormData) =>
      FunctionalPositionsService.updateFunctionalPosition({
        path: { id: position.id },
        body: {
          librarian_name: data.librarian_name,
          status_jabfung: data.status_jabfung,
          location: data.location,
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data jabatan fungsional berhasil diperbarui")
      setIsOpen(false)
      onSuccess()
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["functional-positions"] })
    },
  })

  const onSubmit = (data: FunctionalPositionFormData) => {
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
              <DialogTitle>Edit Data Jabatan Fungsional</DialogTitle>
              <DialogDescription>
                Perbarui data jabatan fungsional pustakawan.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <FunctionalPositionFields form={form} />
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

export default EditFunctionalPosition
