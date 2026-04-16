import type { Book, Transaction, User } from "@/types";
import { generateId } from "@/types";

const USERS_KEY = "library_users";
const BOOKS_KEY = "library_books";
const TRANSACTIONS_KEY = "library_transactions";

const DEFAULT_USERS: User[] = [
  {
    id: "admin-1",
    username: "admin",
    password: "admin123",
    name: "Administrator",
    role: "admin",
    createdAt: new Date("2026-01-01T08:00:00.000Z").toISOString(),
  },
  {
    id: "siswa-1",
    username: "budi",
    password: "budi123",
    name: "Budi Santoso",
    role: "siswa",
    kelas: "XII RPL 1",
    createdAt: new Date("2026-01-02T08:00:00.000Z").toISOString(),
  },
];

const DEFAULT_BOOKS: Book[] = [
  { id: "book-1", judul: "Pemrograman Web dengan React", pengarang: "John Doe", penerbit: "Gramedia", tahun: 2023, kategori: "Teknologi", stok: 5, isbn: "978-1234567890" },
  { id: "book-2", judul: "Basis Data untuk Pemula", pengarang: "Jane Smith", penerbit: "Erlangga", tahun: 2022, kategori: "Teknologi", stok: 2, isbn: "978-0987654321" },
  { id: "book-3", judul: "Matematika Diskrit", pengarang: "Ahmad Yani", penerbit: "Andi Publisher", tahun: 2021, kategori: "Matematika", stok: 4, isbn: "978-1122334455" },
  { id: "book-4", judul: "Bahasa Indonesia Kelas XII", pengarang: "Siti Rahayu", penerbit: "Kemendikbud", tahun: 2024, kategori: "Bahasa", stok: 10, isbn: "978-5566778899" },
  { id: "book-5", judul: "Fisika Modern", pengarang: "Dr. Budi", penerbit: "Erlangga", tahun: 2023, kategori: "Sains", stok: 2, isbn: "978-6677889900" },
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    userId: "siswa-1",
    bookId: "book-2",
    tanggalPinjam: new Date("2026-04-09T08:00:00.000Z").toISOString(),
    tanggalKembali: new Date("2026-04-16T08:00:00.000Z").toISOString(),
    status: "dipinjam",
  },
  {
    id: "tx-2",
    userId: "siswa-1",
    bookId: "book-3",
    tanggalPinjam: new Date("2026-03-31T08:00:00.000Z").toISOString(),
    tanggalKembali: new Date("2026-04-07T08:00:00.000Z").toISOString(),
    tanggalDikembalikan: new Date("2026-04-10T08:00:00.000Z").toISOString(),
    status: "dikembalikan",
    denda: 3000,
  },
];

function readCollection<T>(key: string, fallback: T[]): T[] {
  const raw = localStorage.getItem(key);
  if (!raw) {
    return structuredClone(fallback);
  }

  try {
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function writeCollection<T>(key: string, value: T[]) {
  localStorage.setItem(key, JSON.stringify(value));
}

function sortTransactions(transactions: Transaction[]) {
  return [...transactions].sort(
    (left, right) =>
      new Date(right.tanggalPinjam).getTime() - new Date(left.tanggalPinjam).getTime(),
  );
}

function syncBookStockWithTransactions(books: Book[], transactions: Transaction[]) {
  const activeLoanCounts = transactions.reduce<Record<string, number>>((acc, transaction) => {
    if (transaction.status === "dipinjam") {
      acc[transaction.bookId] = (acc[transaction.bookId] ?? 0) + 1;
    }
    return acc;
  }, {});

  const defaultStockMap = new Map(DEFAULT_BOOKS.map((book) => [book.id, book.stok]));

  return books.map((book) => {
    const baseStock = defaultStockMap.get(book.id) ?? book.stok;
    const activeLoans = activeLoanCounts[book.id] ?? 0;
    return {
      ...book,
      stok: Math.max(book.stok, baseStock - activeLoans),
    };
  });
}

export function seedData() {
  if (!localStorage.getItem(USERS_KEY)) {
    writeCollection(USERS_KEY, DEFAULT_USERS);
  }

  if (!localStorage.getItem(BOOKS_KEY)) {
    writeCollection(BOOKS_KEY, DEFAULT_BOOKS);
  }

  if (!localStorage.getItem(TRANSACTIONS_KEY)) {
    writeCollection(TRANSACTIONS_KEY, DEFAULT_TRANSACTIONS);
  }
}

export function getUsers(): User[] {
  seedData();
  return readCollection<User>(USERS_KEY, DEFAULT_USERS).sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

export function getUserById(id: string) {
  return getUsers().find((user) => user.id === id);
}

export function getUserByUsername(username: string) {
  return getUsers().find((user) => user.username === username);
}

export function saveUsers(users: User[]) {
  writeCollection(USERS_KEY, users);
}

export function getBooks(): Book[] {
  seedData();
  const books = readCollection<Book>(BOOKS_KEY, DEFAULT_BOOKS);
  const transactions = readCollection<Transaction>(TRANSACTIONS_KEY, DEFAULT_TRANSACTIONS);
  return syncBookStockWithTransactions(books, transactions).sort((left, right) =>
    left.judul.localeCompare(right.judul),
  );
}

export function getBookById(id: string) {
  return getBooks().find((book) => book.id === id);
}

export function saveBooks(books: Book[]) {
  writeCollection(BOOKS_KEY, books);
}

export function getTransactions(): Transaction[] {
  seedData();
  return sortTransactions(readCollection<Transaction>(TRANSACTIONS_KEY, DEFAULT_TRANSACTIONS));
}

export function getTransactionById(id: string) {
  return getTransactions().find((transaction) => transaction.id === id);
}

export function saveTransactions(transactions: Transaction[]) {
  writeCollection(TRANSACTIONS_KEY, sortTransactions(transactions));
}

export { generateId };

const DENDA_PER_HARI = 1000;

export function hitungDenda(tanggalKembali: string, tanggalDikembalikan: string): number {
  const deadline = new Date(tanggalKembali);
  const returned = new Date(tanggalDikembalikan);
  const diffMs = returned.getTime() - deadline.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays * DENDA_PER_HARI : 0;
}
