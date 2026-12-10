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
  type FunctionalPositionFormData,
  jabfungStatusOptions,
  locationOptions,
} from "./form"

interface FunctionalPositionFieldsProps {
  form: UseFormReturn<FunctionalPositionFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const FunctionalPositionFields = ({ form }: FunctionalPositionFieldsProps) => {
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
        name="status_jabfung"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Status Jabfung <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="status-jabfung-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih status jabfung" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {jabfungStatusOptions.map((option) => (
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
        name="location"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Lokasi Perpustakaan <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="location-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih lokasi perpustakaan" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {locationOptions.map((option) => (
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

export default FunctionalPositionFields
