import { redirect } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Users, Bed, Clock } from 'lucide-react'; // <-- AlertTriangle sudah dihapus
import { createClient } from '@/utils/server';

// Fungsi helper untuk glukosa DIHAPUS
// const isBahayaGlukosa = (level: number) => level < 70 || level > 180;

// Fungsi helper untuk tidur
const isBahayaTidur = (hours: number | null, quality: string | null) => {
  if (hours === null || quality === null) return false;
  return hours < 6 || quality === 'Buruk';
};

const isJadwalTerbalik = (sleepTime: string | null) => {
  if (!sleepTime) return false;
  const jamTidur = parseInt(sleepTime.split(':')[0]);
  // Kita anggap "terbalik" jika tidur antara jam 3 pagi s/d 12 siang
  return jamTidur >= 3 && jamTidur < 12; 
};

export default async function DokterDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Ambil semua data pasien, HANYA data tidur terbaru
  const { data: patients, error } = await supabase
    .from('profiles')
    .select(`
      id,
      full_name,
      sleep_entries (
        total_hours,
        quality,
        sleep_time,
        created_at
      )
    `)
    .eq('role', 'pasien')
    .order('created_at', { referencedTable: 'sleep_entries', ascending: false }); // <-- Hanya order untuk tidur

  if (error) {
    console.error('Error fetching patients:', error);
    return <p>Gagal memuat data pasien: {error.message}</p>;
  }

  const totalPasien = patients.length;
  
  // Variabel hitungan
  let totalPasienBahayaTidur = 0;
  let totalPasienJadwalTerbalik = 0;

  patients.forEach(patient => {
    // 1. Kalkulasi Glukosa DIHAPUS

    // 2. Kalkulasi Tidur (Tetap ada)
    if (patient.sleep_entries && patient.sleep_entries.length > 0) {
      const tidurTerbaru = patient.sleep_entries[0];
      
      // Cek risiko durasi/kualitas
      if (isBahayaTidur(tidurTerbaru.total_hours, tidurTerbaru.quality)) {
        totalPasienBahayaTidur++;
      }
      
      // Cek risiko jadwal terbalik
      if (isJadwalTerbalik(tidurTerbaru.sleep_time)) {
        totalPasienJadwalTerbalik++;
      }
    }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard Analytics Tidur</h1>
      
      {/* Grid sekarang 3 kolom */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        
        {/* Card Total Pasien */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pasien
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPasien}</div>
            <p className="text-xs text-muted-foreground">
              Total pasien terdaftar di sistem
            </p>
          </CardContent>
        </Card>

        {/* --- CARD UNTUK TIDUR --- */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Berisiko (Tidur)
            </CardTitle>
            <Bed className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPasienBahayaTidur}</div>
            <p className="text-xs text-muted-foreground">
              Pasien tidur &lt;6 jam atau kualitas 'Buruk'
            </p>
          </CardContent>
        </Card>

        {/* --- CARD UNTUK JADWAL TIDUR --- */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Jadwal Tidur Terbalik
            </CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPasienJadwalTerbalik}</div>
            <p className="text-xs text-muted-foreground">
              Pasien yang tidur di atas jam 3 pagi
            </p>
          </CardContent>
        </Card>
        
      </div>

      {/* Bisa tambahkan grafik ringkasan gabungan di sini */}
    </div>
  );
}