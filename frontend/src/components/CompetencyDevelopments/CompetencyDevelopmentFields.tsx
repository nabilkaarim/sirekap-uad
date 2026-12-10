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
  type CompetencyDevelopmentFormData,
  competencyTypeOptions,
} from "./form"

interface CompetencyDevelopmentFieldsProps {
  form: UseFormReturn<CompetencyDevelopmentFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const CompetencyDevelopmentFields = ({
  form,
}: CompetencyDevelopmentFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="activity_date"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Tanggal Kegiatan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="activity-date-input"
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
        name="activity_title"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Judul Kegiatan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="activity-title-input"
                placeholder="Judul kegiatan pengembangan kompetensi"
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
        name="competency_type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Jenis Pengembangan <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="competency-type-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih jenis pengembangan" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {competencyTypeOptions.map((option) => (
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
        name="organizer"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Penyelenggara Kegiatan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="organizer-input"
                placeholder="Penyelenggara kegiatan"
                type="text"
                className={fieldControlClassName}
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

export default CompetencyDevelopmentFields
