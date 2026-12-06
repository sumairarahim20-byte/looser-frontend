import { FileText, Plus, Wallet } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { paymentsApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { Pagination } from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useRealtimePolling } from '../context/PollingContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatPKR } from '../utils/format';

export function WalletPage() {
  const { user, updateLocalWallet } = useAuth();
  const { lastEventTick } = useRealtimePolling();
  const { showToast } = useToast();

  const [balance, setBalance] = useState(user?.walletBalance || 0);
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState(2500);
  const [adding, setAdding] = useState(false);

  const loadWallet = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await paymentsApi.getWallet(page, 10);
        setBalance(res.walletBalance);
        updateLocalWallet(res.walletBalance);
        setPayments(res.payments);
        setPagination(res.pagination);
      } catch (err) {
        if (!silent) showToast('Failed to load wallet', extractErrorMessage(err), 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [page, updateLocalWallet, showToast]
  );

  useEffect(() => {
    loadWallet(false);
  }, [loadWallet]);

  useEffect(() => {
    if (lastEventTick > 0) loadWallet(true);
  }, [lastEventTick, loadWallet]);

  const handleTopUp = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await paymentsApi.topUp(Number(topUpAmount));
      setBalance(res.walletBalance);
      updateLocalWallet(res.walletBalance);
      showToast('Wallet Credited', `New balance: ${formatPKR(res.walletBalance)}.`, 'success');
      loadWallet(true);
    } catch (err) {
      showToast('Top-up failed', extractErrorMessage(err), 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <AppShell
      title="Sahulat Wallet"
      subtitle="Simulated instant wallet balance with idempotent booking checkout and transaction receipts"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#ECECF4] flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#F0EFFF] text-[#605BFF] flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#6B7280]">Available Balance</p>
              <p className="text-3xl font-bold text-[#030229] tabular-nums mt-0.5">
                {formatPKR(balance)}
              </p>
            </div>
          </div>

          {user?.role === 'customer' ? (
            <form onSubmit={handleTopUp} className="mt-6 pt-5 border-t border-[#F0F1F6] space-y-3">
              <p className="text-xs font-bold text-[#030229]">Simulated Top-Up (PKR)</p>
              <div className="flex flex-wrap gap-2">
                {[1000, 2500, 5000, 10000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTopUpAmount(preset)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      topUpAmount === preset
                        ? 'bg-[#605BFF] text-white'
                        : 'bg-[#F4F5F7] text-[#4B5563] hover:text-[#030229]'
                    }`}
                  >
                    +{preset.toLocaleString()}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={100}
                  max={100000}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(Number(e.target.value))}
                  className="flex-1 rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229] tabular-nums"
                />
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{adding ? 'Adding...' : 'Add Funds'}</span>
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-[#6B7280] mt-6 pt-4 border-t border-[#F0F1F6]">
              Customer wallet payments for your completed or active bookings are credited here
              automatically.
            </p>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#ECECF4]">
          <h2 className="text-base font-bold text-[#030229] mb-4">Transaction Ledger</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-[#F7F7FB] animate-pulse" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <p className="text-sm text-[#6B7280] py-10 text-center">
              No wallet transactions recorded yet.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs font-semibold text-[#6B7280] border-b border-[#F0F1F6]">
                      <th className="pb-3 pr-3">Reference</th>
                      <th className="pb-3 pr-3">Booking</th>
                      <th className="pb-3 pr-3">Date</th>
                      <th className="pb-3 pr-3">Amount</th>
                      <th className="pb-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F6FA] text-xs">
                    {payments.map((p) => {
                      const bookingObj = typeof p.booking === 'object' ? p.booking : null;
                      const bookingId =
                        bookingObj?._id || (typeof p.booking === 'string' ? p.booking : '');
                      return (
                        <tr key={p._id}>
                          <td className="py-3 pr-3 font-mono-tabular font-semibold text-[#605BFF]">
                            {p.transactionRef}
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-[#030229]">
                              {p.trackingNumber || bookingObj?.trackingNumber || 'Booking'}
                            </p>
                            <p className="text-[#6B7280] truncate max-w-[160px]">
                              {bookingObj?.serviceTitle || p.status}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-[#6B7280] tabular-nums whitespace-nowrap">
                            {formatDateTime(p.createdAt)}
                          </td>
                          <td className="py-3 pr-3 font-bold text-[#030229] tabular-nums whitespace-nowrap">
                            {formatPKR(p.amount)}
                            {p.status === 'refunded' && (
                              <span className="ml-1.5 text-[#DC2626] font-normal">(Refunded)</span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            {bookingId && (
                              <Link
                                to={`/bookings/${bookingId}/receipt`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F3FF] text-[#605BFF] font-semibold"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>View</span>
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
