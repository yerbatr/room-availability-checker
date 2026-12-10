export const FIELD_LABEL_CLASS = 'mb-2 block text-sm font-medium text-stone-700';

export function fieldInputClass(hasError: boolean): string {
  return `w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-stone-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500 ${hasError ? 'border-red-400' : 'border-stone-300'}`;
}
