import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { apiClient, extractErrorMessage } from '../api/client';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PAKISTAN_AREAS, PAKISTAN_CITIES } from '../utils/format';

export function SettingsPage() {
  const { user, refreshMe, setLang } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || 'Karachi',
      area: user?.area || 'DHA Phase 6',
      address: user?.address || '',
      language: user?.language || 'en',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || 'Karachi',
        area: user.area || 'DHA Phase 6',
        address: user.address || '',
        language: user.language || 'en',
      });
    }
  }, [user, reset]);

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      await apiClient.patch('/auth/profile', values);
      setLang(values.language);
      await refreshMe();
      showToast('Profile Updated', 'Your contact and area preferences are saved.', 'success');
    } catch (err) {
      showToast('Update failed', extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Account Settings"
      subtitle="Manage your contact details, city/area defaults, and preferred language"
    >
      <div className="max-w-2xl bg-white rounded-2xl p-6 border border-[#ECECF4]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Full Name</label>
              <input
                type="text"
                {...register('name', { required: true })}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">
                Phone Number
              </label>
              <input
                type="text"
                {...register('phone')}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">City</label>
              <select
                {...register('city')}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Area</label>
              <select
                {...register('area')}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              >
                {PAKISTAN_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Language</label>
              <select
                {...register('language')}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              >
                <option value="en">English</option>
                <option value="ur">اردو (Urdu)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#030229] mb-1">
              Default Address
            </label>
            <input
              type="text"
              {...register('address')}
              className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
