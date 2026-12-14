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
  type InformationLiteracyFormData,
  methodOptions,
  trainingTypeOptions,
} from "./form"

interface InformationLiteracyFieldsProps {
  form: UseFormReturn<InformationLiteracyFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const InformationLiteracyFields = ({
  form,
}: InformationLiteracyFieldsProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
      <FormField
        control={form.control}
        name="training_title"
        render={({ field }) => (
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Judul Pelatihan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="training-title-input"
                placeholder="Judul pelatihan literasi informasi"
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
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Pemateri <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="speaker-name-input"
                placeholder="Nama pemateri"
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
        name="implementation_date"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Tanggal Pelaksanaan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="implementation-date-input"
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
        name="training_type"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Jenis Pelatihan <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="training-type-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih jenis pelatihan" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {trainingTypeOptions.map((option) => (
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
        name="method"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Metode <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="method-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih metode" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {methodOptions.map((option) => (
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
        name="material_type"
        render={({ field }) => (
          <FormItem className="sm:col-span-3">
            <FormLabel>
              Jenis Materi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="material-type-input"
                placeholder="Jenis materi pelatihan"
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
        name="number_of_participants"
        render={({ field }) => (
          <FormItem className="sm:col-span-3">
            <FormLabel>
              Jumlah Peserta <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="number-of-participants-input"
                placeholder="Jumlah peserta"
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

export default InformationLiteracyFields
