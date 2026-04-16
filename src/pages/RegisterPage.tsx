import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getUsers, saveUsers, generateId } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", username: "", password: "", kelas: "" });
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getUsers();

    if (users.find((u) => u.username === form.username)) {
      setError("Username sudah digunakan!");
      return;
    }

    users.push({
      id: generateId(),
      username: form.username,
      password: form.password,
      name: form.name,
      role: "siswa",
      kelas: form.kelas,
      createdAt: new Date().toISOString(),
    });
    saveUsers(users);
    navigate("/login");
  };

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl">Daftar Akun Siswa</CardTitle>
          <CardDescription>Buat akun baru untuk meminjam buku</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            <div className="space-y-2">
              <Label>Nama Lengkap</Label>
              <Input value={form.name} onChange={(e) => update("name", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Kelas</Label>
              <Input value={form.kelas} onChange={(e) => update("kelas", e.target.value)} placeholder="cth: XII RPL 1" required />
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input value={form.username} onChange={(e) => update("username", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
            </div>
            <Button type="submit" className="w-full">Daftar</Button>
            <p className="text-center text-sm text-muted-foreground">
              Sudah punya akun?{" "}
              <Link to="/login" className="text-primary hover:underline">Masuk</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
