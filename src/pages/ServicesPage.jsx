import { MapPin, Search, Star, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { bookingsApi, reviewsApi, servicesApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { Pagination } from '../components/Pagination';
import { VerificationBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useRealtimePolling } from '../context/PollingContext';
import { useToast } from '../context/ToastContext';
import {
  formatDateTime,
  formatPKR,
  PAKISTAN_AREAS,
  PAKISTAN_CITIES,
  SERVICE_CATEGORIES,
  TIME_SLOTS,
} from '../utils/format';

export function ServicesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { triggerImmediatePoll } = useRealtimePolling();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    pages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [area, setArea] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);

  const [selectedService, setSelectedService] = useState(null);
  const [serviceReviews, setServiceReviews] = useState([]);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openBookingModal = useCallback(
    async (svc) => {
      setSelectedService(svc);
      const tomorrow = new Date(Date.now() + 86400 * 1000).toISOString().slice(0, 10);
      reset({
        scheduledDate: tomorrow,
        timeSlot: svc.providerProfile?.availability?.slots?.[0] || TIME_SLOTS[0],
        city: svc.city || user?.city || 'Karachi',
        area: svc.area || user?.area || 'DHA Phase 6',
        address: user?.address || '',
        notes: '',
      });
      try {
        const revs = await reviewsApi.list({ serviceId: svc._id });
        setServiceReviews(revs);
      } catch {
        setServiceReviews([]);
      }
    },
    [reset, user]
  );

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await servicesApi.list({
        page,
        limit: 9,
        search: search || undefined,
        category: category === 'All' ? undefined : category,
        area: area === 'All' ? undefined : area,
        verifiedOnly: verifiedOnly ? 'true' : undefined,
        sort,
      });
      setServices(res.services);
      setPagination(res.pagination);
    } catch (err) {
      showToast('Failed to load services', extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, area, verifiedOnly, sort, showToast]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  useEffect(() => {
    const bookId = searchParams.get('book');
    if (bookId && services.length > 0 && !selectedService) {
      const match = services.find((s) => s._id === bookId);
      if (match) openBookingModal(match);
    }
  }, [searchParams, services, selectedService, openBookingModal]);

  const closeModal = () => {
    setSelectedService(null);
    if (searchParams.has('book')) {
      searchParams.delete('book');
      setSearchParams(searchParams);
    }
  };

  const handleBookSubmit = async (values) => {
    if (!selectedService) return;
    setBookingSubmitting(true);
    try {
      const created = await bookingsApi.create({
        serviceId: selectedService._id,
        ...values,
      });
      showToast(
        'Booking Created',
        `${created.trackingNumber} scheduled for ${created.scheduledDate}.`,
        'success'
      );
      triggerImmediatePoll();
      closeModal();
      navigate('/bookings');
    } catch (err) {
      showToast('Booking failed', extractErrorMessage(err), 'error');
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Service Marketplace"
      subtitle="Explore verified Pakistani household, health, errands, and tutoring specialists"
    >
      <div className="bg-white rounded-2xl p-4 border border-[#ECECF4] mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#8F92A1] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search AC repair, physiotherapy, tutoring, area..."
              className="w-full rounded-xl bg-[#F4F5F7] pl-10 pr-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
            />
          </div>

          <select
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setPage(1);
            }}
            className="rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
          >
            <option value="All">All Areas</option>
            {PAKISTAN_AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#030229] cursor-pointer px-3 py-2.5 rounded-xl bg-[#F4F5F7]">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked);
                setPage(1);
              }}
              className="accent-[#605BFF] rounded"
            />
            <span>Verified Only</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#605BFF] text-white shadow-sm'
                  : 'bg-[#F4F5F7] text-[#6B7280] hover:text-[#030229]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-56 rounded-2xl bg-white animate-pulse border border-[#ECECF4]"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#ECECF4]">
          <p className="text-base font-semibold text-[#030229]">No matching services found</p>
          <p className="text-xs text-[#6B7280] mt-1">
            Try clearing filters or switching area to All Areas.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {services.map((svc) => (
              <div
                key={svc._id}
                className="bg-white rounded-2xl p-6 border border-[#ECECF4] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                    <span className="font-medium text-[#605BFF]">{svc.category}</span>
                    {svc.providerProfile && (
                      <VerificationBadge status={svc.providerProfile.verificationStatus} />
                    )}
                  </div>

                  <h3 className="text-base font-bold text-[#030229] leading-snug">{svc.title}</h3>
                  <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                    {svc.description}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-[#6B7280] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#605BFF]" />
                      {svc.area}, {svc.city}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                      {svc.ratingAverage ? svc.ratingAverage.toFixed(1) : 'New'} ({svc.reviewCount})
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F0F1F6] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#6B7280] truncate max-w-[150px]">
                      {svc.providerProfile?.businessName || svc.provider?.name}
                    </p>
                    <p className="text-base font-bold text-[#030229] tabular-nums">
                      {formatPKR(svc.price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBookingModal(svc)}
                    className="px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {user?.role === 'customer' ? 'Book Service' : 'View Details'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#605BFF]">
                  {selectedService.category} · {selectedService.providerProfile?.businessName}
                </p>
                <h2 className="text-lg font-bold text-[#030229] mt-0.5">
                  {selectedService.title}
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">
                  {formatPKR(selectedService.price)} · {selectedService.durationMinutes} mins ·{' '}
                  Available Days:{' '}
                  {selectedService.providerProfile?.availability?.days.join(', ') || 'Mon–Sat'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#030229] hover:bg-[#F4F5F7]"
                aria-label="Close booking modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {user?.role === 'customer' ? (
              <form onSubmit={handleSubmit(handleBookSubmit)} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#030229] mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      {...register('scheduledDate', { required: 'Date is required' })}
                      className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                    />
                    {errors.scheduledDate && (
                      <p className="text-xs text-[#DC2626] mt-1">{errors.scheduledDate.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#030229] mb-1">
                      Time Slot
                    </label>
                    <select
                      {...register('timeSlot', { required: 'Slot is required' })}
                      className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                    >
                      {(selectedService.providerProfile?.availability?.slots.length
                        ? selectedService.providerProfile.availability.slots
                        : TIME_SLOTS
                      ).map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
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
                    Street Address
                  </label>
                  <input
                    type="text"
                    placeholder="House #, Street, Sector / Phase"
                    {...register('address', {
                      required: 'Street address is required',
                      minLength: { value: 5, message: 'Enter complete address' },
                    })}
                    className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                  />
                  {errors.address && (
                    <p className="text-xs text-[#DC2626] mt-1">{errors.address.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#030229] mb-1">
                    Instructions for Specialist (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Gate instructions, unit model, or symptoms..."
                    {...register('notes')}
                    className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 rounded-xl bg-[#F4F5F7] text-xs font-semibold text-[#030229]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={bookingSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
                  >
                    {bookingSubmitting
                      ? 'Confirming...'
                      : `Confirm Booking (${formatPKR(selectedService.price)})`}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-xl bg-[#F7F7FB] p-3.5 text-xs text-[#4B5563] space-y-1">
                <p className="font-semibold text-[#030229]">Customer Account Required to Book</p>
                <p>
                  You are signed in as <span className="capitalize font-semibold">{user?.role}</span>.
                  To test booking a service, sign in or create a Customer account (e.g.
                  ayesha.khan@sahulat.pk).
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-[#F0F1F6]">
              <h3 className="text-xs font-bold text-[#030229] mb-2">
                Recent Customer Reviews ({serviceReviews.length})
              </h3>
              {serviceReviews.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No reviews submitted yet.</p>
              ) : (
                <div className="space-y-2">
                  {serviceReviews.slice(0, 3).map((rev) => (
                    <div key={rev._id} className="rounded-xl bg-[#F7F7FB] p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#030229]">
                          {rev.customer?.name || 'Customer'}
                        </span>
                        <span className="text-[#F59E0B] font-bold">★ {rev.rating}/5</span>
                      </div>
                      {rev.comment && <p className="text-[#4B5563] mt-1">{rev.comment}</p>}
                      <p className="text-[10px] text-[#6B7280] mt-1">
                        {formatDateTime(rev.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
