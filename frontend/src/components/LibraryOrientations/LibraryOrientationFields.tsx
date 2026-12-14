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
  type LibraryOrientationFormData,
  orientationMethodOptions,
} from "./form"

interface LibraryOrientationFieldsProps {
  form: UseFormReturn<LibraryOrientationFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const LibraryOrientationFields = ({ form }: LibraryOrientationFieldsProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
      <FormField
        control={form.control}
        name="orientation_title"
        render={({ field }) => (
          <FormItem className="sm:col-span-4">
            <FormLabel>
              Judul Orientasi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="orientation-title-input"
                placeholder="Judul kegiatan orientasi"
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
        name="speaker_name"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Pembicara <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="speaker-name-input"
                placeholder="Nama pembicara"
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
        name="orientation_date"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Tanggal <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="orientation-date-input"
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
        name="method"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Metode <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="orientation-method-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih metode" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {orientationMethodOptions.map((option) => (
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
        name="number_of_participants"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Jumlah Peserta <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="number-of-participants-input"
                placeholder="Contoh: 25"
                type="number"
                min={1}
                className={fieldControlClassName}
                {...field}
                onChange={(event) => field.onChange(event.target.value)}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default LibraryOrientationFields
