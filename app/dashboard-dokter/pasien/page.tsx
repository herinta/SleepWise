import { createClient } from '@/utils/server';
import { redirect } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AddPasienDialog } from '@/components/add-pasien'; // <-- Impor Dialog
import Link from 'next/link'; // <-- Impor Link

// --- FUNGSI HELPER DIUBAH UNTUK TIDUR ---
const getSleepStatus = (
  hours: number | null, 
  quality: string | null
): { text: string; variant: "default" | "destructive" | "secondary" | "outline" } => {
  if (hours === null || quality === null) return { text: 'Belum Ada Data', variant: 'secondary' };
  // Logika "bahaya" yang sama dengan di dashboard analytics
  if (hours < 6 || quality === 'Buruk') return { text: 'Berisiko', variant: 'destructive' };
  return { text: 'Normal', variant: 'default' };
};

export default async function PasienListPage() {
  const supabase =  await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // --- KUEI DIUBAH UNTUK MENGAMBIL 'sleep_entries' ---
  const { data: patients, error } = await supabase
    .from('profiles')
    .select(`
      id,
      full_name,
      sleep_entries (
        total_hours,
        quality,
        created_at
      )
    `)
    .eq('role', 'pasien') // Hanya ambil yang role-nya 'pasien'
    .order('created_at', { referencedTable: 'sleep_entries', ascending: false }); // <-- Order berdasarkan data tidur

  if (error) {
    return <p>Gagal memuat data pasien: {error.message}</p>;
  }

  // --- PROSES DATA DIUBAH UNTUK TIDUR ---
  const dataTabel = patients.map(p => {
    if (!p.sleep_entries || p.sleep_entries.length === 0) {
      return {
        id: p.id,
        nama: p.full_name,
        durasiTerbaru: null,
        kualitasTerbaru: null,
        jumlahCatatan: 0,
        status: getSleepStatus(null, null),
      };
    }
    
    const tidurTerbaru = p.sleep_entries[0];
    return {
      id: p.id,
      nama: p.full_name,
      durasiTerbaru: tidurTerbaru.total_hours,
      kualitasTerbaru: tidurTerbaru.quality,
      jumlahCatatan: p.sleep_entries.length,
      status: getSleepStatus(tidurTerbaru.total_hours, tidurTerbaru.quality),
    };
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Daftar Pasien</CardTitle>
          <CardDescription>
            Berikut adalah daftar semua pasien yang terdaftar di sistem.
          </CardDescription>
        </div>
        {/* --- TOMBOL TAMBAH PASIEN ADA DI SINI --- */}
        <AddPasienDialog />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            {/* --- HEADER TABEL DIUBAH --- */}
            <TableRow>
              <TableHead>Nama Pasien</TableHead>
              <TableHead>Durasi Terakhir (Jam)</TableHead>
              <TableHead>Kualitas Terakhir</TableHead>
              <TableHead>Status Tidur</TableHead>
              <TableHead>Jumlah Catatan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dataTabel.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  Belum ada pasien terdaftar.
                </TableCell>
              </TableRow>
            )}
            {dataTabel.map((pasien) => (
              <TableRow key={pasien.id}>
                <TableCell className="font-medium">
                  {/* Link ini sekarang akan ke halaman detail tidur */}
                  <Link
                    href={`/dashboard-dokter/pasien/${pasien.id}`}
                    className="text-violet-600 hover:text-violet-800 hover:underline"
                  >
                    {pasien.nama}
                  </Link>
                </TableCell>
                {/* --- DATA SEL DIUBAH --- */}
                <TableCell>{pasien.durasiTerbaru ?? 'N/A'}</TableCell>
                <TableCell>
                  <Badge variant={pasien.kualitasTerbaru === 'Buruk' ? 'destructive' : 'secondary'}>
                    {pasien.kualitasTerbaru ?? 'N/A'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={pasien.status.variant}>
                    {pasien.status.text}
                  </Badge>
                </TableCell>
                <TableCell>{pasien.jumlahCatatan}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}