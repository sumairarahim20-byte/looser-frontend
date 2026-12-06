import { Calendar, Clock, MapPin, Search, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { trackApi } from '../api/endpoints';
import { BrandLogo } from '../components/BrandLogo';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { formatDateTime } from '../utils/format';

export function PublicTrackPage() {
  const { trackingNumber } = useParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(trackingNumber || '');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(trackingNumber));
  const [error, setError] = useState('');

  const fetchTracking = useCallback(async (id, silent = false) => {
    if (!id.trim()) return;
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await trackApi.lookup(id.trim().toUpperCase());
      setData(result);
    } catch (err) {
      setData(null);
      setError(extractErrorMessage(err, 'Tracking ID not found.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!trackingNumber) return;
    setQuery(trackingNumber);
    fetchTracking(trackingNumber);

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchTracking(trackingNumber, true);
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [trackingNumber, fetchTracking]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/track/${query.trim().toUpperCase()}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <Link
            to="/login"
            className="px-4 py-2 rounded-xl bg-white border border-[#ECECF4] hover:border-[#605BFF] text-xs font-semibold text-[#030229] transition-colors"
          >
            Sign In
          </Link>
        </div>

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl p-4 border border-[#ECECF4] flex items-center gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8F92A1] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Sahulat Tracking ID (e.g. SH-2026-0001)"
              className="w-full rounded-xl bg-[#F4F5F7] pl-10 pr-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Track Status
          </button>
        </form>

        {loading && (
          <div className="bg-white rounded-2xl p-10 border border-[#ECECF4] flex justify-center">
            <div className="w-8 h-8 rounded-full border-3 border-[#605BFF]/20 border-t-[#605BFF] animate-spin" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-2xl p-8 border border-[#ECECF4] text-center">
            <p className="text-sm font-semibold text-[#DC2626]">{error}</p>
            <p className="text-xs text-[#6B7280] mt-1">
              Try sample tracking ID SH-2026-0001 or SH-2026-0003.
            </p>
          </div>
        )}

        {!loading && data && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#ECECF4] space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#F0F1F6]">
              <div>
                <p className="text-xs font-mono-tabular font-semibold text-[#605BFF]">
                  {data.trackingNumber}
                </p>
                <h1 className="text-xl font-bold text-[#030229] mt-1">{data.serviceTitle}</h1>
                <p className="text-xs text-[#6B7280] mt-1 flex items-center gap-1.5 flex-wrap">
                  <span>{data.category}</span>
                  <span>·</span>
                  <span>Assigned Specialist: {data.providerName}</span>
                  {data.providerVerified && (
                    <span className="inline-flex items-center gap-1 text-[#16A34A] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <BookingStatusBadge status={data.status} />
                <PaymentStatusBadge status={data.paymentStatus} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[#F7F7FB] p-4 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#605BFF] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-[#6B7280]">Service Area</p>
                  <p className="font-semibold text-[#030229] mt-0.5">
                    {data.area}, {data.city}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-[#F7F7FB] p-4 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[#605BFF] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-[#6B7280]">Scheduled Window</p>
                  <p className="font-semibold text-[#030229] mt-0.5 tabular-nums">
                    {data.scheduledDate} · {data.timeSlot}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#030229] mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#605BFF]" />
                <span>Immutable Status Timeline (Live Polling)</span>
              </h2>
              <div className="space-y-3">
                {data.statusHistory.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-start justify-between gap-4 rounded-xl bg-[#F7F7FB] px-4 py-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#030229]">{item.status}</p>
                      <p className="text-xs text-[#4B5563] mt-0.5">{item.note}</p>
                    </div>
                    <span className="text-[11px] font-mono-tabular text-[#6B7280] shrink-0">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#6B7280] pt-2 border-t border-[#F0F1F6]">
              Privacy Notice: Customer phone numbers, emails, and exact street addresses are hidden
              on public QR tracking pages.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
