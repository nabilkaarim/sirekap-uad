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
import { type RoomReservationFormData, roomNameOptions } from "./form"

interface RoomReservationFieldsProps {
  form: UseFormReturn<RoomReservationFormData>
}

const fieldControlClassName =
  "h-[46px] w-full rounded-[10px] border-[#8a919c] data-[size=default]:h-[46px]"

const RoomReservationFields = ({ form }: RoomReservationFieldsProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
      <FormField
        control={form.control}
        name="reserver_name"
        render={({ field }) => (
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Nama Pemesan <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="reserver-name-input"
                placeholder="Nama pemesan"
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
        name="organization"
        render={({ field }) => (
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Organisasi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="organization-input"
                placeholder="Organisasi pemesan"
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
        name="room_name"
        render={({ field }) => (
          <FormItem className="sm:col-span-6">
            <FormLabel>
              Ruang <span className="text-destructive">*</span>
            </FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  data-testid="room-name-select"
                  className={fieldControlClassName}
                >
                  <SelectValue placeholder="Pilih ruang" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {roomNameOptions.map((option) => (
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
        name="reservation_date"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Tanggal Reservasi <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="reservation-date-input"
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
        name="start_time"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Jam Mulai <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="start-time-input"
                type="time"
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
        name="end_time"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>
              Jam Selesai <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                data-testid="end-time-input"
                type="time"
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

export default RoomReservationFields
