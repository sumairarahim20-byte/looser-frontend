import { formatPKR } from '../utils/format';

export function RevenueChart({ data }) {
  const maxVal = Math.max(1000, ...data.map((d) => d.amount));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
        {data.map((item) => {
          const pct = Math.max(8, Math.round((item.amount / maxVal) * 100));
          return (
            <div key={item.label} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-mono-tabular text-[#6B7280] tabular-nums">
                {item.amount > 0 ? `${Math.round((item.amount / 1000) * 10) / 10}k` : '0'}
              </span>
              <div className="w-full max-w-[34px] bg-[#F4F5F7] rounded-xl h-32 flex items-end overflow-hidden">
                <div
                  className="w-full bg-[#605BFF] rounded-t-xl transition-all duration-300"
                  style={{ height: `${pct}%` }}
                  title={`${item.label}: ${formatPKR(item.amount)}`}
                />
              </div>
              <span className="text-[11px] font-medium text-[#6B7280] tabular-nums">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DonutChart({ centerValue, centerLabel, slices }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#F4F5F7"
            strokeWidth="16"
          />
          {total > 0 &&
            slices.map((slice) => {
              const frac = slice.value / total;
              const dash = frac * circumference;
              const offset = -cumulative * circumference;
              cumulative += frac;
              if (slice.value <= 0) return null;
              return (
                <circle
                  key={slice.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-[#030229] tabular-nums">{centerValue}</span>
          <span className="text-[11px] text-[#6B7280]">{centerLabel}</span>
        </div>
      </div>

      <div className="w-full space-y-2">
        {slices.map((s) => (
          <div key={s.label} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-[#4B5563]">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span>{s.label}</span>
            </span>
            <span className="font-bold text-[#030229] tabular-nums">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HorizontalBars({ items }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  if (items.length === 0) {
    return <p className="text-xs text-[#6B7280] py-4">No area activity recorded yet.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(8, Math.round((item.count / max) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#030229] truncate">{item.label}</span>
              <span className="font-bold text-[#605BFF] tabular-nums">{item.count}</span>
            </div>
            <div className="h-2 rounded-full bg-[#F4F5F7] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#605BFF]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
