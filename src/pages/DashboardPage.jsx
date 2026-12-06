import {
  Briefcase,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { adminApi, bookingsApi, providersApi, servicesApi } from '../api/endpoints';
import { AppShell, useGsapCards } from '../components/AppShell';
import { DonutChart, HorizontalBars, RevenueChart } from '../components/Charts';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useRealtimePolling } from '../context/PollingContext';
import { useToast } from '../context/ToastContext';
import { formatPKR } from '../utils/format';

export function DashboardPage() {
  const { user, providerProfile } = useAuth();
  const { lastEventTick, triggerImmediatePoll } = useRealtimePolling();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [pendingProviders, setPendingProviders] = useState([]);

  const cardsRef = useGsapCards([loading, user?.role]);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    try {
      if (user.role === 'admin') {
        const [statsRes, provRes] = await Promise.all([
          adminApi.getAnalytics({}),
          providersApi.list({ verificationStatus: 'pending', limit: 5 }),
        ]);
        setAnalytics(statsRes);
        setBookings(statsRes.recentBookings.slice(0, 6));
        setPendingProviders(provRes.providers);
      } else if (user.role === 'provider') {
        const res = await bookingsApi.list({ limit: 8 });
        setBookings(res.bookings);
      } else {
        const [bookRes, svcRes] = await Promise.all([
          bookingsApi.list({ limit: 6 }),
          servicesApi.list({ verifiedOnly: true, limit: 4, sort: 'rating' }),
        ]);
        setBookings(bookRes.bookings);
        setServices(svcRes.services);
      }
    } catch (err) {
      showToast('Failed to load dashboard', extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, lastEventTick]);

  const handleQuickStatus = async (bookingId, status) => {
    try {
      await bookingsApi.updateStatus(bookingId, status);
      showToast('Status updated', `Booking marked as ${status}.`, 'success');
      triggerImmediatePoll();
      loadDashboard();
    } catch (err) {
      showToast('Update failed', extractErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return (
      <AppShell title="Dashboard" subtitle="Loading workspace...">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white animate-pulse border border-[#ECECF4]"
            />
          ))}
        </div>
      </AppShell>
    );
  }

  if (user?.role === 'admin' && analytics) {
    const s = analytics.summary;
    const completionRate = s.totalBookings
      ? Math.round((s.completedBookings / s.totalBookings) * 100)
      : 0;

    return (
      <AppShell
        title="Dashboard"
        subtitle="Sahulat Marketplace Overview · Live Polling Operations"
        headerActions={
          <Link
            to="/admin/analytics"
            className="px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Reports &amp; Exports
          </Link>
        }
      >
        <div ref={cardsRef} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#EBF2FF] text-[#5B93FF] flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">{s.totalBookings}</p>
                <p className="text-xs text-[#6B7280] mt-0.5">Total Bookings</p>
              </div>
            </div>

            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#FFF7E6] text-[#F59E0B] flex items-center justify-center shrink-0">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">
                  {formatPKR(s.simulatedRevenue)}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">Wallet Revenue</p>
              </div>
            </div>

            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#E9F9EE] text-[#16A34A] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">
                  {s.verifiedProviders}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">Verified Providers</p>
              </div>
            </div>

            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#FFEDE9] text-[#EF4444] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">
                  {s.pendingProviders}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">Pending Verification</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-bold text-[#030229]">Wallet Revenue Trend</h2>
                <Link
                  to="/admin/analytics"
                  className="text-xs font-semibold text-[#605BFF] hover:underline"
                >
                  Full Analytics
                </Link>
              </div>
              <RevenueChart data={analytics.revenueSeries} />
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <h2 className="text-base font-bold text-[#030229] mb-4">Completion Split</h2>
              <DonutChart
                centerValue={`${completionRate}%`}
                centerLabel="Completed"
                slices={[
                  { label: 'Completed', value: s.completedBookings, color: '#16A34A' },
                  { label: 'Active', value: s.activeBookings, color: '#605BFF' },
                  { label: 'Cancelled', value: s.cancelledBookings, color: '#EF4444' },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#030229]">Recent Bookings</h2>
                <Link to="/bookings" className="text-xs font-semibold text-[#605BFF] hover:underline">
                  View All
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs font-semibold text-[#6B7280] border-b border-[#F0F1F6]">
                      <th className="pb-3 pr-3">Tracking ID</th>
                      <th className="pb-3 pr-3">Service</th>
                      <th className="pb-3 pr-3">Area</th>
                      <th className="pb-3 pr-3">Amount</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F6FA] text-xs">
                    {bookings.map((b) => (
                      <tr
                        key={b._id}
                        onClick={() => navigate('/bookings')}
                        className="hover:bg-[#F7F7FB] cursor-pointer transition-colors"
                      >
                        <td className="py-3 pr-3 font-mono-tabular font-semibold text-[#605BFF]">
                          {b.trackingNumber}
                        </td>
                        <td className="py-3 pr-3 font-medium text-[#030229]">{b.serviceTitle}</td>
                        <td className="py-3 pr-3 text-[#6B7280]">{b.area}</td>
                        <td className="py-3 pr-3 font-bold text-[#030229] tabular-nums">
                          {formatPKR(b.amount)}
                        </td>
                        <td className="py-3">
                          <BookingStatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#ECECF4] flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold text-[#030229]">Pending Verification</h2>
                  <Link
                    to="/admin/providers"
                    className="text-xs font-semibold text-[#605BFF] hover:underline"
                  >
                    Review Queue
                  </Link>
                </div>
                {pendingProviders.length === 0 ? (
                  <p className="text-xs text-[#6B7280] py-4">No pending provider applications.</p>
                ) : (
                  <div className="space-y-3">
                    {pendingProviders.map((prov) => (
                      <div
                        key={prov._id}
                        className="rounded-xl bg-[#F7F7FB] p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#030229] truncate">
                            {prov.businessName}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">
                            {prov.city} · {prov.documents?.length || 0} docs
                          </p>
                        </div>
                        <Link
                          to="/admin/providers"
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#ECECF4] text-[11px] font-semibold text-[#605BFF] shrink-0"
                        >
                          Inspect
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#6B7280] mb-3">Top Service Areas</h3>
                <HorizontalBars
                  items={analytics.byArea.slice(0, 3).map((a) => ({
                    label: a.area,
                    count: a.bookings,
                  }))}
                />
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (user?.role === 'provider') {
    const activeJobs = bookings.filter((b) =>
      ['Requested', 'Accepted', 'On the way', 'In Progress'].includes(b.status)
    );
    const completedCount = bookings.filter((b) => b.status === 'Completed').length;

    return (
      <AppShell
        title={`Welcome, ${user.name}`}
        subtitle="Manage live service requests, availability slots, and earnings"
        headerActions={
          <Link
            to="/availability"
            className="px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Manage Schedule
          </Link>
        }
      >
        <div ref={cardsRef} className="space-y-6">
          {providerProfile && providerProfile.verificationStatus !== 'verified' && (
            <div className="bg-white rounded-2xl p-5 border border-[#ECECF4] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF7E6] text-[#B45309] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#030229]">
                    Verification Status: {providerProfile.verificationStatus.toUpperCase()}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {providerProfile.verificationStatus === 'rejected'
                      ? `Verification declined: ${providerProfile.rejectionReason}`
                      : 'Upload your CNIC and trade documents to earn the Sahulat Verified badge.'}
                  </p>
                </div>
              </div>
              <Link
                to="/verification"
                className="px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Upload Documents
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#EBF2FF] text-[#5B93FF] flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">{activeJobs.length}</p>
                <p className="text-xs text-[#6B7280] mt-0.5">Active Jobs</p>
              </div>
            </div>

            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#E9F9EE] text-[#16A34A] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">
                  {providerProfile?.completedJobs ?? completedCount}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">Completed Jobs</p>
              </div>
            </div>

            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#FFF7E6] text-[#F59E0B] flex items-center justify-center shrink-0">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">
                  {providerProfile?.ratingAverage?.toFixed(1) || '0.0'}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Rating ({providerProfile?.reviewCount || 0} reviews)
                </p>
              </div>
            </div>

            <div
              data-gsap-card
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
            >
              <div className="w-13 h-13 rounded-full bg-[#F0EFFF] text-[#605BFF] flex items-center justify-center shrink-0">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#030229] tabular-nums">
                  {formatPKR(user.walletBalance)}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">Sahulat Wallet</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#ECECF4]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#030229]">Live Job Queue</h2>
              <Link to="/bookings" className="text-xs font-semibold text-[#605BFF] hover:underline">
                Open Jobs Board
              </Link>
            </div>

            {bookings.length === 0 ? (
              <p className="text-sm text-[#6B7280] py-8 text-center">
                No job requests yet. Ensure your services and availability slots are active.
              </p>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 5).map((job) => (
                  <div
                    key={job._id}
                    className="rounded-xl bg-[#F7F7FB] p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono-tabular font-semibold text-[#605BFF]">
                          {job.trackingNumber}
                        </span>
                        <span className="text-[#6B7280]">
                          {job.scheduledDate} · {job.timeSlot}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#030229] mt-1">{job.serviceTitle}</p>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        {job.customer?.name} · {job.area} · {formatPKR(job.amount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <BookingStatusBadge status={job.status} />
                      {job.status === 'Requested' && (
                        <button
                          type="button"
                          onClick={() => handleQuickStatus(job._id, 'Accepted')}
                          className="px-3 py-1.5 rounded-lg bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
                        >
                          Accept Job
                        </button>
                      )}
                      {job.status === 'Accepted' && (
                        <button
                          type="button"
                          onClick={() => handleQuickStatus(job._id, 'On the way')}
                          className="px-3 py-1.5 rounded-lg bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
                        >
                          On the way
                        </button>
                      )}
                      {job.status === 'On the way' && (
                        <button
                          type="button"
                          onClick={() => handleQuickStatus(job._id, 'In Progress')}
                          className="px-3 py-1.5 rounded-lg bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
                        >
                          Start Work
                        </button>
                      )}
                      {job.status === 'In Progress' && (
                        <button
                          type="button"
                          onClick={() => handleQuickStatus(job._id, 'Completed')}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </AppShell>
    );
  }

  const activeCustomerBookings = bookings.filter(
    (b) => !['Completed', 'Cancelled'].includes(b.status)
  ).length;
  const completedCustomerBookings = bookings.filter((b) => b.status === 'Completed').length;

  return (
    <AppShell
      title={`Assalam-o-Alaikum, ${user?.name?.split(' ')[0] || 'Guest'}`}
      subtitle={`${user?.area}, ${user?.city} · Live booking & Sahulat Wallet dashboard`}
      headerActions={
        <Link
          to="/services"
          className="px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          + Book a Service
        </Link>
      }
    >
      <div ref={cardsRef} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div
            data-gsap-card
            className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
          >
            <div className="w-13 h-13 rounded-full bg-[#F0EFFF] text-[#605BFF] flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#030229] tabular-nums">
                {formatPKR(user?.walletBalance || 0)}
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">Sahulat Wallet</p>
            </div>
          </div>

          <div
            data-gsap-card
            className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
          >
            <div className="w-13 h-13 rounded-full bg-[#EBF2FF] text-[#5B93FF] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#030229] tabular-nums">
                {activeCustomerBookings}
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">Active Bookings</p>
            </div>
          </div>

          <div
            data-gsap-card
            className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
          >
            <div className="w-13 h-13 rounded-full bg-[#E9F9EE] text-[#16A34A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#030229] tabular-nums">
                {completedCustomerBookings}
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">Completed Jobs</p>
            </div>
          </div>

          <div
            data-gsap-card
            className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#ECECF4]"
          >
            <div className="w-13 h-13 rounded-full bg-[#FFF7E6] text-[#F59E0B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#030229] tabular-nums">{services.length}</p>
              <p className="text-xs text-[#6B7280] mt-0.5">Top Verified Listings</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#ECECF4]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#030229]">Your Recent Bookings</h2>
              <Link to="/bookings" className="text-xs font-semibold text-[#605BFF] hover:underline">
                View All
              </Link>
            </div>

            {bookings.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-sm text-[#6B7280]">You have not booked a service yet.</p>
                <Link
                  to="/services"
                  className="inline-block mt-3 px-4 py-2 rounded-xl bg-[#605BFF] text-white text-xs font-semibold"
                >
                  Explore Marketplace
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 4).map((b) => (
                  <div
                    key={b._id}
                    onClick={() => navigate('/bookings')}
                    className="rounded-xl bg-[#F7F7FB] p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[#F0EFFB] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono-tabular font-semibold text-[#605BFF]">
                        {b.trackingNumber} · {b.scheduledDate} ({b.timeSlot})
                      </p>
                      <p className="text-sm font-bold text-[#030229] mt-0.5 truncate">
                        {b.serviceTitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookingStatusBadge status={b.status} />
                      <PaymentStatusBadge status={b.paymentStatus} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#ECECF4]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#030229]">Verified Recommendations</h2>
              <Link to="/services" className="text-xs font-semibold text-[#605BFF] hover:underline">
                Browse All
              </Link>
            </div>
            <div className="space-y-3">
              {services.map((s) => (
                <div
                  key={s._id}
                  className="rounded-xl bg-[#F7F7FB] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#030229] truncate">{s.title}</p>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {s.providerProfile?.businessName} · {s.area} · {formatPKR(s.price)}
                    </p>
                  </div>
                  <Link
                    to={`/services?book=${s._id}`}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#ECECF4] hover:border-[#605BFF] text-xs font-semibold text-[#605BFF] shrink-0"
                  >
                    Book
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
