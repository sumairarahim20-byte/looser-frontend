import { Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { extractErrorMessage } from '../api/client';
import { servicesApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPKR, PAKISTAN_AREAS, PAKISTAN_CITIES } from '../utils/format';

export function MyServicesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      category: 'Home Services',
      city: user?.city || 'Karachi',
      area: user?.area || 'DHA Phase 6',
      price: 2000,
      durationMinutes: 60,
    },
  });

  const openModal = () => {
    reset({
      title: '',
      description: '',
      category: 'Home Services',
      city: user?.city || 'Karachi',
      area: user?.area || 'DHA Phase 6',
      price: 2000,
      durationMinutes: 60,
    });
    setModalOpen(true);
  };

  const loadMine = useCallback(async () => {
    setLoading(true);
    try {
      const list = await servicesApi.mine();
      setServices(list);
    } catch (err) {
      showToast('Failed to load listings', extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  const onCreate = async (values) => {
    setSubmitting(true);
    try {
      await servicesApi.create({
        ...values,
        price: Number(values.price),
        durationMinutes: Number(values.durationMinutes),
      });
      showToast('Service Listed', 'Your service is now live in the marketplace.', 'success');
      setModalOpen(false);
      reset();
      loadMine();
    } catch (err) {
      showToast('Could not create service', extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await servicesApi.remove(id);
      showToast('Service Removed', 'Listing removed from catalog.', 'info');
      loadMine();
    } catch (err) {
      showToast('Delete failed', extractErrorMessage(err), 'error');
    }
  };

  return (
    <AppShell
      title="My Services"
      subtitle="Create and manage the services households can book from your profile"
      headerActions={
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white animate-pulse border border-[#ECECF4]"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#ECECF4]">
          <p className="text-base font-semibold text-[#030229]">No services listed yet</p>
          <p className="text-xs text-[#6B7280] mt-1">
            Publish at least one service so households can schedule bookings with you.
          </p>
          <button
            type="button"
            onClick={openModal}
            className="mt-4 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold"
          >
            Create First Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="bg-white rounded-2xl p-6 border border-[#ECECF4] flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6B7280]">
                  <span className="font-semibold text-[#605BFF]">{svc.category}</span>
                  <span>
                    {svc.area}, {svc.city}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#030229] mt-2">{svc.title}</h3>
                <p className="text-xs text-[#4B5563] mt-1">{svc.description}</p>
              </div>
              <div className="pt-4 border-t border-[#F0F1F6] flex items-center justify-between">
                <span className="text-base font-bold text-[#030229] tabular-nums">
                  {formatPKR(svc.price)} · {svc.durationMinutes} mins
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(svc._id)}
                  title="Delete listing"
                  className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEECEC] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#030229]">Create Service Listing</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#030229]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onCreate)} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#030229] mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Split AC Gas Refill & Tune-Up"
                  {...register('title', {
                    required: 'Title is required',
                    minLength: { value: 3, message: 'Minimum 3 characters required' },
                  })}
                  className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                />
                {errors.title && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.title.message}</p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#030229] mb-1">
                    Category
                  </label>
                  <select
                    {...register('category')}
                    className="w-full rounded-xl bg-[#F4F5F7] px-3 py-2.5 text-sm text-[#030229]"
                  >
                    <option value="Home Services">Home Services</option>
                    <option value="Health & Wellness">Health &amp; Wellness</option>
                    <option value="Bills & Errands">Bills &amp; Errands</option>
                    <option value="Tutoring">Tutoring</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#030229] mb-1">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={100}
                    {...register('price', {
                      required: 'Price is required',
                      min: { value: 100, message: 'Minimum PKR 100' },
                    })}
                    className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                  />
                  {errors.price && (
                    <p className="text-xs text-[#DC2626] mt-1">{errors.price.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#030229] mb-1">
                    Duration
                  </label>
                  <select
                    {...register('durationMinutes')}
                    className="w-full rounded-xl bg-[#F4F5F7] px-3 py-2.5 text-sm text-[#030229]"
                  >
                    <option value={30}>30 mins</option>
                    <option value={60}>60 mins</option>
                    <option value={90}>90 mins</option>
                    <option value={120}>120 mins</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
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
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#030229] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe what is included in this service..."
                  {...register('description', {
                    required: 'Description is required',
                    minLength: { value: 5, message: 'Minimum 5 characters required' },
                  })}
                  className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                />
                {errors.description && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.description.message}</p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F5F7] text-xs font-semibold text-[#030229]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {submitting ? 'Publishing...' : 'Publish Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
