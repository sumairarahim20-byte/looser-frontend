import { CheckCircle2, FileText, QrCode, Search, Star, Wallet, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { bookingsApi, paymentsApi, reviewsApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { Pagination } from '../components/Pagination';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useRealtimePolling } from '../context/PollingContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatPKR, PAKISTAN_AREAS } from '../utils/format';

const STATUS_TABS = [
  'All',
  'Requested',
  'Accepted',
  'On the way',
  'In Progress',
  'Completed',
  'Cancelled',
];

export function BookingsPage() {
  const { user, updateLocalWallet } = useAuth();
  const { lastEventTick, triggerImmediatePoll } = useRealtimePolling();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [activeBooking, setActiveBooking] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [acting, setActing] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadBookings = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await bookingsApi.list({
          page,
          limit: 10,
          status: statusFilter === 'All' ? undefined : statusFilter,
          area: areaFilter === 'All' ? undefined : areaFilter,
          search: search || undefined,
        });
        setBookings(res.bookings);
        setPagination(res.pagination);
        setActiveBooking((prev) =>
          prev ? res.bookings.find((b) => b._id === prev._id) || prev : null
        );
      } catch (err) {
        if (!silent) showToast('Failed to load bookings', extractErrorMessage(err), 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [page, statusFilter, areaFilter, search, showToast]
  );

  useEffect(() => {
    loadBookings(false);
  }, [loadBookings]);

  useEffect(() => {
    if (lastEventTick > 0) loadBookings(true);
  }, [lastEventTick, loadBookings]);

  const openDetails = (booking) => {
    setActiveBooking(booking);
    setStatusNote('');
    setIdempotencyKey(
      `pay-${booking._id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    );
  };

  const handleStatusUpdate = async (nextStatus) => {
    if (!activeBooking) return;
    setActing(true);
    try {
      const updated = await bookingsApi.updateStatus(activeBooking._id, nextStatus, statusNote);
      setActiveBooking(updated);
      setStatusNote('');
      showToast('Status Updated', `${updated.trackingNumber} is now ${nextStatus}.`, 'success');
      triggerImmediatePoll();
      loadBookings(true);
    } catch (err) {
      showToast('Cannot update status', extractErrorMessage(err), 'error');
    } finally {
      setActing(false);
    }
  };

  const handleWalletPay = async () => {
    if (!activeBooking) return;
    setActing(true);
    try {
      const res = await paymentsApi.payBooking(activeBooking._id, idempotencyKey);
      setActiveBooking(res.booking);
      updateLocalWallet(res.walletBalance);
      showToast(
        res.idempotentReplay ? 'Idempotent Retry Protected' : 'Payment Completed',
        res.idempotentReplay
          ? 'Returned existing receipt without double-charging your wallet.'
          : `Paid ${formatPKR(res.booking.amount)} via Sahulat Wallet (${res.payment.transactionRef}).`,
        'success'
      );
      triggerImmediatePoll();
      loadBookings(true);
    } catch (err) {
      showToast('Payment failed', extractErrorMessage(err), 'error');
    } finally {
      setActing(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!activeBooking) return;
    setActing(true);
    try {
      await reviewsApi.create(activeBooking._id, reviewRating, reviewComment);
      setActiveBooking({ ...activeBooking, hasReview: true });
      setReviewComment('');
      showToast('Review Submitted', 'Thank you for rating your specialist!', 'success');
      loadBookings(true);
    } catch (err) {
      showToast('Review failed', extractErrorMessage(err), 'error');
    } finally {
      setActing(false);
    }
  };

  const getNextProviderAction = (status) => {
    if (status === 'Requested') return { label: 'Accept Job', next: 'Accepted' };
    if (status === 'Accepted') return { label: 'Mark On the way', next: 'On the way' };
    if (status === 'On the way') return { label: 'Start Work (In Progress)', next: 'In Progress' };
    if (status === 'In Progress') return { label: 'Complete Job', next: 'Completed' };
    return null;
  };

  return (
    <AppShell
      title={user?.role === 'provider' ? 'Jobs Board' : 'Bookings & Tracking'}
      subtitle="Live polling status updates, immutable status history, and Sahulat Wallet payments"
      headerActions={
        user?.role === 'customer' ? (
          <Link
            to="/services"
            className="px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            + New Booking
          </Link>
        ) : undefined
      }
    >
      <div className="bg-white rounded-2xl p-4 border border-[#ECECF4] mb-6 space-y-3">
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
              placeholder="Search tracking ID (SH-2026-...), service, or area..."
              className="w-full rounded-xl bg-[#F4F5F7] pl-10 pr-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
            />
          </div>

          <select
            value={areaFilter}
            onChange={(e) => {
              setAreaFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
          >
            <option value="All">All Areas</option>
            {PAKISTAN_AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#605BFF] text-white'
                  : 'bg-[#F4F5F7] text-[#6B7280] hover:text-[#030229]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white animate-pulse border border-[#ECECF4]"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#ECECF4]">
          <p className="text-base font-semibold text-[#030229]">
            {user?.role === 'provider' ? 'No job requests yet' : 'No bookings found'}
          </p>
          <p className="text-xs text-[#6B7280] mt-1 max-w-md mx-auto">
            {user?.role === 'provider'
              ? 'Customer bookings for your listed services will appear here automatically. Keep your services active and verify your profile for higher visibility.'
              : 'Adjust your filters or book a new service from the marketplace.'}
          </p>
          {user?.role === 'customer' ? (
            <Link
              to="/services"
              className="inline-block mt-4 px-4 py-2 rounded-xl bg-[#605BFF] text-white text-xs font-semibold"
            >
              Browse Services
            </Link>
          ) : user?.role === 'provider' ? (
            <Link
              to="/my-services"
              className="inline-block mt-4 px-4 py-2 rounded-xl bg-[#605BFF] text-white text-xs font-semibold"
            >
              Manage My Services
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#ECECF4] p-4 sm:p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs font-semibold text-[#6B7280] border-b border-[#F0F1F6]">
                  <th className="pb-3 pr-3">Tracking ID</th>
                  <th className="pb-3 pr-3">Service</th>
                  <th className="pb-3 pr-3">Schedule</th>
                  <th className="pb-3 pr-3">Area</th>
                  <th className="pb-3 pr-3">Amount</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 pr-3">Payment</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA] text-xs">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-[#F7F7FB] transition-colors">
                    <td className="py-3.5 pr-3 font-mono-tabular font-semibold text-[#605BFF] whitespace-nowrap">
                      {b.trackingNumber}
                    </td>
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-[#030229]">{b.serviceTitle}</p>
                      <p className="text-[11px] text-[#6B7280]">
                        {user?.role === 'provider'
                          ? b.customer?.name
                          : b.providerProfile?.businessName || b.provider?.name}
                      </p>
                    </td>
                    <td className="py-3.5 pr-3 text-[#4B5563] tabular-nums whitespace-nowrap">
                      {b.scheduledDate} · {b.timeSlot}
                    </td>
                    <td className="py-3.5 pr-3 text-[#4B5563] whitespace-nowrap">{b.area}</td>
                    <td className="py-3.5 pr-3 font-bold text-[#030229] tabular-nums whitespace-nowrap">
                      {formatPKR(b.amount)}
                    </td>
                    <td className="py-3.5 pr-3">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="py-3.5 pr-3">
                      <PaymentStatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openDetails(b)}
                        className="px-3 py-1.5 rounded-lg bg-[#F4F3FF] hover:bg-[#EAE8FF] text-[#605BFF] font-semibold transition-colors"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}

      {activeBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F0F1F6]">
              <div>
                <p className="text-xs font-mono-tabular font-semibold text-[#605BFF]">
                  {activeBooking.trackingNumber}
                </p>
                <h2 className="text-lg font-bold text-[#030229] mt-0.5">
                  {activeBooking.serviceTitle}
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">
                  {activeBooking.address}, {activeBooking.area}, {activeBooking.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#030229] hover:bg-[#F4F5F7]"
                aria-label="Close booking details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F7FB] p-4">
              <div className="flex items-center gap-2">
                <BookingStatusBadge status={activeBooking.status} />
                <PaymentStatusBadge status={activeBooking.paymentStatus} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#030229] tabular-nums">
                  {formatPKR(activeBooking.amount)}
                </span>
                <Link
                  to={`/bookings/${activeBooking._id}/receipt`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#ECECF4] hover:border-[#605BFF] text-xs font-semibold text-[#030229]"
                >
                  <FileText className="w-3.5 h-3.5 text-[#605BFF]" />
                  <span>Receipt</span>
                </Link>
                <Link
                  to={`/track/${activeBooking.trackingNumber}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#ECECF4] hover:border-[#605BFF] text-xs font-semibold text-[#030229]"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#605BFF]" />
                  <span>Public Track</span>
                </Link>
              </div>
            </div>

            {user?.role === 'customer' &&
              activeBooking.paymentStatus === 'unpaid' &&
              activeBooking.status !== 'Cancelled' && (
                <div className="rounded-xl border border-[#ECECF4] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#030229]">
                        Pay with Sahulat Wallet (Idempotent Checkout)
                      </p>
                      <p className="text-[11px] text-[#6B7280] mt-0.5 font-mono-tabular">
                        Idempotency Key: {idempotencyKey}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={acting}
                      onClick={handleWalletPay}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      <span>{acting ? 'Processing...' : `Pay ${formatPKR(activeBooking.amount)}`}</span>
                    </button>
                  </div>
                </div>
              )}

            {((user?.role === 'provider' && getNextProviderAction(activeBooking.status)) ||
              ((user?.role === 'customer' || user?.role === 'admin' || user?.role === 'provider') &&
                ['Requested', 'Accepted'].includes(activeBooking.status))) && (
              <div className="rounded-xl border border-[#ECECF4] p-4 space-y-3">
                <p className="text-xs font-bold text-[#030229]">Update Booking Status</p>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional status note (saved permanently in history)..."
                  className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2 text-xs text-[#030229]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  {user?.role === 'provider' &&
                    (() => {
                      const nextAct = getNextProviderAction(activeBooking.status);
                      if (!nextAct) return null;
                      return (
                        <button
                          type="button"
                          disabled={acting}
                          onClick={() => handleStatusUpdate(nextAct.next)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{nextAct.label}</span>
                        </button>
                      );
                    })()}
                  {['Requested', 'Accepted'].includes(activeBooking.status) && (
                    <button
                      type="button"
                      disabled={acting}
                      onClick={() => handleStatusUpdate('Cancelled')}
                      className="px-4 py-2 rounded-xl bg-[#FEECEC] hover:bg-[#FCD8D8] text-[#DC2626] text-xs font-semibold transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            )}

            {user?.role === 'customer' &&
              activeBooking.status === 'Completed' &&
              !activeBooking.hasReview && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-xl border border-[#ECECF4] p-4 space-y-3"
                >
                  <p className="text-xs font-bold text-[#030229] flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                    <span>Rate &amp; Review Service</span>
                  </p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          reviewRating >= star
                            ? 'bg-[#FFF7E6] text-[#B45309]'
                            : 'bg-[#F4F5F7] text-[#6B7280]'
                        }`}
                      >
                        ★ {star}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your feedback about punctuality and quality..."
                    className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2 text-xs text-[#030229]"
                  />
                  <button
                    type="submit"
                    disabled={acting}
                    className="px-4 py-2 rounded-xl bg-[#605BFF] text-white text-xs font-semibold"
                  >
                    Submit Review
                  </button>
                </form>
              )}

            <div>
              <h3 className="text-xs font-bold text-[#030229] mb-3">
                Immutable Status History ({activeBooking.statusHistory.length})
              </h3>
              <div className="space-y-2.5">
                {activeBooking.statusHistory.map((h) => (
                  <div
                    key={h._id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#F7F7FB] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#030229]">{h.status}</span>
                      <span className="text-[#6B7280] ml-2 capitalize">({h.role})</span>
                      <p className="text-[#4B5563] mt-0.5">{h.note}</p>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[#6B7280] shrink-0">
                      {formatDateTime(h.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
