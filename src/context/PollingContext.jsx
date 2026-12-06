import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { notificationsApi, pollingApi } from '../api/endpoints';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const PollingContext = createContext(undefined);

const POLL_INTERVAL_MS = 4000;

export function PollingProvider({ children }) {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastEventTick, setLastEventTick] = useState(0);
  const [isPollingActive, setIsPollingActive] = useState(false);
  const lastServerTimeRef = useRef(undefined);
  const seenNotifIdsRef = useRef(new Set());

  const refreshUnreadCount = useCallback(async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }
    try {
      const count = await notificationsApi.unreadCount();
      setUnreadCount(count);
    } catch {
      // ignore transient network errors
    }
  }, [token]);

  const runPoll = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await pollingApi.poll(lastServerTimeRef.current);
      lastServerTimeRef.current = res.serverTime;
      setUnreadCount(res.unreadCount);

      if (res.newNotifications.length > 0) {
        for (const notif of res.newNotifications) {
          if (!seenNotifIdsRef.current.has(notif._id)) {
            seenNotifIdsRef.current.add(notif._id);
            showToast(notif.title, notif.message, 'info');
          }
        }
      }

      if (res.hasUpdates) {
        setLastEventTick((prev) => prev + 1);
      }
    } catch {
      // keep silent during background polling
    }
  }, [token, user, showToast]);

  const triggerImmediatePoll = useCallback(() => {
    setLastEventTick((prev) => prev + 1);
    runPoll();
  }, [runPoll]);

  useEffect(() => {
    if (!token || !user) {
      setIsPollingActive(false);
      setUnreadCount(0);
      lastServerTimeRef.current = undefined;
      seenNotifIdsRef.current.clear();
      return;
    }

    setIsPollingActive(true);
    lastServerTimeRef.current = new Date().toISOString();
    refreshUnreadCount();

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        runPoll();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        runPoll();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      setIsPollingActive(false);
    };
  }, [token, user, refreshUnreadCount, runPoll]);

  return (
    <PollingContext.Provider
      value={{
        isPollingActive,
        unreadCount,
        refreshUnreadCount,
        setUnreadCount,
        lastEventTick,
        triggerImmediatePoll,
      }}
    >
      {children}
    </PollingContext.Provider>
  );
}

export function useRealtimePolling() {
  const ctx = useContext(PollingContext);
  if (!ctx) throw new Error('useRealtimePolling must be used within PollingProvider');
  return ctx;
}
