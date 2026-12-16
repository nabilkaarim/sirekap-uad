import { Check, ChevronDown } from "lucide-react"
import {
  type ComponentProps,
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"

import { cn } from "@/lib/utils"

interface StudyProgramComboboxProps
  extends Omit<
    ComponentProps<"input">,
    "value" | "onChange" | "onClick" | "onFocus" | "onKeyDown" | "type"
  > {
  value: string
  options: readonly string[]
  onValueChange: (value: string) => void
  searchPlaceholder?: string
}

export const StudyProgramCombobox = ({
  value,
  options,
  onValueChange,
  searchPlaceholder = "Cari prodi...",
  className,
  placeholder = "Pilih prodi",
  ...props
}: StudyProgramComboboxProps) => {
  const listId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [highlighted, setHighlighted] = useState(-1)

  const filteredOptions = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) {
      return options
    }
    return options.filter((option) => option.toLowerCase().includes(term))
  }, [options, query])

  useEffect(() => {
    if (!open) {
      return
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
        setQuery("")
        setHighlighted(-1)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [open])

  const openList = () => {
    setOpen(true)
    setQuery("")
    setHighlighted(-1)
  }

  const closeList = () => {
    setOpen(false)
    setQuery("")
    setHighlighted(-1)
  }

  const selectOption = (option: string) => {
    onValueChange(option)
    closeList()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!open) {
        openList()
        return
      }
      setHighlighted((index) =>
        event.key === "ArrowDown"
          ? Math.min(index + 1, filteredOptions.length - 1)
          : Math.max(index - 1, 0),
      )
    } else if (event.key === "Enter") {
      if (!open) {
        return
      }
      event.preventDefault()
      const option = filteredOptions[highlighted]
      if (option) {
        selectOption(option)
      }
    } else if (event.key === "Escape" && open) {
      event.preventDefault()
      closeList()
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        {...props}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && highlighted >= 0
            ? `${listId}-option-${highlighted}`
            : undefined
        }
        autoComplete="off"
        value={open ? query : value}
        placeholder={open ? searchPlaceholder : placeholder}
        className={cn(
          "border-input placeholder:text-muted-foreground h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 pr-9 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
          className,
        )}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setHighlighted(-1)
        }}
        onClick={openList}
        onFocus={openList}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? "Tutup daftar prodi" : "Buka daftar prodi"}
        onClick={() => (open ? closeList() : openList())}
        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
      >
        <ChevronDown className="size-4 opacity-50" />
      </button>

      {open && (
        <div className="bg-popover text-popover-foreground absolute top-full left-0 z-50 mt-2 max-h-[280px] w-full overflow-y-auto rounded-xl border shadow-lg">
          {filteredOptions.length === 0 ? (
            <p className="text-muted-foreground px-3 py-6 text-center text-sm">
              Prodi tidak ditemukan
            </p>
          ) : (
            <div
              role="listbox"
              id={listId}
              aria-label="Daftar prodi"
              className="p-1"
            >
              {filteredOptions.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  role="option"
                  id={`${listId}-option-${index}`}
                  aria-selected={option === value}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                  className={cn(
                    "hover:bg-muted flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    option === value && "font-medium",
                    index === highlighted && "bg-muted",
                  )}
                >
                  <span className="truncate">{option}</span>
                  {option === value && <Check className="size-4 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
