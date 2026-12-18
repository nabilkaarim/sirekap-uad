import type { UseFormReturn } from "react-hook-form"

import { StudyProgramCombobox } from "@/components/Common/StudyProgramCombobox"
import { studyProgramOptions } from "@/components/Common/studyPrograms"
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
  manuscriptTypeOptions,
  type RepositoryFormData,
  statusOptions,
} from "./form"

interface RepositoryFieldsProps {
  form: UseFormReturn<RepositoryFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const RepositoryFields = ({ form }: RepositoryFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="author_name"
        render={({ field }) => (
          <FormItem className="sm:col-span-2 repository-form-span-12">
            <FormLabel>
              Nama Pengarang <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="author-name-input"
                placeholder="Nama pengarang"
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
        name="study_program"
        render={({ field }) => (
          <FormItem className="sm:col-span-2 repository-form-span-12">
            <FormLabel>
              Program Studi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <StudyProgramCombobox
                data-testid="repository-study-program-input"
                value={field.value ?? ""}
                options={studyProgramOptions}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                className="h-[46px] w-full rounded-[10px] border-[#8a919c]"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="manuscript_title"
        render={({ field }) => (
          <FormItem className="sm:col-span-2 repository-form-span-12">
            <FormLabel>
              Judul Naskah <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="manuscript-title-input"
                placeholder="Judul naskah"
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
        name="manuscript_type"
        render={({ field }) => (
          <FormItem className="repository-form-span-2">
            <FormLabel>
              Jenis Naskah <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="manuscript-type-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih jenis naskah" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {manuscriptTypeOptions.map((option) => (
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

      <FormField
        control={form.control}
        name="file_url"
        render={({ field }) => (
          <FormItem className="repository-form-span-5">
            <FormLabel>
              URL File <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="file-url-input"
                placeholder="https://contoh.ac.id/naskah.pdf"
                type="url"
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
        name="approval_date"
        render={({ field }) => (
          <FormItem className="repository-form-span-3">
            <FormLabel>
              Tanggal Approve <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="approval-date-input"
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
        name="status"
        render={({ field }) => (
          <FormItem className="repository-form-span-2">
            <FormLabel>
              Status <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="repository-status-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {statusOptions.map((option) => (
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

export default RepositoryFields
