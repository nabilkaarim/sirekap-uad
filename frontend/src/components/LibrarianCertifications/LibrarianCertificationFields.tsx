import type { UseFormReturn } from "react-hook-form"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  certificationStatusOptions,
  type LibrarianCertificationFormData,
} from "./form"

interface LibrarianCertificationFieldsProps {
  form: UseFormReturn<LibrarianCertificationFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const LibrarianCertificationFields = ({
  form,
}: LibrarianCertificationFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="librarian_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Nama Pustakawan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="librarian-name-input"
                placeholder="Nama pustakawan"
                type="text"
                className={fieldControlClassName}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="certification_date"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Waktu Sertifikasi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="certification-date-input"
                type="date"
                className={fieldControlClassName}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="cluster"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Klaster <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="cluster-input"
                placeholder="Klaster sertifikasi"
                type="text"
                className={fieldControlClassName}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="status"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Status <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="status-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih status sertifikasi" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {certificationStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  )
}

export default LibrarianCertificationFields
