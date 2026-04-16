# Analisis Codebase Aplikasi Perpustakaan Digital

## Ringkasan

Aplikasi ini adalah frontend React + TypeScript berbasis Vite untuk sistem perpustakaan digital sederhana. Seluruh data disimpan di `localStorage`, sehingga tidak ada backend, database server, maupun API eksternal pada implementasi saat ini.

Komponen inti aplikasi:

- `src/App.tsx`: bootstrap aplikasi, seeding data awal, routing, dan proteksi route.
- `src/context/AuthContext.tsx`: autentikasi login, logout, dan register berbasis `localStorage`.
- `src/lib/storage.ts`: akses data utama (`users`, `books`, `transactions`) dan utilitas denda.
- `src/pages/*`: halaman admin dan siswa.
- `src/components/AppLayout.tsx`: layout utama setelah login, termasuk sidebar berdasarkan role.

## Arsitektur Singkat

- Persistence menggunakan `localStorage` dengan 3 collection utama:
  - `library_users`
  - `library_books`
  - `library_transactions`
- Session login menggunakan key:
  - `auth_user`
- Role user:
  - `admin`
  - `siswa`
- Route terlindungi:
  - Semua halaman utama harus login.
  - Halaman `books`, `members`, dan `transactions` hanya untuk admin.

## Entitas Data

### 1. User

Mewakili akun admin atau siswa.

Field utama:

- `id`
- `username`
- `password`
- `name`
- `role`
- `kelas` opsional untuk siswa
- `createdAt`

### 2. Book

Mewakili data katalog buku.

Field utama:

- `id`
- `judul`
- `pengarang`
- `penerbit`
- `tahun`
- `kategori`
- `stok`
- `isbn`

### 3. Transaction

Mewakili peminjaman dan pengembalian buku.

Field utama:

- `id`
- `userId`
- `bookId`
- `tanggalPinjam`
- `tanggalKembali`
- `tanggalDikembalikan` opsional
- `status`
- `denda` opsional

## Catatan Desain Data

- Model data bersifat pseudo-relasional karena disimpan di `localStorage`, bukan RDBMS.
- Relasi antar entitas dibangun dengan `userId` dan `bookId`.
- `stok` buku dihitung ulang dan disinkronkan terhadap transaksi aktif pada `getBooks()`.
- Denda dihitung saat proses pengembalian menggunakan fungsi `hitungDenda()`.

## ERD Mermaid

```mermaid
erDiagram
    USER {
        string id PK
        string username
        string password
        string name
        string role
        string kelas
        string createdAt
    }

    BOOK {
        string id PK
        string judul
        string pengarang
        string penerbit
        number tahun
        string kategori
        number stok
        string isbn
    }

    TRANSACTION {
        string id PK
        string userId FK
        string bookId FK
        string tanggalPinjam
        string tanggalKembali
        string tanggalDikembalikan
        string status
        number denda
    }

    USER ||--o{ TRANSACTION : melakukan
    BOOK ||--o{ TRANSACTION : dipinjam_dalam
```

## Flowchart Alur Aplikasi

```mermaid
flowchart TD
    A[User membuka aplikasi] --> B[App.tsx dijalankan]
    B --> C[seedData mengisi data awal jika localStorage kosong]
    C --> D{Sudah login?}

    D -- Tidak --> E[Halaman Login atau Register]
    E --> F{Aksi user}
    F -- Register --> G[Simpan akun siswa ke library_users]
    G --> E
    F -- Login valid --> H[Simpan auth_user]
    F -- Login gagal --> E

    D -- Ya --> I[ProtectedRoute cek autentikasi]
    H --> I
    I --> J{Role user}

    J -- admin --> K[Dashboard Admin]
    J -- siswa --> L[Dashboard Siswa]

    K --> M[Kelola Buku]
    K --> N[Kelola Anggota]
    K --> O[Kelola Transaksi]

    M --> M1[Tambah Edit Hapus buku]
    M1 --> M2[Simpan ke library_books]

    N --> N1[Tambah Edit Hapus anggota siswa]
    N1 --> N2[Simpan ke library_users]

    O --> O1[Admin membuat transaksi pinjam]
    O1 --> O2[Tambah transaction status dipinjam]
    O2 --> O3[Kurangi stok buku]
    O3 --> O4[Simpan ke library_transactions dan library_books]

    O --> O5[Admin memproses pengembalian]
    O5 --> O6[Hitung denda]
    O6 --> O7[Update transaction status dikembalikan]
    O7 --> O8[Tambah stok buku]
    O8 --> O4

    L --> P[Pinjam Buku]
    L --> Q[Pinjaman Saya]

    P --> P1[Cari buku]
    P1 --> P2{Buku tersedia dan belum dipinjam user?}
    P2 -- Ya --> P3[Buat transaction status dipinjam]
    P3 --> P4[Kurangi stok buku]
    P4 --> P5[Simpan perubahan]
    P2 -- Tidak --> P6[Tampilkan pesan gagal]

    Q --> Q1[Lihat riwayat pinjaman]
    Q1 --> Q2{Ada transaksi aktif?}
    Q2 -- Ya --> Q3[User klik Kembalikan]
    Q3 --> Q4[Hitung denda]
    Q4 --> Q5[Update status transaksi]
    Q5 --> Q6[Tambah stok buku]
    Q6 --> Q7[Simpan perubahan]
    Q2 -- Tidak --> Q8[Tampilkan riwayat kosong atau selesai]

    K --> R[Logout]
    L --> R
    R --> S[Hapus auth_user]
    S --> E
```

## Pemetaan Halaman dan Tanggung Jawab

| Halaman | Role | Fungsi |
| --- | --- | --- |
| `/login` | publik | Login user |
| `/register` | publik | Registrasi akun siswa |
| `/dashboard` | admin, siswa | Ringkasan statistik sesuai role |
| `/books` | admin | CRUD buku |
| `/members` | admin | CRUD anggota siswa |
| `/transactions` | admin | Peminjaman dan pengembalian oleh admin |
| `/borrow` | siswa | Peminjaman buku mandiri |
| `/my-loans` | siswa | Riwayat pinjaman dan pengembalian |

## Temuan Implementasi

- Tidak ada backend; semua data akan hilang jika `localStorage` dibersihkan.
- Password masih disimpan plaintext di browser.
- Validasi bisnis belum konsisten di semua entry point.
  - `BorrowPage` mencegah user meminjam buku yang sama saat masih aktif.
  - `TransactionsPage` belum terlihat mencegah admin membuat duplikasi transaksi aktif untuk kombinasi user dan buku yang sama.
- `stok` dikelola dengan kombinasi update langsung dan sinkronisasi ulang dari transaksi aktif.

## Kesimpulan

Codebase ini menerapkan aplikasi perpustakaan digital single-page app dengan dua peran utama, yaitu admin dan siswa. Struktur datanya sederhana dan cukup jelas untuk dipetakan menjadi tiga entitas inti: `User`, `Book`, dan `Transaction`, dengan seluruh alur bisnis berpusat pada proses autentikasi, peminjaman, pengembalian, pembaruan stok, dan perhitungan denda.
