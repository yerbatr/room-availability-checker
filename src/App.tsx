import { useRef, useState } from 'react';
import { AlertCircle, Building2, ChevronDown, Clock, MapPin, MessageSquareText, SearchX, Users } from 'lucide-react';
import {
  evaluateAvailability,
  getDurationHint,
  minutesToTime,
  timeToMinutes,
  validateBookingRequest,
  type Booking,
  type ValidationError,
} from '@/lib/bookingRules';
import {
  createInvalidRequestInput,
  EXPLANATION_FALLBACK_MESSAGE,
  generateExplanation,
  type ExplanationInput,
  type ExplanationResult,
} from '@/lib/explanationAdapter';
import { EQUIPMENT_OPTIONS, ROOMS, type EquipmentItem } from '@/data/rooms';
import { filterRoomsForAttendeeInput, keepSelectedRoomId, parseAttendees } from '@/lib/roomFilters';
import {
  canEvaluateAvailability,
  canShowExplanation,
  findExplanationConflict,
  createRequestTokenTracker,
  resetCheckStateAfterFilterChange,
} from '@/lib/checkFlow';
import { DayTimeline } from '@/components/DayTimeline';
import { EmptyState } from '@/components/EmptyState';
import { FieldError } from '@/components/FieldError';
import { FIELD_LABEL_CLASS, fieldInputClass } from '@/components/formStyles';
import { ResultBanner } from '@/components/ResultBanner';
import { RoomFilters } from '@/components/RoomFilters';

const CURRENT_TIME = 8 * 60 + 30; // 08:30

