import { Check, SlidersHorizontal } from 'lucide-react';
import type { EquipmentItem } from '@/data/rooms';
import { FieldError } from '@/components/FieldError';
import { FIELD_LABEL_CLASS, fieldInputClass } from '@/components/formStyles';

interface RoomFiltersProps {
  attendeesInput: string;
  attendeesError: string | null;
  equipmentOptions: readonly EquipmentItem[];
  selectedEquipment: EquipmentItem[];
  matchCount: number;
  totalCount: number;
  onAttendeesChange: (value: string) => void;
  onToggleEquipment: (item: EquipmentItem) => void;
  onClear: () => void;
}

export function RoomFilters({
  attendeesInput,
  attendeesError,
  equipmentOptions,
  selectedEquipment,
  matchCount,
  totalCount,
  onAttendeesChange,
  onToggleEquipment,
  onClear,
}: RoomFiltersProps) {
  const hasActiveFilters = attendeesInput.trim() !== '' || selectedEquipment.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-medium text-stone-700">
          <SlidersHorizontal className="h-4 w-4 text-stone-500" />
          Requirements
        </h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-medium text-blue-700 transition-colors hover:text-blue-800 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div>
        <label htmlFor="attendees" className={FIELD_LABEL_CLASS}>
          Attendees
        </label>
        <input
          id="attendees"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          placeholder="Any"
          value={attendeesInput}
          onChange={e => onAttendeesChange(e.target.value)}
          className={`${fieldInputClass(Boolean(attendeesError))} placeholder:text-stone-400`}
        />
        {attendeesError && <FieldError message={attendeesError} />}
      </div>

      <div>
        <p className={FIELD_LABEL_CLASS}>Equipment needed</p>
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map(item => {
            const pressed = selectedEquipment.includes(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={pressed}
                onClick={() => onToggleEquipment(item)}
                className={`flex min-h-9 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  pressed
                    ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                    : 'bg-white border-stone-300 text-stone-700 hover:border-blue-400 hover:text-blue-800'
                }`}
              >
                {pressed && <Check className="h-4 w-4" />}
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-sm text-stone-600">
        Showing <span className="tabular-nums font-medium text-stone-800">{matchCount}</span> of {totalCount} rooms
      </p>
    </div>
  );
}
