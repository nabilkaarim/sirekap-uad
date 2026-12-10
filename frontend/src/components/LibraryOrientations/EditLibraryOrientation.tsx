import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import {
  type LibraryOrientationPublic,
  LibraryOrientationsService,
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
  type LibraryOrientationFormData,
  libraryOrientationFormSchema,
} from "./form"
import LibraryOrientationFields from "./LibraryOrientationFields"

interface EditLibraryOrientationProps {
  orientation: LibraryOrientationPublic
  onSuccess: () => void
}

const EditLibraryOrientation = ({
  orientation,
  onSuccess,
}: EditLibraryOrientationProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<LibraryOrientationFormData>({
    resolver: zodResolver(libraryOrientationFormSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      orientation_date: orientation.orientation_date,
      orientation_title: orientation.orientation_title,
      method: orientation.method,
      speaker_name: orientation.speaker_name,
      number_of_participants: String(orientation.number_of_participants),
    },
  })

  const mutation = useMutation({
    mutationFn: (data: LibraryOrientationFormData) =>
      LibraryOrientationsService.updateLibraryOrientation({
        path: { id: orientation.id },
        body: {
          orientation_date: data.orientation_date,
          orientation_title: data.orientation_title,
          method: data.method,
          speaker_name: data.speaker_name,
          number_of_participants: Number(data.number_of_participants),
        },
      }),
    onSuccess: () => {
      showSuccessToast("Data orientasi perpustakaan berhasil diperbarui")
      setIsOpen(false)
      onSuccess()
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
              <DialogTitle>Edit Data Orientasi Perpustakaan</DialogTitle>
              <DialogDescription>
                Perbarui detail kegiatan orientasi perpustakaan.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <LibraryOrientationFields form={form} />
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

export default EditLibraryOrientation
