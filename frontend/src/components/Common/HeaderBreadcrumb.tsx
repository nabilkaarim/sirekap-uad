import { useRouterState } from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"

import { findBreadcrumb } from "@/components/Sidebar/nav"

export function HeaderBreadcrumb() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const crumbs = findBreadcrumb(pathname)

  if (crumbs.length === 0) {
    return null
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {crumbs.map((crumb, index) => (
        <span key={crumb} className="flex items-center gap-1.5">
          {index > 0 && (
            <ChevronRight className="size-4 text-muted-foreground" />
          )}
          <span
            className={
              index === crumbs.length - 1
                ? "font-semibold"
                : "text-muted-foreground"
            }
          >
            {crumb}
          </span>
        </span>
      ))}
    </nav>
  )
}

export default HeaderBreadcrumb
