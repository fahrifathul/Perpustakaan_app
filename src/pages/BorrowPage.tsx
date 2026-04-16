import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { getBooks, saveBooks, getTransactions, saveTransactions, generateId } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function BorrowPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [books, setBooks] = useState(getBooks);
  const [search, setSearch] = useState("");

  const filtered = books.filter((b) =>
    b.judul.toLowerCase().includes(search.toLowerCase()) ||
    b.pengarang.toLowerCase().includes(search.toLowerCase()) ||
    b.kategori.toLowerCase().includes(search.toLowerCase())
  );

  const handleBorrow = (bookId: string) => {
    if (!user) return;

    // Cek apakah sudah pinjam buku ini
    const txs = getTransactions();
    const alreadyBorrowed = txs.find((t) => t.userId === user.id && t.bookId === bookId && t.status === "dipinjam");
    if (alreadyBorrowed) {
      toast({ title: "Gagal", description: "Anda sudah meminjam buku ini.", variant: "destructive" });
      return;
    }

    const now = new Date();
    const kembali = new Date(now);
    kembali.setDate(kembali.getDate() + 7);

    const tx = {
      id: generateId(),
      userId: user.id,
      bookId,
      tanggalPinjam: now.toISOString(),
      tanggalKembali: kembali.toISOString(),
      status: "dipinjam" as const,
    };

    saveTransactions([...txs, tx]);

    const updatedBooks = books.map((b) => b.id === bookId ? { ...b, stok: b.stok - 1 } : b);
    saveBooks(updatedBooks);
    setBooks(updatedBooks);

    toast({ title: "Berhasil!", description: "Buku berhasil dipinjam. Batas pengembalian 7 hari." });
  };

  return (
    <AppLayout title="Pinjam Buku">
      <div className="mb-4 relative max-w-md">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input className="pl-8" placeholder="Cari judul, pengarang, atau kategori..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <p className="text-muted-foreground col-span-full text-center py-8">Tidak ada buku ditemukan.</p>
        ) : (
          filtered.map((book) => (
            <Card key={book.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{book.judul}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{book.pengarang}</p>
                  </div>
                  <BookOpen className="h-5 w-5 text-primary shrink-0" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <span>{book.kategori}</span>
                  <span>Stok: {book.stok}</span>
                </div>
                <Button
                  className="w-full"
                  size="sm"
                  disabled={book.stok <= 0}
                  onClick={() => handleBorrow(book.id)}
                >
                  {book.stok > 0 ? "Pinjam" : "Stok Habis"}
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AppLayout>
  );
}
