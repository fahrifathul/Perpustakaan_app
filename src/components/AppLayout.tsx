import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { BookOpen, LayoutDashboard, BookCopy, Users, ArrowLeftRight, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  title: string;
}

export default function AppLayout({ children, title }: Props) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const adminLinks = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/books", label: "Data Buku", icon: BookCopy },
    { to: "/members", label: "Anggota", icon: Users },
    { to: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
  ];

  const siswaLinks = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/borrow", label: "Pinjam Buku", icon: BookCopy },
    { to: "/my-loans", label: "Pinjaman Saya", icon: ArrowLeftRight },
  ];

  const links = user?.role === "admin" ? adminLinks : siswaLinks;

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r flex flex-col shrink-0">
        <div className="p-4 border-b flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <BookOpen className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm">Perpustakaan Digital</span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                location.pathname === link.to
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t">
          <div className="px-3 py-2 text-xs text-muted-foreground mb-2">
            <p className="font-medium text-foreground">{user?.name}</p>
            <p className="capitalize">{user?.role}{user?.kelas ? ` • ${user.kelas}` : ""}</p>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground" onClick={logout}>
            <LogOut className="h-4 w-4" /> Keluar
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-bold mb-6">{title}</h1>
        {children}
      </main>
    </div>
  );
}
