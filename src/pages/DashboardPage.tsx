import { useAuth } from "@/context/AuthContext";
import AppLayout from "@/components/AppLayout";
import { getBooks, getTransactions, getUsers } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookCopy, Users, ArrowLeftRight, BookOpen } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const books = getBooks();
  const transactions = getTransactions();
  const users = getUsers();

  if (user?.role === "admin") {
    const activeLoans = transactions.filter((t) => t.status === "dipinjam").length;

    const stats = [
      { label: "Total Buku", value: books.length, icon: BookCopy, color: "text-primary" },
      { label: "Total Anggota", value: users.filter((u) => u.role === "siswa").length, icon: Users, color: "text-success" },
      { label: "Sedang Dipinjam", value: activeLoans, icon: ArrowLeftRight, color: "text-warning" },
      { label: "Total Transaksi", value: transactions.length, icon: BookOpen, color: "text-accent" },
    ];

    return (
      <AppLayout title="Dashboard Admin">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent transactions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Transaksi Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada transaksi.</p>
            ) : (
              <div className="space-y-2">
                {transactions.slice(-5).reverse().map((tx) => {
                  const book = books.find((b) => b.id === tx.bookId);
                  const member = users.find((u) => u.id === tx.userId);
                  return (
                    <div key={tx.id} className="flex items-center justify-between rounded-md border p-3">
                      <div>
                        <p className="text-sm font-medium">{book?.judul ?? "Buku tidak ditemukan"}</p>
                        <p className="text-xs text-muted-foreground">Oleh: {member?.name ?? "-"}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        tx.status === "dipinjam" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                      }`}>
                        {tx.status === "dipinjam" ? "Dipinjam" : "Dikembalikan"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  // Dashboard Siswa
  const myLoans = transactions.filter((t) => t.userId === user?.id && t.status === "dipinjam");

  return (
    <AppLayout title={`Halo, ${user?.name}!`}>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Buku Tersedia</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{books.filter((b) => b.stok > 0).length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sedang Dipinjam</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{myLoans.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Peminjaman</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{transactions.filter((t) => t.userId === user?.id).length}</p>
          </CardContent>
        </Card>
      </div>

      {myLoans.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Buku yang Sedang Dipinjam</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {myLoans.map((tx) => {
              const book = books.find((b) => b.id === tx.bookId);
              return (
                <div key={tx.id} className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="text-sm font-medium">{book?.judul}</p>
                    <p className="text-xs text-muted-foreground">Batas: {new Date(tx.tanggalKembali).toLocaleDateString("id-ID")}</p>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-warning/10 text-warning">Dipinjam</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </AppLayout>
  );
}
