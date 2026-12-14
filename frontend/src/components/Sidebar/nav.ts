import { Briefcase, GraduationCap, Home, Layers, Users } from "lucide-react"

import type {
  Item,
  NavGroup,
  NavItem,
  NavSubItem,
} from "@/components/Sidebar/Main"

const serviceItems: NavSubItem[] = [
  { title: "Cek Similarity", path: "/similarity-checks" },
  { title: "Repositori", path: "/repositories" },
  { title: "Peminjaman Ruangan", path: "/room-reservations" },
]

const trainingItems: NavSubItem[] = [
  { title: "Library Orientation", path: "/library-orientations" },
  { title: "Literasi Informasi", path: "/information-literacies" },
]

const sdmItems: NavSubItem[] = [
  { title: "Jabatan Fungsional", path: "/functional-positions" },
  { title: "Pengembangan Kompetensi", path: "/competency-developments" },
  { title: "Sertifikasi Pustakawan", path: "/librarian-certifications" },
]

export const adminItem: NavItem = {
  icon: Users,
  title: "Admin",
  path: "/admin",
}

export const baseItems: Item[] = [
  { icon: Home, title: "Dashboard", path: "/" },
  { icon: Layers, title: "Layanan", children: serviceItems },
  { icon: GraduationCap, title: "Pelatihan", children: trainingItems },
  { icon: Briefcase, title: "SDM", children: sdmItems },
]

const isGroup = (item: Item): item is NavGroup => "children" in item

export function isActivePath(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`)
}

export function findBreadcrumb(pathname: string): string[] {
  for (const item of [...baseItems, adminItem]) {
    if (isGroup(item)) {
      const child = item.children.find((entry) =>
        isActivePath(pathname, entry.path),
      )
      if (child) {
        return [item.title, child.title]
      }
    } else if (isActivePath(pathname, item.path)) {
      return [item.title]
    }
  }

  return []
}
