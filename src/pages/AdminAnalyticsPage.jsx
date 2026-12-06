import { Download, Printer, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { adminApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { DonutChart, HorizontalBars, RevenueChart } from '../components/Charts';
import { BookingStatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatPKR, PAKISTAN_AREAS } from '../utils/format';

export function AdminAnalyticsPage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [area, setArea] = useState('All');
  const [search, setSearch] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAnalytics({
        status: status === 'All' ? undefined : status,
        category: category === 'All' ? undefined : category,
        area: area === 'All' ? undefined : area,
        search: search || undefined,
      });
      setData(res);
    } catch (err) {
      showToast('Failed to load analytics', extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [status, category, area, search, showToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await adminApi.exportCsv({
        status: status === 'All' ? undefined : status,
        category: category === 'All' ? undefined : category,
        area: area === 'All' ? undefined : area,
        search: search || undefined,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sahulat-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('CSV Exported', 'Filtered bookings report downloaded.', 'success');
    } catch (err) {
      showToast('Export failed', extractErrorMessage(err), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <AppShell
      title="Marketplace Analytics & Reports"
      subtitle="Bookings by status, category, and area · Simulated revenue · CSV & PDF exports"
      headerActions={
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#605BFF] text-xs font-semibold text-[#030229] whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print PDF</span>
          </button>
        </div>
      }
    >
      <div className="bg-white rounded-2xl p-4 border border-[#ECECF4] mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8F92A1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tracking or service..."
            className="w-full rounded-xl bg-[#F4F5F7] pl-9 pr-3 py-2 text-xs text-[#030229]"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl bg-[#F4F5F7] px-3 py-2 text-xs text-[#030229]"
        >
          <option value="All">All Statuses</option>
          {['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map(
            (st) => (
              <option key={st} value={st}>
                {st}
              </option>
            )
          )}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-[#F4F5F7] px-3 py-2 text-xs text-[#030229]"
        >
          <option value="All">All Categories</option>
          {['Home Services', 'Health & Wellness', 'Bills & Errands', 'Tutoring'].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="rounded-xl bg-[#F4F5F7] px-3 py-2 text-xs text-[#030229]"
        >
          <option value="All">All Areas</option>
          {PAKISTAN_AREAS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {loading || !data ? (
        <div className="h-72 rounded-2xl bg-white animate-pulse border border-[#ECECF4]" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-bold text-[#030229]">Simulated Wallet Revenue</h2>
                <span className="text-sm font-bold text-[#605BFF] tabular-nums">
                  {formatPKR(data.summary.simulatedRevenue)}
                </span>
              </div>
              <RevenueChart data={data.revenueSeries} />
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <h2 className="text-base font-bold text-[#030229] mb-4">Bookings by Status</h2>
              <DonutChart
                centerValue={String(data.summary.totalBookings)}
                centerLabel="Filtered"
                slices={[
                  { label: 'Completed', value: data.summary.completedBookings, color: '#16A34A' },
                  { label: 'Active', value: data.summary.activeBookings, color: '#605BFF' },
                  { label: 'Cancelled', value: data.summary.cancelledBookings, color: '#EF4444' },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <h2 className="text-base font-bold text-[#030229] mb-4">Bookings by Category</h2>
              <HorizontalBars
                items={data.byCategory.map((c) => ({
                  label: `${c.category} (${formatPKR(c.revenue)})`,
                  count: c.bookings,
                }))}
              />
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#ECECF4]">
              <h2 className="text-base font-bold text-[#030229] mb-4">Bookings by Area</h2>
              <HorizontalBars
                items={data.byArea.map((a) => ({ label: a.area, count: a.bookings }))}
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#ECECF4]">
            <h2 className="text-base font-bold text-[#030229] mb-4">Filtered Bookings</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs font-semibold text-[#6B7280] border-b border-[#F0F1F6]">
                    <th className="pb-3 pr-3">Tracking ID</th>
                    <th className="pb-3 pr-3">Service</th>
                    <th className="pb-3 pr-3">Category</th>
                    <th className="pb-3 pr-3">Area</th>
                    <th className="pb-3 pr-3">Amount</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F6FA] text-xs">
                  {data.recentBookings.map((b) => (
                    <tr key={b._id}>
                      <td className="py-3 pr-3 font-mono-tabular font-semibold text-[#605BFF]">
                        {b.trackingNumber}
                      </td>
                      <td className="py-3 pr-3 font-medium text-[#030229]">{b.serviceTitle}</td>
                      <td className="py-3 pr-3 text-[#6B7280]">{b.category}</td>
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
        </div>
      )}
    </AppShell>
  );
}
