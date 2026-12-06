import { ArrowLeft, Printer, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { paymentsApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { BrandLogo } from '../components/BrandLogo';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { formatDateTime, formatPKR } from '../utils/format';

export function ReceiptPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    paymentsApi
      .getReceipt(id)
      .then((res) => setReceipt(res))
      .catch((err) => setError(extractErrorMessage(err, 'Unable to load receipt.')))
      .finally(() => setLoading(false));
  }, [id]);

  const qrUrl = receipt ? `${window.location.origin}${receipt.publicTrackingPath}` : '';

  return (
    <AppShell
      title="Booking Receipt"
      subtitle="Official Sahulat invoice with scannable public tracking QR"
      headerActions={
        <div className="flex items-center gap-2 no-print">
          <Link
            to="/bookings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#605BFF] text-xs font-semibold text-[#030229]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Bookings</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      }
    >
      {loading && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl p-10 border border-[#ECECF4] flex justify-center">
          <div className="w-8 h-8 rounded-full border-3 border-[#605BFF]/20 border-t-[#605BFF] animate-spin" />
        </div>
      )}

      {!loading && error && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl p-10 border border-[#ECECF4] text-center">
          <p className="text-sm font-semibold text-[#DC2626]">{error}</p>
        </div>
      )}

      {!loading && receipt && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#ECECF4] p-6 sm:p-10 shadow-sm space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#F0F1F6]">
            <div>
              <BrandLogo />
              <p className="text-xs text-[#6B7280] mt-2">Sahulat Everyday Services · Pakistan</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold text-[#6B7280]">INVOICE / RECEIPT</p>
              <p className="font-mono-tabular text-lg font-bold text-[#605BFF] mt-0.5">
                {receipt.booking.trackingNumber}
              </p>
              <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
                Issued: {formatDateTime(receipt.issuedAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="rounded-xl bg-[#F7F7FB] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">BILLED TO (CUSTOMER)</p>
              <p className="font-bold text-[#030229] mt-1">{receipt.booking.customer?.name}</p>
              <p className="text-xs text-[#4B5563] mt-0.5">{receipt.booking.customer?.email}</p>
              <p className="text-xs text-[#4B5563] mt-0.5">
                {receipt.booking.address}, {receipt.booking.area}, {receipt.booking.city}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F7FB] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">SERVICE PROVIDER</p>
              <p className="font-bold text-[#030229] mt-1">
                {receipt.providerProfile?.businessName || receipt.booking.provider?.name}
              </p>
              <p className="text-xs text-[#4B5563] mt-0.5">
                Specialist: {receipt.booking.provider?.name}
              </p>
              {receipt.providerProfile?.verificationStatus === 'verified' && (
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] mt-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Sahulat Verified Provider</span>
                </p>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs font-semibold text-[#6B7280] border-b border-[#ECECF4]">
                  <th className="pb-3">Service Description</th>
                  <th className="pb-3">Schedule</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                <tr className="border-b border-[#F5F6FA]">
                  <td className="py-4 pr-3">
                    <p className="font-semibold text-[#030229]">{receipt.booking.serviceTitle}</p>
                    <p className="text-xs text-[#6B7280]">{receipt.booking.category}</p>
                  </td>
                  <td className="py-4 pr-3 text-xs text-[#4B5563] tabular-nums">
                    {receipt.booking.scheduledDate} · {receipt.booking.timeSlot}
                  </td>
                  <td className="py-4 pr-3">
                    <BookingStatusBadge status={receipt.booking.status} />
                  </td>
                  <td className="py-4 text-right font-bold text-[#030229] tabular-nums">
                    {formatPKR(receipt.booking.amount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
            <div className="flex items-center gap-4 bg-[#F7F7FB] rounded-2xl p-4">
              <div className="bg-white p-2 rounded-xl border border-[#ECECF4]">
                <QRCodeSVG value={qrUrl} size={92} fgColor="#030229" />
              </div>
              <div className="space-y-1 max-w-xs">
                <p className="text-xs font-bold text-[#030229]">Public Tracking QR</p>
                <p className="text-[11px] text-[#6B7280] leading-relaxed">
                  Scan to verify live booking status without exposing customer contact details.
                </p>
                <Link
                  to={receipt.publicTrackingPath}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#605BFF] hover:underline no-print"
                >
                  Open Public Tracker
                </Link>
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1.5">
              <div className="flex items-center sm:justify-end gap-2">
                <span className="text-xs text-[#6B7280]">Payment Status:</span>
                <PaymentStatusBadge status={receipt.booking.paymentStatus} />
              </div>
              {receipt.payment && (
                <p className="text-xs font-mono-tabular text-[#4B5563]">
                  Ref: {receipt.payment.transactionRef}
                </p>
              )}
              <p className="text-xl font-bold text-[#030229] tabular-nums">
                Total: {formatPKR(receipt.booking.amount)}
              </p>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
