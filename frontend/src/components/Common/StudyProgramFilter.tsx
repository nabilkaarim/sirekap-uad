import { Check, ChevronDown, ChevronRight, Search } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"

interface StudyProgramFilterProps {
  value: string
  options: string[]
  onChange: (value: string) => void
}

export function StudyProgramFilter({
  value,
  options,
  onChange,
}: StudyProgramFilterProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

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
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        setQuery("")
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const openWithSearch = () => {
    setQuery("")
    setOpen(true)
    window.requestAnimationFrame(() => searchRef.current?.focus())
  }

  const selectProgram = (program: string) => {
    onChange(program)
    setOpen(false)
    setQuery("")
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          if (open) {
            setOpen(false)
          } else {
            openWithSearch()
          }
        }}
        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 flex h-11 w-full items-center justify-between gap-2 rounded-[10px] border bg-transparent px-3 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]"
      >
        <span className={cn("truncate", !value && "text-muted-foreground")}>
          {value || "Semua prodi"}
        </span>
        <ChevronDown className="size-4 shrink-0 opacity-50" />
      </button>

      {open && (
        <div className="bg-popover text-popover-foreground absolute top-full left-0 z-50 mt-2 w-[min(760px,calc(100vw-2rem))] overflow-hidden rounded-xl border shadow-lg">
          <div className="flex">
            <div className="w-[45%] max-w-[300px] shrink-0 p-4">
              <p className="px-3 pb-2 text-sm font-medium">Semua prodi</p>
              <button
                type="button"
                onClick={() => selectProgram("")}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  !value ? "bg-muted font-medium" : "hover:bg-muted",
                )}
              >
                Semua prodi
                {!value && <Check className="size-4" />}
              </button>
              <button
                type="button"
                onClick={openWithSearch}
                className={cn(
                  "mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  value ? "bg-muted font-medium" : "hover:bg-muted",
                )}
              >
                Pilih prodi
                <ChevronRight className="size-4" />
              </button>
            </div>

            <div className="min-w-0 flex-1 border-l p-4">
              <div className="relative">
                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari prodi..."
                  aria-label="Cari prodi"
                  className="border-input placeholder:text-muted-foreground h-11 w-full rounded-[10px] border-2 bg-transparent pr-3 pl-9 text-sm shadow-xs transition-[color,box-shadow] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-200"
                />
              </div>

              <div
                role="listbox"
                aria-label="Daftar prodi"
                className="mt-2 max-h-[240px] overflow-y-auto"
              >
                {filteredOptions.length === 0 ? (
                  <p className="text-muted-foreground px-3 py-6 text-center text-sm">
                    Prodi tidak ditemukan
                  </p>
                ) : (
                  filteredOptions.map((program) => (
                    <button
                      key={program}
                      type="button"
                      role="option"
                      aria-selected={program === value}
                      onClick={() => selectProgram(program)}
                      className={cn(
                        "hover:bg-muted flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                        program === value && "bg-muted font-medium",
                      )}
                    >
                      <span className="truncate">{program}</span>
                      {program === value && (
                        <Check className="size-4 shrink-0" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
