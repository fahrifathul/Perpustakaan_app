// Tipe data utama aplikasi perpustakaan

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: "admin" | "siswa";
  kelas?: string;
  createdAt: string;
}

export interface Book {
  id: string;
  judul: string;
  pengarang: string;
  penerbit: string;
  tahun: number;
  kategori: string;
  stok: number;
  isbn: string;
}

export interface Transaction {
  id: string;
  userId: string;
  bookId: string;
  tanggalPinjam: string;
  tanggalKembali: string; // deadline
  tanggalDikembalikan?: string; // actual return date
  status: "dipinjam" | "dikembalikan";
  denda?: number; // denda keterlambatan (Rp)
}

// Generate ID sederhana
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
