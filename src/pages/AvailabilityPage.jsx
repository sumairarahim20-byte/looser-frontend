import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { providersApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TIME_SLOTS, WEEK_DAYS } from '../utils/format';

export function AvailabilityPage() {
  const { setProviderProfile } = useAuth();
  const { showToast } = useToast();

  const [days, setDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [slots, setSlots] = useState([...TIME_SLOTS]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    providersApi
      .getMe()
      .then((p) => {
        if (p.availability) {
          setDays(p.availability.days);
          setSlots(p.availability.slots);
          setIsAvailable(p.availability.isAvailable);
        }
      })
      .catch((err) => showToast('Failed to load schedule', extractErrorMessage(err), 'error'));
  }, [showToast]);

  const toggleDay = (day) => {
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const toggleSlot = (slot) => {
    setSlots((prev) => (prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]));
  };

  const handleSave = async () => {
    if (days.length === 0 || slots.length === 0) {
      showToast('Incomplete schedule', 'Select at least one working day and one time slot.', 'error');
      return;
    }
    setSaving(true);
    try {
      const updated = await providersApi.updateAvailability({ days, slots, isAvailable });
      setProviderProfile(updated);
      showToast(
        'Schedule Saved',
        'Slot conflicts are automatically prevented during booking.',
        'success'
      );
    } catch (err) {
      showToast('Save failed', extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Availability Calendar"
      subtitle="Configure weekly working days & time windows — Sahulat prevents double-booked slots automatically"
    >
      <div className="max-w-3xl bg-white rounded-2xl p-6 border border-[#ECECF4] space-y-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F0F1F6]">
          <div>
            <h2 className="text-base font-bold text-[#030229]">Accepting New Bookings</h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Pause bookings anytime without deleting your service listings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAvailable((prev) => !prev)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              isAvailable ? 'bg-[#E9F9EE] text-[#15803D]' : 'bg-[#FEECEC] text-[#DC2626]'
            }`}
          >
            {isAvailable ? 'Active' : 'Paused'}
          </button>
        </div>

        <div>
          <h3 className="text-xs font-bold text-[#030229] mb-2.5">Working Days</h3>
          <div className="flex flex-wrap gap-2">
            {WEEK_DAYS.map((day) => {
              const active = days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    active ? 'bg-[#605BFF] text-white' : 'bg-[#F4F5F7] text-[#4B5563]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold text-[#030229] mb-2.5">Daily Time Slots</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TIME_SLOTS.map((slot) => {
              const active = slots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#F4F3FF] border-[#605BFF] text-[#605BFF]'
                      : 'bg-[#F7F7FB] border-transparent text-[#4B5563]'
                  }`}
                >
                  <span className="tabular-nums">{slot}</span>
                  {active && <Check className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
        >
          {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>
    </AppShell>
  );
}
