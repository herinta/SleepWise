// components/SleepForm.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/utils/client';
import { type Session } from '@supabase/supabase-js';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { submitSleep, type FormState } from '@/app/sleep-actions'; // <-- Impor dari file baru

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Loader2 } from 'lucide-react';

// Tombol terpisah untuk menunjukkan status pending
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-violet-600 hover:bg-violet-700"
    >
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Plus className="mr-2 h-4 w-4" />
      )}
      {pending ? 'Menganalisis...' : 'Simpan Catatan Tidur'}
    </Button>
  );
}

export function SleepForm() {
  const initialState: FormState = { message: '', success: false };
  const [state, formAction] = useActionState(submitSleep, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // State untuk sesi (untuk pola tanpa middleware)
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Ambil sesi login di sisi client
  useEffect(() => {
    const supabase = createClient();
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };
    getSession();
  }, []);

  // Reset form setelah sukses submit
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  if (loading) {
    return (
      <Card className="shadow-lg">
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Catat Data Tidur Harian</CardTitle>
        <CardDescription>
          Masukkan jam tidur, jam bangun, dan kualitas tidur Anda.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-4">
          
          {/* Kirim token rahasia untuk autentikasi */}
          {session ? (
            <>
              <input type="hidden" name="access_token" value={session.access_token} />
              <input type="hidden" name="refresh_token" value={session.refresh_token} />
            </>
          ) : (
            <p className="text-red-500">Sesi tidak ditemukan. Harap login ulang.</p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sleep-time">Jam Tidur</Label>
              <Input
                id="sleep-time"
                name="sleep_time"
                type="time"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wake-time">Jam Bangun</Label>
              <Input
                id="wake-time"
                name="wake_time"
                type="time"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="quality">Kualitas Tidur</Label>
            <Select name="quality" required>
              <SelectTrigger>
                <SelectValue placeholder="Bagaimana perasaan Anda?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Baik">Baik (Segar)</SelectItem>
                <SelectItem value="Cukup">Cukup (Biasa saja)</SelectItem>
                <SelectItem value="Buruk">Buruk (Masih lelah)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <SubmitButton />
          
          {state.message && (
            <p className={`text-sm ${state.success ? 'text-green-600' : 'text-red-600'}`}>
              {state.message}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}