import { createClient } from '@/utils/server';
import { notFound, redirect } from 'next/navigation';
// --- GANTI IMPORT DARI GLUKOSA KE TIDUR ---
import { SleepDisplay, type SleepEntry } from '@/components/sleep/sleep-display'; // <-- Import Tipe juga
import { SleepHistoryCard } from '@/components/sleep/sleep-card'; // <-- IMPORT BARU
import { ArrowLeft, User, Mail, Bed } from 'lucide-react'; // <-- Tambah ikon Bed
import Link from 'next/link';
import { Button } from '@/components/ui/button'; // <-- Tambah import Button


interface PatientDetailPageProps {
  params: { id: string };
}

// Fungsi validasi UUID
function isValidUUID(uuid: string) {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// Halaman ini menerima 'params' dari URL, yang berisi ID pasien
export default async function PasienDetailPage({
  params,
}: PatientDetailPageProps) {
  const { id: pasienId } = await params;

  if (!isValidUUID(pasienId)) {
    console.error("Invalid UUID:", pasienId);
    notFound();
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');


  // 1. Ambil data profil pasien
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', pasienId)
    .single();

  // --- KUEI DIUBAH UNTUK MENGAMBIL 'sleep_entries' ---
  const { data: sleepEntries, error: entriesError } = await supabase
    .from('sleep_entries')
    .select('*')
    .eq('user_id', pasienId)
    .order('created_at', { ascending: false });

  if (profileError || entriesError) {
    return <p>Gagal memuat data: {profileError?.message || entriesError?.message}</p>;
  }

  // Kita pakaikan Tipe data agar aman
  const entries: SleepEntry[] = sleepEntries || [];

  return (
    <div className="flex flex-col h-full">
      {/* Tombol Kembali & Info Pasien */}
      <div className="flex justify-between items-center mb-6">
        <Link href="/dashboard-dokter/pasien">
          <Button variant="outline" className="text-violet-600 border-violet-600">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke List Pasien
          </Button>
        </Link>
        
        <div className="p-4 bg-white shadow rounded-lg flex-1 ml-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <User className="h-7 w-7 text-violet-600" />
            {profile?.full_name || 'Detail Pasien'}
          </h1>
        </div>
      </div>

      {/* --- TAMPILKAN RIWAYAT & GRAFIK (LAYOUT 50/50) --- */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 flex-1">
        
        {/* --- KOLOM KIRI (Grafik Saja) --- */}
        <div className="flex flex-col gap-6">
           <div className="flex items-center gap-2 text-xl font-semibold text-gray-700">
             <Bed className="h-6 w-6 text-violet-600" />
             Grafik Durasi Tidur
           </div>
          <SleepDisplay data={entries} />
        </div>

        {/* --- KOLOM KANAN (Riwayat Tidur Scrollable) --- */}
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            Riwayat Catatan Tidur
          </h2>
          
          {/* Kontainer Scrollable */}
          <div className="h-[calc(100vh-12rem)] overflow-y-auto space-y-4 pr-2">
            {entries.length === 0 ? (
              <div className="flex items-center justify-center h-40 p-4 text-center bg-white rounded-lg shadow">
                <p className="text-gray-500">Pasien ini belum memiliki data tidur.</p>
              </div>
            ) : (
              // Me-render Card untuk setiap entri
              entries.map((entry) => (
                <SleepHistoryCard key={entry.id} entry={entry} />
              ))
            )}
          </div>
        </div>

      </main>
    </div>
  );
}