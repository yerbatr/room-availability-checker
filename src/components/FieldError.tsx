import { AlertCircle } from 'lucide-react';

export function FieldError({ message }: { message: string }) {
  return (
    <p className="mt-2 flex items-start gap-2 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
      {message}
    </p>
  );
}
