import {
  CheckCircle2,
  Clock,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  Wrench,
  XCircle,
} from 'lucide-react';

export function BookingStatusBadge({ status }) {
  const styles = {
    Requested: { cls: 'bg-[#FFF7E6] text-[#B45309]', icon: Clock },
    Accepted: { cls: 'bg-[#EBF2FF] text-[#1D4ED8]', icon: CheckCircle2 },
    'On the way': { cls: 'bg-[#F0EFFF] text-[#605BFF]', icon: Navigation },
    'In Progress': { cls: 'bg-[#EEF2FF] text-[#4338CA]', icon: Wrench },
    Completed: { cls: 'bg-[#E9F9EE] text-[#15803D]', icon: CheckCircle2 },
    Cancelled: { cls: 'bg-[#FEECEC] text-[#DC2626]', icon: XCircle },
  };
  const item = styles[status] || styles.Requested;
  const Icon = item.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap ${item.cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const cls =
    status === 'paid'
      ? 'bg-[#E9F9EE] text-[#15803D]'
      : status === 'refunded'
        ? 'bg-[#FEECEC] text-[#DC2626]'
        : 'bg-[#F4F5F7] text-[#4B5563]';
  const label =
    status === 'paid' ? 'Paid' : status === 'refunded' ? 'Refunded' : 'Unpaid';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap ${cls}`}
    >
      <Wallet className="w-3 h-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function VerificationBadge({ status }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#E9F9EE] text-[#15803D] whitespace-nowrap">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Verified</span>
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#FEECEC] text-[#DC2626] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>Rejected</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#FFF7E6] text-[#B45309] whitespace-nowrap">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
      <span>Pending</span>
    </span>
  );
}
