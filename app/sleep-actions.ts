'use server';

// Impor yang dibutuhkan untuk file ini
import { createClient as createServerClient } from '@/utils/server'; 
import { GoogleGenerativeAI } from '@google/generative-ai';
import { revalidatePath } from 'next/cache';

// Inisialisasi Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Tipe untuk state form (kita definisikan lagi di sini)
export type FormState = {
  message: string;
  success: boolean;
};

// --- FUNGSI HELPER UNTUK ANALISIS TIDUR ---
async function analyzeSleep(
  sleepTime: string, 
  wakeTime: string, 
  totalHours: number, 
  quality: string
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const prompt = `Analisis data tidur pasien:
    - Jam Tidur: ${sleepTime}
    - Jam Bangun: ${wakeTime}
    - Total Durasi: ${totalHours} jam
    - Kualitas: ${quality}
    
    Berikan kesimpulan kesehatan (Misal: "Sangat Baik", "Cukup", "Buruk")
    diikuti dengan satu kalimat saran praktis berdasarkan 4 data tersebut.
    Fokus pada keteraturan (jam biologis) dan durasi.
    
    Contoh (Baik): "Sangat Baik. Tidur ${totalHours} jam dari ${sleepTime} sangat ideal untuk pemulihan."
    Contoh (Buruk): "Buruk. Durasi ${totalHours} jam cukup, tapi tidur di jam ${sleepTime} (siang hari) dapat mengganggu metabolisme Anda."`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error Analisis Gemini (Sleep):', error);
    return 'Analisis tidak tersedia saat ini.';
  }
}

// --- SERVER ACTION BARU UNTUK SUBMIT TIDUR ---

export async function submitSleep(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  
  // 1. Autentikasi (Pola yang sama dengan submitGlucose)
  const accessToken = formData.get('access_token') as string;
  const refreshToken = formData.get('refresh_token') as string;

  if (!accessToken || !refreshToken) {
    return { message: 'Gagal: Token autentikasi tidak ditemukan.', success: false };
  }

  const supabase = await createServerClient();
  
  const { error: authError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (authError) {
    return { message: `Gagal autentikasi sesi: ${authError.message}`, success: false };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { message: 'Gagal: Sesi Anda tidak valid. Silakan login ulang.', success: false };
  }
  
  // 2. Ambil data form tidur
  const sleepTime = formData.get('sleep_time') as string; // Format 'HH:mm'
  const wakeTime = formData.get('wake_time') as string;   // Format 'HH:mm'
  const quality = formData.get('quality') as string;     // 'Baik', 'Cukup', 'Buruk'

  if (!sleepTime || !wakeTime || !quality) {
    return { message: 'Gagal: Data tidur tidak lengkap.', success: false };
  }

  // 3. Hitung durasi (total_hours)
  const [sleepH, sleepM] = sleepTime.split(':').map(Number);
  const [wakeH, wakeM] = wakeTime.split(':').map(Number);
  
  let sleepDate = new Date();
  sleepDate.setHours(sleepH, sleepM, 0, 0);
  
  let wakeDate = new Date();
  wakeDate.setHours(wakeH, wakeM, 0, 0);

  if (wakeDate <= sleepDate) {
    wakeDate.setDate(wakeDate.getDate() + 1);
  }
  
  const diffMs = wakeDate.getTime() - sleepDate.getTime();
  const totalHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(1));

  if (isNaN(totalHours) || totalHours <= 0 || totalHours > 24) {
    return { message: 'Gagal: Jam tidur atau bangun tidak valid.', success: false };
  }

  // 4. Panggil Gemini untuk analisis
  const analysisResult = await analyzeSleep(sleepTime, wakeTime, totalHours, quality);

  // 5. Simpan ke database 'sleep_entries'
  const { error: insertError } = await supabase.from('sleep_entries').insert({
    user_id: user.id,
    sleep_time: sleepTime,
    wake_time: wakeTime,
    quality: quality,
    total_hours: totalHours,
    analysis_result: analysisResult,
  });

  if (insertError) {
    return { message: `Gagal menyimpan data tidur: ${insertError.message}`, success: false };
  }

  // 6. Revalidasi path Halaman Tidur
  revalidatePath('/dashboard-tidur');
  return { message: 'Sukses! Data tidur telah ditambahkan.', success: true };
}