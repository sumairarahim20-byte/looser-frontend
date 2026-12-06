import { Bell, CheckCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { notificationsApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { Pagination } from '../components/Pagination';
import { useRealtimePolling } from '../context/PollingContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/format';

export function NotificationsPage() {
  const { setUnreadCount, lastEventTick } = useRealtimePolling();
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 15,
    total: 0,
    pages: 1,
  });
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await notificationsApi.list(page, 15, unreadOnly);
        setNotifications(res.notifications);
        setPagination(res.pagination);
        setUnreadCount(res.unreadCount);
      } catch (err) {
        if (!silent) showToast('Failed to load notifications', extractErrorMessage(err), 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [page, unreadOnly, setUnreadCount, showToast]
  );

  useEffect(() => {
    loadNotifications(false);
  }, [loadNotifications]);

  useEffect(() => {
    if (lastEventTick > 0) loadNotifications(true);
  }, [lastEventTick, loadNotifications]);

  const markRead = async (id) => {
    try {
      const res = await notificationsApi.markRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount(res.unreadCount);
    } catch (err) {
      showToast('Action failed', extractErrorMessage(err), 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      showToast('All caught up', 'All notifications marked as read.', 'success');
    } catch (err) {
      showToast('Action failed', extractErrorMessage(err), 'error');
    }
  };

  return (
    <AppShell
      title="Notifications"
      subtitle="Stored alerts synced in real time via HTTP polling"
      headerActions={
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#605BFF] text-xs font-semibold text-[#030229] transition-colors whitespace-nowrap"
        >
          <CheckCheck className="w-4 h-4 text-[#605BFF]" />
          <span>Mark All Read</span>
        </button>
      }
    >
      <div className="bg-white rounded-2xl p-6 border border-[#ECECF4] max-w-4xl space-y-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUnreadOnly(false);
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              !unreadOnly ? 'bg-[#605BFF] text-white' : 'bg-[#F4F5F7] text-[#6B7280]'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => {
              setUnreadOnly(true);
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              unreadOnly ? 'bg-[#605BFF] text-white' : 'bg-[#F4F5F7] text-[#6B7280]'
            }`}
          >
            Unread Only
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-[#F7F7FB] animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Bell className="w-8 h-8 text-[#8F92A1] mx-auto" />
            <p className="text-sm font-semibold text-[#030229]">No notifications to show</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#F0F1F6]">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className={`py-4 flex flex-wrap items-start justify-between gap-4 ${
                    n.isRead ? 'opacity-75' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {!n.isRead && (
                        <span className="px-1.5 py-0.5 rounded bg-[#F0EFFF] text-[#605BFF] text-[10px] font-bold">
                          NEW
                        </span>
                      )}
                      <p className="text-sm font-bold text-[#030229]">{n.title}</p>
                      <span className="text-[11px] text-[#6B7280] tabular-nums">
                        · {formatDateTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B5563] mt-1">{n.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {n.bookingId && (
                      <Link
                        to="/bookings"
                        className="px-3 py-1.5 rounded-lg bg-[#F4F3FF] text-[#605BFF] text-xs font-semibold"
                      >
                        View Booking
                      </Link>
                    )}
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => markRead(n._id)}
                        className="px-3 py-1.5 rounded-lg bg-[#F4F5F7] hover:bg-[#EAEAF2] text-xs font-semibold text-[#030229]"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </AppShell>
  );
}
