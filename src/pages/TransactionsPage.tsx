import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { getBooks, saveBooks, getTransactions, saveTransactions, getUsers, generateId, hitungDenda } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Plus, Search, Undo2 } from "lucide-react";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState(getTransactions);
  const [books, setBooks] = useState(getBooks);
  const users = getUsers().filter((u) => u.role === "siswa");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedBook, setSelectedBook] = useState("");
  const [durasi, setDurasi] = useState(7);

  const filtered = transactions.filter((tx) => {
    const book = books.find((b) => b.id === tx.bookId);
    const user = users.find((u) => u.id === tx.userId);
    const q = search.toLowerCase();
    return book?.judul.toLowerCase().includes(q) || user?.name.toLowerCase().includes(q);
  });

  const handlePinjam = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const kembali = new Date(now);
    kembali.setDate(kembali.getDate() + durasi);

    const tx = {
      id: generateId(),
      userId: selectedUser,
      bookId: selectedBook,
      tanggalPinjam: now.toISOString(),
      tanggalKembali: kembali.toISOString(),
      status: "dipinjam" as const,
    };

    const updatedTx = [...transactions, tx];
    saveTransactions(updatedTx);
    setTransactions(updatedTx);

    // Kurangi stok
    const updatedBooks = books.map((b) => b.id === selectedBook ? { ...b, stok: b.stok - 1 } : b);
    saveBooks(updatedBooks);
    setBooks(updatedBooks);

    setOpen(false);
    setSelectedUser("");
    setSelectedBook("");
  };

  const handleKembali = (txId: string) => {
    const now = new Date().toISOString();
    const tx = transactions.find((t) => t.id === txId)!;
    const denda = hitungDenda(tx.tanggalKembali, now);

    const updatedTx = transactions.map((t) =>
      t.id === txId ? { ...t, status: "dikembalikan" as const, tanggalDikembalikan: now, denda } : t
    );
    saveTransactions(updatedTx);
    setTransactions(updatedTx);

    // Tambah stok
    const updatedBooks = books.map((b) => b.id === tx.bookId ? { ...b, stok: b.stok + 1 } : b);
    saveBooks(updatedBooks);
    setBooks(updatedBooks);
  };

  const availableBooks = books.filter((b) => b.stok > 0);

  return (
    <AppLayout title="Transaksi Peminjaman">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Daftar Transaksi</CardTitle>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input className="pl-8 w-60" placeholder="Cari transaksi..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Pinjam Buku</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Peminjaman Baru</DialogTitle></DialogHeader>
                <form onSubmit={handlePinjam} className="space-y-3">
                  <div className="space-y-1">
                    <Label>Anggota</Label>
                    <Select value={selectedUser} onValueChange={setSelectedUser} required>
                      <SelectTrigger><SelectValue placeholder="Pilih anggota" /></SelectTrigger>
                      <SelectContent>
                        {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} ({u.kelas})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Buku</Label>
                    <Select value={selectedBook} onValueChange={setSelectedBook} required>
                      <SelectTrigger><SelectValue placeholder="Pilih buku" /></SelectTrigger>
                      <SelectContent>
                        {availableBooks.map((b) => <SelectItem key={b.id} value={b.id}>{b.judul} (Stok: {b.stok})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Durasi Pinjam (hari)</Label>
                    <Input type="number" value={durasi} onChange={(e) => setDurasi(+e.target.value)} min={1} max={30} />
                  </div>
                  <Button type="submit" className="w-full" disabled={!selectedUser || !selectedBook}>Proses Peminjaman</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Anggota</TableHead>
                <TableHead>Buku</TableHead>
                <TableHead>Tgl Pinjam</TableHead>
                <TableHead>Batas Kembali</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Denda</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground">Tidak ada transaksi.</TableCell></TableRow>
              ) : (
                filtered.map((tx, i) => {
                  const book = books.find((b) => b.id === tx.bookId);
                  const user = users.find((u) => u.id === tx.userId);
                  return (
                    <TableRow key={tx.id}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell className="font-medium">{user?.name ?? "-"}</TableCell>
                      <TableCell>{book?.judul ?? "-"}</TableCell>
                      <TableCell>{new Date(tx.tanggalPinjam).toLocaleDateString("id-ID")}</TableCell>
                      <TableCell>{new Date(tx.tanggalKembali).toLocaleDateString("id-ID")}</TableCell>
                      <TableCell>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          tx.status === "dipinjam" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                        }`}>
                          {tx.status === "dipinjam" ? "Dipinjam" : "Dikembalikan"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {tx.denda ? (
                          <span className="text-xs font-medium text-destructive">Rp {tx.denda.toLocaleString("id-ID")}</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {tx.status === "dipinjam" && (
                          <Button variant="outline" size="sm" onClick={() => handleKembali(tx.id)}>
                            <Undo2 className="h-4 w-4 mr-1" /> Kembalikan 
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
