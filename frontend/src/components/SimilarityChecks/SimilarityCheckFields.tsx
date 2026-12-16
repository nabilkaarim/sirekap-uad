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
  type SimilarityCheckFormData,
  studyProgramOptions,
  toolOptions,
} from "./form"

interface SimilarityCheckFieldsProps {
  form: UseFormReturn<SimilarityCheckFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const SimilarityCheckFields = ({ form }: SimilarityCheckFieldsProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Judul <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="title-input"
                placeholder="Judul dokumen yang dicek"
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
        name="requester_name"
        render={({ field }) => (
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Nama Pemohon <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="requester-name-input"
                placeholder="Nama mahasiswa"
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
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Prodi <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value ?? ""} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="study-program-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih prodi" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {studyProgramOptions.map((program) => (
                  <SelectItem key={program} value={program}>
                    {program}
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
        name="check_date"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Tanggal Pengecekan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="check-date-input"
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
        name="tool"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Tools <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="tool-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih tools" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {toolOptions.map((option) => (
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
        name="similarity_percent"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Hasil Cek (%) <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="similarity-percent-input"
                placeholder="0 - 100"
                type="number"
                min={0}
                max={100}
                step={0.01}
                className={fieldControlClassName}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default SimilarityCheckFields
