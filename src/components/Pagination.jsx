import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ pagination, onPageChange }) {
  if (pagination.pages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#F0F1F6] text-xs text-[#6B7280]">
      <span className="tabular-nums">
        Page {pagination.page} of {pagination.pages} · {pagination.total} items
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F4F5F7] text-[#030229] font-semibold disabled:opacity-40 hover:bg-[#EAEAF2] transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>
        <button
          type="button"
          disabled={pagination.page >= pagination.pages}
          onClick={() => onPageChange(pagination.page + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F4F5F7] text-[#030229] font-semibold disabled:opacity-40 hover:bg-[#EAEAF2] transition-colors"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
