import { CheckCircle, XCircle } from 'lucide-react';
import type { AvailabilityResult } from '@/lib/bookingRules';

export function ResultBanner({ status, message }: { status: AvailabilityResult['status']; message: string }) {
  const available = status === 'available';

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 ${
        available
          ? 'border-emerald-200 bg-emerald-50'
          : 'border-red-200 bg-red-50'
      }`}
    >
      {available ? (
        <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-700" />
      ) : (
        <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-700" />
      )}
      <div>
        <p className={`text-sm font-medium ${available ? 'text-emerald-900' : 'text-red-900'}`}>
          {available ? 'Available' : 'Unavailable'}
        </p>
        <p className={`mt-1 text-sm leading-5 ${available ? 'text-emerald-800' : 'text-red-800'}`}>
          {message}
        </p>
      </div>
    </div>
  );
}
