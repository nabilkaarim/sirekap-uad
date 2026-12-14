import {
  Award,
  BookOpenCheck,
  Briefcase,
  GraduationCap,
  Home,
  Layers,
  Users,
} from "lucide-react"

import { SidebarAppearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import useAuth from "@/hooks/useAuth"
import { type Item, Main, type NavSubItem } from "./Main"
import { User } from "./User"

const serviceItems: NavSubItem[] = [
  { title: "Cek Similarity", path: "/similarity-checks" },
  { title: "Repositori", path: "/repositories" },
  { title: "Peminjaman Ruangan", path: "/room-reservations" },
]

const trainingItems: NavSubItem[] = [
  { title: "Library Orientation", path: "/library-orientations" },
  { title: "Literasi Informasi", path: "/information-literacies" },
]

const baseItems: Item[] = [
  { icon: Home, title: "Dashboard", path: "/" },
  { icon: Layers, title: "Layanan", children: serviceItems },
  { icon: GraduationCap, title: "Pelatihan", children: trainingItems },
  {
    icon: Briefcase,
    title: "Jabatan Fungsional",
    path: "/functional-positions",
  },
  {
    icon: BookOpenCheck,
    title: "Pengembangan Kompetensi",
    path: "/competency-developments",
  },
  {
    icon: Award,
    title: "Sertifikasi Pustakawan",
    path: "/librarian-certifications",
  },
]

export function AppSidebar() {
  const { user: currentUser } = useAuth()

  const items = currentUser?.is_superuser
    ? [...baseItems, { icon: Users, title: "Admin", path: "/admin" }]
    : baseItems

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-6 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center">
        <Logo variant="responsive" />
      </SidebarHeader>
      <SidebarContent>
        <Main items={items} />
      </SidebarContent>
      <SidebarFooter>
        <SidebarAppearance />
        <User user={currentUser} />
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
