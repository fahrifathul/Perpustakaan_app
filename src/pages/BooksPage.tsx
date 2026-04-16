import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { getBooks, saveBooks, generateId } from "@/lib/storage";
import { Book } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const emptyBook = { judul: "", pengarang: "", penerbit: "", tahun: 2024, kategori: "", stok: 1, isbn: "" };

export default function BooksPage() {
  const [books, setBooks] = useState(getBooks);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyBook);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = books.filter((b) =>
    b.judul.toLowerCase().includes(search.toLowerCase()) ||
    b.pengarang.toLowerCase().includes(search.toLowerCase()) ||
    b.kategori.toLowerCase().includes(search.toLowerCase())
  );

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: Book[];
    if (editId) {
      updated = books.map((b) => (b.id === editId ? { ...b, ...form } : b));
    } else {
      updated = [...books, { id: generateId(), ...form }];
    }
    saveBooks(updated);
    setBooks(updated);
    setOpen(false);
    setForm(emptyBook);
    setEditId(null);
  };

  const remove = (id: string) => {
    if (!confirm("Hapus buku ini?")) return;
    const updated = books.filter((b) => b.id !== id);
    saveBooks(updated);
    setBooks(updated);
  };

  const edit = (book: Book) => {
    setForm({ judul: book.judul, pengarang: book.pengarang, penerbit: book.penerbit, tahun: book.tahun, kategori: book.kategori, stok: book.stok, isbn: book.isbn });
    setEditId(book.id);
    setOpen(true);
  };

  const update = (key: string, value: string | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <AppLayout title="Data Buku">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Daftar Buku</CardTitle>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-8 w-60"
                placeholder="Cari buku..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setForm(emptyBook); setEditId(null); } }}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Tambah Buku</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editId ? "Edit Buku" : "Tambah Buku Baru"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={save} className="space-y-3">
                  <div className="space-y-1">
                    <Label>Judul</Label>
                    <Input value={form.judul} onChange={(e) => update("judul", e.target.value)} required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Pengarang</Label>
                      <Input value={form.pengarang} onChange={(e) => update("pengarang", e.target.value)} required />
                    </div>
                    <div className="space-y-1">
                      <Label>Penerbit</Label>
                      <Input value={form.penerbit} onChange={(e) => update("penerbit", e.target.value)} required />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label>Tahun</Label>
                      <Input type="number" value={form.tahun} onChange={(e) => update("tahun", +e.target.value)} required />
                    </div>
                    <div className="space-y-1">
                      <Label>Kategori</Label>
                      <Input value={form.kategori} onChange={(e) => update("kategori", e.target.value)} required />
                    </div>
                    <div className="space-y-1">
                      <Label>Stok</Label>
                      <Input type="number" value={form.stok} onChange={(e) => update("stok", +e.target.value)} required min={0} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>ISBN</Label>
                    <Input value={form.isbn} onChange={(e) => update("isbn", e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full">{editId ? "Simpan Perubahan" : "Tambah"}</Button>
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
                <TableHead>Judul</TableHead>
                <TableHead>Pengarang</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">Tidak ada data buku.</TableCell>
                </TableRow>
              ) : (
                filtered.map((book, i) => (
                  <TableRow key={book.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-medium">{book.judul}</TableCell>
                    <TableCell>{book.pengarang}</TableCell>
                    <TableCell>{book.kategori}</TableCell>
                    <TableCell>{book.stok}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => edit(book)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => remove(book.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
