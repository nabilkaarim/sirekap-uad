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
import { type SimilarityCheckFormData, toolOptions } from "./form"

interface SimilarityCheckFieldsProps {
  form: UseFormReturn<SimilarityCheckFormData>
  studyPrograms?: string[]
}

const SimilarityCheckFields = ({
  form,
  studyPrograms = [],
}: SimilarityCheckFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="check_date"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Tanggal Pengecekan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input data-testid="check-date-input" type="date" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="requester_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Nama Pemohon <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="requester-name-input"
                placeholder="Nama mahasiswa"
                type="text"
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
          <FormItem>
            <FormLabel>
              Prodi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="study-program-input"
                placeholder="Nama program studi"
                type="text"
                list="study-program-options"
                {...field}
              />
            </FormControl>
            <datalist id="study-program-options">
              {studyPrograms.map((program) => (
                <option key={program} value={program} />
              ))}
            </datalist>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="tool"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Tools <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger data-testid="tool-select">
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
          <FormItem>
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
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  )
}

export default SimilarityCheckFields
