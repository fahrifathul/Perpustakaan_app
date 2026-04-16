import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { getBooks, saveBooks, getTransactions, saveTransactions, hitungDenda } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Undo2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MyLoansPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState(getTransactions);
  const [books, setBooks] = useState(getBooks);

  const myTxs = transactions.filter((t) => t.userId === user?.id);

  const handleReturn = (txId: string) => {
    const tx = transactions.find((t) => t.id === txId)!;
    const now = new Date().toISOString();
    const denda = hitungDenda(tx.tanggalKembali, now);

    const updatedTx = transactions.map((t) =>
      t.id === txId ? { ...t, status: "dikembalikan" as const, tanggalDikembalikan: now, denda } : t
    );
    saveTransactions(updatedTx);
    setTransactions(updatedTx);

    const updatedBooks = books.map((b) => b.id === tx.bookId ? { ...b, stok: b.stok + 1 } : b);
    saveBooks(updatedBooks);
    setBooks(updatedBooks);

    toast({
      title: "Berhasil!",
      description: denda > 0
        ? `Buku dikembalikan. Denda keterlambatan: Rp ${denda.toLocaleString("id-ID")}`
        : "Buku telah dikembalikan tepat waktu.",
    });
  };

  return (
    <AppLayout title="Pinjaman Saya">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Riwayat Peminjaman</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Judul Buku</TableHead>
                <TableHead>Tgl Pinjam</TableHead>
                <TableHead>Batas Kembali</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Denda</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myTxs.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Belum ada pinjaman.</TableCell></TableRow>
              ) : (
                myTxs.map((tx, i) => {
                  const book = books.find((b) => b.id === tx.bookId);
                  return (
                    <TableRow key={tx.id}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell className="font-medium">{book?.judul ?? "-"}</TableCell>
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
                        ) : tx.status === "dikembalikan" ? (
                          <span className="text-xs text-muted-foreground">-</span>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-right">
                        {tx.status === "dipinjam" && (
                          <Button variant="outline" size="sm" onClick={() => handleReturn(tx.id)}>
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
