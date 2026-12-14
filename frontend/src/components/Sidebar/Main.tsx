import { Link as RouterLink, useRouterState } from "@tanstack/react-router"
import { ChevronDown, type LucideIcon } from "lucide-react"
import { useState } from "react"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import { isActivePath } from "./nav"

export type NavItem = {
  icon: LucideIcon
  title: string
  path: string
}

export type NavSubItem = {
  title: string
  path: string
}

export type NavGroup = {
  icon: LucideIcon
  title: string
  children: NavSubItem[]
}

export type Item = NavItem | NavGroup

interface MainProps {
  items: Item[]
}

function isGroup(item: Item): item is NavGroup {
  return "children" in item
}

interface NavGroupItemProps {
  item: NavGroup
  currentPath: string
  onNavigate: () => void
}

function NavGroupItem({ item, currentPath, onNavigate }: NavGroupItemProps) {
  const hasActiveChild = item.children.some((child) =>
    isActivePath(currentPath, child.path),
  )
  const [open, setOpen] = useState(hasActiveChild)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={item.title}
        isActive={hasActiveChild}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <item.icon />
        <span>{item.title}</span>
        <ChevronDown
          className={cn(
            "ml-auto size-4 shrink-0 transition-transform",
            open && "rotate-180",
          )}
        />
      </SidebarMenuButton>
      {open && (
        <SidebarMenuSub>
          {item.children.map((child) => (
            <SidebarMenuSubItem key={child.path}>
              <SidebarMenuSubButton
                asChild
                isActive={isActivePath(currentPath, child.path)}
              >
                <RouterLink to={child.path} onClick={onNavigate}>
                  <span>{child.title}</span>
                </RouterLink>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  )
}

export function Main({ items }: MainProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const router = useRouterState()
  const currentPath = router.location.pathname

  const handleMenuClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            if (isGroup(item)) {
              return (
                <NavGroupItem
                  key={item.title}
                  item={item}
                  currentPath={currentPath}
                  onNavigate={handleMenuClick}
                />
              )
            }

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={isActivePath(currentPath, item.path)}
                  asChild
                >
                  <RouterLink to={item.path} onClick={handleMenuClick}>
                    <item.icon />
                    <span>{item.title}</span>
                  </RouterLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