export default function App() {
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [attendeesInput, setAttendeesInput] = useState('');
  const [requiredEquipment, setRequiredEquipment] = useState<EquipmentItem[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [checked, setChecked] = useState(false);
  const [explanation, setExplanation] = useState<ExplanationResult | null>(null);
  const [explanationError, setExplanationError] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);
  const explanationTokens = useRef(createRequestTokenTracker());

  const attendees = parseAttendees(attendeesInput);
  const visibleRooms = filterRoomsForAttendeeInput(ROOMS, attendeesInput, requiredEquipment);
  const selectedRoom = visibleRooms.find(r => r.id === selectedRoomId) ?? null;

  const startMinutes = startTime ? timeToMinutes(startTime) : null;
  const endMinutes = endTime ? timeToMinutes(endTime) : null;
  const durationHint = startMinutes !== null && endMinutes !== null
    ? getDurationHint(startMinutes, endMinutes)
    : null;

  const outcome = canEvaluateAvailability(checked, errors.length) && selectedRoom && startMinutes !== null && endMinutes !== null
    ? evaluateAvailability(selectedRoom, { start: startMinutes, end: endMinutes })
    : null;

  function findConflictBooking(room: typeof selectedRoom, start: number, end: number): Booking | undefined {
    return findExplanationConflict(room, outcome?.status, start, end);
  }

  function buildExplanationInput(): ExplanationInput {
    if (errors.length > 0 || !selectedRoom || startMinutes === null || endMinutes === null) {
      return createInvalidRequestInput(errors, selectedRoom);
    }

    const conflict = outcome?.status === 'unavailable' && !selectedRoom.blocked
      ? findConflictBooking(selectedRoom, startMinutes, endMinutes)
      : undefined;

    return {
      roomId: selectedRoom.id,
      roomName: selectedRoom.name,
      status: outcome?.status,
      startMinutes,
      endMinutes,
      blocked: selectedRoom.blocked,
      blockedReason: selectedRoom.blocked ? selectedRoom.blockedReason ?? null : null,
      conflict: conflict ? { label: conflict.label, start: conflict.start, end: conflict.end } : null,
    };
  }

  async function handleExplain() {
    const requestId = explanationTokens.current.nextRequest();
    setExplaining(true);
    setExplanationError(null);
    try {
      const result = await generateExplanation(buildExplanationInput());
      if (!explanationTokens.current.isCurrent(requestId)) return;
      setExplanation(result);
    } catch {
      if (!explanationTokens.current.isCurrent(requestId)) return;
      setExplanation(null);
      setExplanationError(EXPLANATION_FALLBACK_MESSAGE);
    } finally {
      if (explanationTokens.current.isCurrent(requestId)) {
        setExplaining(false);
      }
    }
  }

  function clearExplanation() {
    explanationTokens.current.invalidate();
    setExplanation(null);
    setExplanationError(null);
    setExplaining(false);
  }

  const roomError = errors.find(e => e.field === 'general')?.message ?? null;
  const startError = errors.find(e => e.field === 'start')?.message ?? null;
  const endError = errors.find(e => e.field === 'end')?.message ?? null;

  function applyFilters(nextAttendees: string, nextEquipment: EquipmentItem[]) {
    const nextVisible = filterRoomsForAttendeeInput(ROOMS, nextAttendees, nextEquipment);
    const nextCheckState = resetCheckStateAfterFilterChange({ checked, errors });
    setSelectedRoomId(keepSelectedRoomId(selectedRoomId, nextVisible));
    setChecked(nextCheckState.checked);
    setErrors(nextCheckState.errors);
    clearExplanation();
    setAttendeesInput(nextAttendees);
    setRequiredEquipment(nextEquipment);
  }

  function handleToggleEquipment(item: EquipmentItem) {
    const next = requiredEquipment.includes(item)
      ? requiredEquipment.filter(i => i !== item)
      : [...requiredEquipment, item];
    applyFilters(attendeesInput, next);
  }

  function handleClearFilters() {
    applyFilters('', []);
  }

  function handleCheck() {
    const newErrors = validateBookingRequest(
      { roomSelected: Boolean(selectedRoom), startTime, endTime },
      CURRENT_TIME
    );
    setErrors(newErrors);
    setChecked(true);
    clearExplanation();
  }

  function canExplain(): boolean {
    return checked && canShowExplanation(outcome !== null, checked ? errors.length : 0);
  }

  function handleReset() {
    setSelectedRoomId('');
    setStartTime('');
    setEndTime('');
    setAttendeesInput('');
    setRequiredEquipment([]);
    setErrors([]);
    setChecked(false);
    clearExplanation();
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-stone-50 text-stone-900">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <Building2 className="h-5 w-5 flex-shrink-0 text-blue-700" />
          <div>
            <h1 className="text-base font-medium leading-5 text-stone-900 sm:text-lg">
              Smart Campus Room Availability
            </h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
              <Clock className="h-4 w-4 text-stone-500" />
              Current time <span className="font-mono tabular-nums text-stone-800">{minutesToTime(CURRENT_TIME)}</span>
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:grid-cols-5">
        {/* Checker Panel */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-stone-200 bg-stone-50 px-5 py-4">
            <h2 className="text-lg font-medium text-stone-900">Check availability</h2>
            <p className="mt-1 text-sm text-stone-600">Select a room and enter a time interval</p>
          </div>

          <div className="space-y-6 p-4 sm:p-5">
            <RoomFilters
              attendeesInput={attendeesInput}
              attendeesError={attendees.error}
              equipmentOptions={EQUIPMENT_OPTIONS}
              selectedEquipment={requiredEquipment}
              matchCount={visibleRooms.length}
              totalCount={ROOMS.length}
              onAttendeesChange={value => applyFilters(value, requiredEquipment)}
              onToggleEquipment={handleToggleEquipment}
              onClear={handleClearFilters}
            />

            {/* Room selector */}
            <div>
              <label htmlFor="room-select" className={FIELD_LABEL_CLASS}>
                Room
              </label>
              <div className="relative">
                <select
                  id="room-select"
                  value={selectedRoomId}
                  disabled={visibleRooms.length === 0}
                  onChange={e => {
                    const roomId = e.target.value;
                    setSelectedRoomId(roomId);
                    setErrors(checked
                      ? validateBookingRequest({ roomSelected: Boolean(roomId), startTime, endTime }, CURRENT_TIME)
                      : []);
                    clearExplanation();
                  }}
                  className={`${fieldInputClass(Boolean(roomError))} appearance-none pr-8`}
                >
                  <option value="">{visibleRooms.length === 0 ? '-- No matching rooms --' : '-- Select a room --'}</option>
                  {visibleRooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} {r.blocked ? '(Blocked)' : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
              </div>
              {roomError && <FieldError message={roomError} />}
            </div>

            {/* Time inputs */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="start-time" className={FIELD_LABEL_CLASS}>
                  Start time
                </label>
                <input
                  id="start-time"
                  type="time"
                  value={startTime}
                  onChange={e => { setStartTime(e.target.value); setChecked(false); setErrors([]); clearExplanation(); }}
                  className={fieldInputClass(Boolean(startError))}
                />
                {startError && <FieldError message={startError} />}
              </div>
              <div className="min-w-0">
                <label htmlFor="end-time" className={FIELD_LABEL_CLASS}>
                  End time
                </label>
                <input
                  id="end-time"
                  type="time"
                  value={endTime === '24:00' ? '' : endTime}
                  disabled={endTime === '24:00'}
                  onChange={e => { setEndTime(e.target.value); setChecked(false); setErrors([]); clearExplanation(); }}
                  className={fieldInputClass(Boolean(endError))}
                />
                <button
                  type="button"
                  aria-label="Use 24:00 as the end time"
                  aria-pressed={endTime === '24:00'}
                  onClick={() => {
                    setEndTime(endTime === '24:00' ? '' : '24:00');
                    setChecked(false);
                    setErrors([]);
                    clearExplanation();
                  }}
                  className={`mt-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${endTime === '24:00' ? 'border-blue-700 bg-blue-700 text-white' : 'border-stone-300 bg-white text-stone-700 hover:border-blue-500 hover:text-blue-800'}`}
                >
                  {endTime === '24:00' ? 'End of day · 24:00' : 'Set to 24:00'}
                </button>
                {endError && <FieldError message={endError} />}
              </div>
            </div>

            {/* Duration hint */}
            {durationHint !== null && (
              <p className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-600">
                <Clock className="h-4 w-4 text-stone-500" />
                Duration <span className="font-mono tabular-nums font-medium text-stone-800">{durationHint} min</span>
              </p>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={handleCheck}
                className="min-h-11 flex-1 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 active:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                Check availability
              </button>
              <button
                onClick={handleReset}
                className="min-h-11 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                Reset
              </button>
            </div>

            {/* Result */}
            {outcome && <ResultBanner status={outcome.status} message={outcome.message} />}

            {/* Explain availability */}
            {canExplain() && (
              <div className="space-y-3">
                <button
                  onClick={handleExplain}
                  disabled={explaining}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white py-2.5 text-sm font-medium text-blue-800 transition-colors hover:bg-blue-50 active:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  <MessageSquareText className="h-4 w-4" />
                  {explaining ? 'Generating explanation…' : 'Explain Availability'}
                </button>

                {explanation && (
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <p className="flex items-center gap-2 text-sm font-medium text-stone-800">
                      <MessageSquareText className="h-4 w-4 text-blue-700" />
                      Explanation
                    </p>
                    <p className="mt-2 text-sm leading-5 text-stone-700">{explanation.explanation}</p>
                    <p className="mt-3 font-mono text-xs tabular-nums text-stone-500">
                      Reason: {explanation.reasonCode}
                    </p>
                  </div>
                )}

                {explanationError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm leading-5 text-amber-900">{explanationError}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Room Details Panel */}
        <section className="min-w-0 space-y-5 lg:col-span-3">
          {selectedRoom ? (
            <>
              {/* Room info card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-medium text-stone-900">{selectedRoom.name}</h3>
                    <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
                      <MapPin className="h-4 w-4 text-stone-500" />
                      {selectedRoom.building}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="flex items-center gap-2 text-sm text-stone-600">
                      <Users className="h-4 w-4 text-stone-500" />
                      Capacity <span className="font-mono tabular-nums text-stone-800">{selectedRoom.capacity}</span>
                    </span>
                    {selectedRoom.blocked ? (
                      <span className="flex items-center gap-2 text-sm font-medium text-red-800">
                        <span className="h-2 w-2 rounded-full bg-red-600" aria-hidden="true" />
                        Blocked
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 text-sm text-stone-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                        Available for checking
                      </span>
                    )}
                  </div>
                </div>
                {selectedRoom.blocked && selectedRoom.blockedReason && (
                  <p className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-5 text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    {selectedRoom.blockedReason}
                  </p>
                )}
              </div>

              {/* Timeline */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h4 className="mb-4 text-base font-medium text-stone-800">
                  Today's schedule
                </h4>
                <DayTimeline
                  bookings={selectedRoom.bookings}
                  currentTime={CURRENT_TIME}
                  checkStart={checked ? startMinutes : null}
                  checkEnd={checked ? endMinutes : null}
                  checkResult={outcome?.status ?? null}
                />
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-stone-600">
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-sm bg-blue-500/80" /> Existing booking
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" /> Your slot (available)
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-sm bg-red-500" /> Your slot (conflict)
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-3 w-0.5 bg-amber-600" /> Current time
                  </span>
                </div>
              </div>

              {/* Booking list */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h4 className="mb-3 text-base font-medium text-stone-800">
                  Booked slots
                </h4>
                {selectedRoom.bookings.length === 0 ? (
                  <p className="text-sm text-stone-600">No bookings today</p>
                ) : (
                  <ul className="divide-y divide-stone-200">
                    {selectedRoom.bookings.map((b, i) => (
                      <li key={i} className="flex items-center justify-between gap-4 py-3 first:pt-2 last:pb-0">
                        <span className="text-sm font-medium text-stone-800">{b.label}</span>
                        <span className="flex-shrink-0 font-mono text-sm tabular-nums text-stone-600">
                          {minutesToTime(b.start)} – {minutesToTime(b.end)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : visibleRooms.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No rooms match your requirements"
              description="Try a lower attendee count or fewer equipment items."
              action={
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 text-sm font-medium text-blue-800 transition-colors hover:text-blue-900"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={Building2}
              title="No room selected"
              description="Choose a room from the list to see its schedule and check availability."
            />
          )}
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white py-4 text-center text-sm text-stone-600">
        Smart Campus &mdash; Room Availability Prototype &mdash; Data is fictional and for demonstration only
      </footer>
    </div>
  );
}
