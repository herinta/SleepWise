import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CalendarDays,
  Clock,
  Hourglass,
  Smile,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SleepEntry } from './sleep-display';

// Fungsi helper untuk format tanggal
const formatFullDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

// Fungsi helper untuk badge kualitas
const getQualityVariant = (quality: string | null) => {
  switch (quality) {
    case 'Baik':
      return 'default';
    case 'Cukup':
      return 'secondary';
    case 'Buruk':
      return 'destructive';
    default:
      return 'outline';
  }
};

export function SleepHistoryCard({ entry }: { entry: SleepEntry }) {
  return (
    <Card className="shadow-md transition-all hover:shadow-lg">
      <CardHeader>
        <CardDescription className="flex items-center gap-2 text-sm">
          <CalendarDays className="h-4 w-4" />
          {formatFullDate(entry.created_at)}
        </CardDescription>
        <CardTitle className="flex items-center justify-between">
          <span>{entry.total_hours || '0'} Jam Tidur</span>
          <Badge variant={getQualityVariant(entry.quality)}>
            {entry.quality || 'N/A'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-gray-500" />
          <span>{entry.sleep_time} - {entry.wake_time}</span>
        </div>
        <div className="flex items-center gap-2">
          {entry.quality === 'Baik' && <Smile className="h-4 w-4 text-gray-500" />}
          {entry.quality === 'Cukup' && <Zap className="h-4 w-4 text-gray-500" />}
          {entry.quality === 'Buruk' && <Hourglass className="h-4 w-4 text-gray-500" />}
          <span>Kualitas: {entry.quality}</span>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-2 p-4 bg-violet-50/50 rounded-b-lg">
        <div className="flex items-center gap-2 font-semibold text-violet-700">
          <Sparkles className="h-4 w-4" />
          Analisis Gemini
        </div>
        <p className="text-sm text-gray-700">
          {entry.analysis_result || 'Analisis tidak tersedia.'}
        </p>
      </CardFooter>
    </Card>
  );
}