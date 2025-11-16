'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Bed } from 'lucide-react';

// Tipe data dari Supabase (sesuaikan dengan tabel 'sleep_entries')
// Kita 'export' agar bisa dipakai di page.tsx
export type SleepEntry = {
  id: number;
  created_at: string;
  sleep_time: string | null;
  wake_time: string | null;
  quality: string | null;
  total_hours: number | null;
  analysis_result: string | null;
};

// Fungsi helper untuk format tanggal
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
};

export function SleepDisplay({ data }: { data: SleepEntry[] }) {
  // Format data untuk grafik
  const chartData = data
    .map((entry) => ({
      name: formatDate(entry.created_at),
      'Jam Tidur': entry.total_hours,
    }))
    .reverse(); // Balik agar data terbaru di kanan

  return (
    <div className="space-y-6">
      {/* 1. Grafik Durasi Tidur */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bed className="text-violet-500" />
            Grafik Durasi Tidur (Jam)
          </CardTitle>
          <CardDescription>Tren durasi tidur Anda dari waktu ke waktu.</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} domain={[0, 12]}/>
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="Jam Tidur"
                  stroke="#8b5cf6" // Warna ungu
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* --- BAGIAN TABEL RIWAYAT DIHAPUS DARI SINI --- */}
    </div>
  );
}