import { createFileRoute, Link } from "@tanstack/react-router"
import { CalendarDays, FileSearch, LibraryBig } from "lucide-react"

import { Button } from "@/components/ui/button"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - Sistem Rekap Perpustakaan UAD",
      },
    ],
  }),
})

function Dashboard() {
  const { user: currentUser } = useAuth()

  return (
    <div>
      <div>
        <h1 className="text-2xl truncate max-w-sm">
          Hi, {currentUser?.full_name || currentUser?.email} 👋
        </h1>
        <p className="text-muted-foreground">
          Selamat datang di Sistem Rekap Perpustakaan UAD.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/repositories">
            <LibraryBig className="mr-2 size-4" />
            Buka Repositori
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/similarity-checks">
            <FileSearch className="mr-2 size-4" />
            Buka Cek Similarity
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/room-reservations">
            <CalendarDays className="mr-2 size-4" />
            Buka Peminjaman Ruangan
          </Link>
        </Button>
      </div>
    </div>
  )
}
