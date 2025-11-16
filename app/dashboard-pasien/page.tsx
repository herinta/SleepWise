import { redirect } from 'next/navigation';
import { Bed } from 'lucide-react';
import { createClient } from '@/utils/server';
import { SleepDisplay } from '@/components/sleep/sleep-display'; // <-- Ini sekarang HANYA grafik
import { SleepForm } from '@/components/sleep/sleep-form';
import { SleepHistoryCard } from '@/components/sleep/sleep-card'; // <-- Komponen BARU
import { type SleepEntry } from '@/components/sleep/sleep-display'; // <-- Kita pinjam tipe datanya

export default async function SleepDashboard() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const { data: sleepEntries, error } = await supabase
    .from('sleep_entries')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching sleep data:', error);
  }

  const entries: SleepEntry[] = sleepEntries || [];

  return (
    <div className="min-h-screen bg-muted/40 p-4 md:p-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Bed className="text-violet-600" />
          Dashboard Tidur
        </h1>
        <p className="text-lg text-gray-600">
          Selamat datang, {profile?.full_name || 'Pasien'}!
        </p>
      </header>
      
      {/* --- LAYOUT 2 KOLOM BARU (KIRI & KANAN) --- */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        
        {/* --- KOLOM KIRI (Grafik & Form) --- */}
        <div className="flex flex-col gap-6">
          {/* 1. Grafik */}
          <SleepDisplay data={entries} />
          
          {/* 2. Form Input */}
          <SleepForm />
        </div>

        {/* --- KOLOM KANAN (Riwayat Tidur Scrollable) --- */}
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Riwayat Tidur</h2>
          
          {/* Kontainer Scrollable */}
          <div className="h-[calc(100vh-12rem)] overflow-y-auto space-y-4 pr-2">
            {entries.length === 0 ? (
              <div className="flex items-center justify-center h-40 p-4 text-center bg-white rounded-lg shadow">
                <p className="text-gray-500">Belum ada data tidur. <br /> Mulai catat di form sebelah kiri.</p>
              </div>
            ) : (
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