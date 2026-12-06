import { ExternalLink, Search, ShieldCheck, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { providersApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { Pagination } from '../components/Pagination';
import { VerificationBadge } from '../components/StatusBadge';
import { useRealtimePolling } from '../context/PollingContext';
import { useToast } from '../context/ToastContext';

export function AdminProvidersPage() {
  const { lastEventTick, triggerImmediatePoll } = useRealtimePolling();
  const { showToast } = useToast();

  const [providers, setProviders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProviders = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await providersApi.list({
          page,
          limit: 10,
          search: search || undefined,
          verificationStatus: statusFilter || undefined,
        });
        setProviders(res.providers);
        setPagination(res.pagination);
      } catch (err) {
        if (!silent) showToast('Failed to load providers', extractErrorMessage(err), 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [page, search, statusFilter, showToast]
  );

  useEffect(() => {
    loadProviders(false);
  }, [loadProviders]);

  useEffect(() => {
    if (lastEventTick > 0) loadProviders(true);
  }, [lastEventTick, loadProviders]);

  const handleDecision = async (id, status) => {
    setSubmitting(true);
    try {
      const updated = await providersApi.verifyProvider(
        id,
        status,
        status === 'rejected' ? rejectionReason : undefined
      );
      showToast(
        status === 'verified' ? 'Provider Verified' : 'Application Rejected',
        `${updated.businessName} status updated to ${status}.`,
        'success'
      );
      setSelected(null);
      setRejectionReason('');
      triggerImmediatePoll();
      loadProviders(true);
    } catch (err) {
      showToast('Verification failed', extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Provider Verification Queue"
      subtitle="Inspect uploaded CNIC / license documents and grant or revoke the Verified badge"
    >
      <div className="bg-white rounded-2xl p-4 border border-[#ECECF4] mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#8F92A1] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search business name, city, or area..."
            className="w-full rounded-xl bg-[#F4F5F7] pl-10 pr-4 py-2.5 text-sm text-[#030229]"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {[
            { label: 'All', val: '' },
            { label: 'Pending', val: 'pending' },
            { label: 'Verified', val: 'verified' },
            { label: 'Rejected', val: 'rejected' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setStatusFilter(tab.val);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                statusFilter === tab.val
                  ? 'bg-[#605BFF] text-white'
                  : 'bg-[#F4F5F7] text-[#6B7280]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-white animate-pulse border border-[#ECECF4]"
            />
          ))}
        </div>
      ) : providers.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#ECECF4]">
          <p className="text-base font-semibold text-[#030229]">No provider applications match</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {providers.map((p) => {
              const userObj = typeof p.user === 'object' ? p.user : null;
              return (
                <div
                  key={p._id}
                  className="bg-white rounded-2xl p-5 border border-[#ECECF4] flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-bold text-[#030229]">{p.businessName}</h3>
                      <VerificationBadge status={p.verificationStatus} />
                    </div>
                    <p className="text-xs text-[#6B7280] mt-1">
                      {userObj?.name} ({userObj?.email}) · {p.city} · Areas: {p.areas?.join(', ')} ·{' '}
                      {p.documents?.length || 0} document(s)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className="px-4 py-2 rounded-xl bg-[#F4F3FF] hover:bg-[#EAE8FF] text-[#605BFF] text-xs font-semibold transition-colors"
                  >
                    Inspect Documents
                  </button>
                </div>
              );
            })}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#030229]">{selected.businessName}</h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {selected.city} · {selected.experienceYears} years experience ·{' '}
                  {selected.categories.join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#030229]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selected.bio && (
              <p className="text-xs text-[#4B5563] rounded-xl bg-[#F7F7FB] p-3 leading-relaxed">
                {selected.bio}
              </p>
            )}

            <div>
              <h3 className="text-xs font-bold text-[#030229] mb-2">
                Submitted Credentials ({selected.documents.length})
              </h3>
              {selected.documents.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No documents uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {selected.documents.map((doc) => (
                    <button
                      key={doc._id}
                      type="button"
                      onClick={() =>
                        setPreviewDoc({
                          url: doc.url,
                          name: doc.originalName,
                          mime: doc.mimeType,
                        })
                      }
                      className="w-full flex items-center justify-between rounded-xl bg-[#F7F7FB] px-4 py-2.5 text-xs hover:bg-[#F0EFFB] transition-colors text-left"
                    >
                      <span className="font-semibold text-[#030229] truncate">
                        {doc.originalName} ({doc.mimeType})
                      </span>
                      <ExternalLink className="w-4 h-4 text-[#605BFF] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F0F1F6]">
              <input
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Rejection reason (required if rejecting)..."
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-xs text-[#030229]"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision(selected._id, 'rejected')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FEECEC] hover:bg-[#FCD8D8] text-[#DC2626] text-xs font-semibold"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision(selected._id, 'verified')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Approve Verified</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-2xl w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-[#030229] truncate">{previewDoc.name}</p>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-3 py-1 rounded-lg bg-[#F4F5F7] text-xs font-semibold text-[#030229]"
              >
                Close
              </button>
            </div>
            {previewDoc.mime === 'application/pdf' ? (
              <iframe
                src={previewDoc.url}
                title={previewDoc.name}
                className="w-full h-96 rounded-xl border border-[#ECECF4]"
              />
            ) : (
              <img
                src={previewDoc.url}
                alt={previewDoc.name}
                className="w-full max-h-96 object-contain rounded-xl bg-[#F7F7FB]"
              />
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
