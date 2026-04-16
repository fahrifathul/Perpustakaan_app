import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { getUsers, saveUsers, generateId } from "@/lib/storage";
import { User } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const emptyForm = { name: "", username: "", password: "", kelas: "" };

export default function MembersPage() {
  const [users, setUsers] = useState(getUsers);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const members = users.filter((u) => u.role === "siswa");
  const filtered = members.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.username.toLowerCase().includes(search.toLowerCase()) ||
    (m.kelas ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: User[];
    if (editId) {
      updated = users.map((u) =>
        u.id === editId ? { ...u, name: form.name, username: form.username, kelas: form.kelas, ...(form.password ? { password: form.password } : {}) } : u
      );
    } else {
      updated = [...users, { id: generateId(), ...form, role: "siswa" as const, createdAt: new Date().toISOString() }];
    }
    saveUsers(updated);
    setUsers(updated);
    setOpen(false);
    setForm(emptyForm);
    setEditId(null);
  };

  const remove = (id: string) => {
    if (!confirm("Hapus anggota ini?")) return;
    const updated = users.filter((u) => u.id !== id);
    saveUsers(updated);
    setUsers(updated);
  };

  const edit = (u: User) => {
    setForm({ name: u.name, username: u.username, password: "", kelas: u.kelas ?? "" });
    setEditId(u.id);
    setOpen(true);
  };

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <AppLayout title="Kelola Anggota">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Daftar Anggota</CardTitle>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input className="pl-8 w-60" placeholder="Cari anggota..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setForm(emptyForm); setEditId(null); } }}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Tambah Anggota</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editId ? "Edit Anggota" : "Tambah Anggota Baru"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={save} className="space-y-3">
                  <div className="space-y-1"><Label>Nama</Label><Input value={form.name} onChange={(e) => update("name", e.target.value)} required /></div>
                  <div className="space-y-1"><Label>Kelas</Label><Input value={form.kelas} onChange={(e) => update("kelas", e.target.value)} required /></div>
                  <div className="space-y-1"><Label>Username</Label><Input value={form.username} onChange={(e) => update("username", e.target.value)} required /></div>
                  <div className="space-y-1"><Label>Password {editId && "(kosongkan jika tidak diubah)"}</Label><Input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required={!editId} /></div>
                  <Button type="submit" className="w-full">{editId ? "Simpan" : "Tambah"}</Button>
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
                <TableHead>Nama</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Tidak ada anggota.</TableCell></TableRow>
              ) : (
                filtered.map((m, i) => (
                  <TableRow key={m.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell>{m.username}</TableCell>
                    <TableCell>{m.kelas}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => edit(m)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => remove(m.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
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
