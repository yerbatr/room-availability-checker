import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-stone-100">
        <Icon className="h-6 w-6 text-stone-500" />
      </div>
      <p className="text-base font-medium text-stone-800">{title}</p>
      <p className="mt-2 max-w-sm text-sm leading-5 text-stone-600">{description}</p>
      {action}
    </div>
  );
}
