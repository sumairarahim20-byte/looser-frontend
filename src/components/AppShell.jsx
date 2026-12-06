import gsap from 'gsap';
import {
  BarChart3,
  Bell,
  Briefcase,
  CalendarClock,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useRealtimePolling } from '../context/PollingContext';
import { formatPKR, getInitials } from '../utils/format';
import { UI_COPY } from '../utils/i18n';
import { AiAssistantModal } from './AiAssistantModal';
import { BrandLogo } from './BrandLogo';

export function useGsapCards(deps) {
  const containerRef = useRef(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = el.querySelectorAll('[data-gsap-card]');
    if (cards.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.045, ease: 'power2.out', clearProps: 'transform' }
      );
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return containerRef;
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7FB]">
        <div className="w-9 h-9 rounded-full border-3 border-[#605BFF]/20 border-t-[#605BFF] animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

export function AppShell({ title, subtitle, headerActions, children }) {
  const { user, providerProfile, lang, setLang, logout } = useAuth();
  const { unreadCount } = useRealtimePolling();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const copy = UI_COPY[lang];

  const navItems =
    user?.role === 'admin'
      ? [
          { label: copy.dashboard, to: '/dashboard', icon: LayoutDashboard },
          { label: copy.analytics, to: '/admin/analytics', icon: BarChart3 },
          { label: copy.bookings, to: '/bookings', icon: Briefcase },
          { label: copy.providers, to: '/admin/providers', icon: Users },
          { label: copy.services, to: '/services', icon: Store },
          { label: copy.notifications, to: '/notifications', icon: Bell, badge: unreadCount },
          { label: copy.settings, to: '/settings', icon: Settings },
        ]
      : user?.role === 'provider'
        ? [
            { label: copy.dashboard, to: '/dashboard', icon: LayoutDashboard },
            { label: copy.jobs, to: '/bookings', icon: Briefcase },
            { label: copy.availability, to: '/availability', icon: CalendarClock },
            { label: copy.myServices, to: '/my-services', icon: Store },
            { label: copy.verification, to: '/verification', icon: ShieldCheck },
            { label: copy.wallet, to: '/wallet', icon: Wallet },
            { label: copy.notifications, to: '/notifications', icon: Bell, badge: unreadCount },
            { label: copy.settings, to: '/settings', icon: Settings },
          ]
        : [
            { label: copy.dashboard, to: '/dashboard', icon: LayoutDashboard },
            { label: copy.services, to: '/services', icon: Store },
            { label: copy.bookings, to: '/bookings', icon: Briefcase },
            { label: copy.wallet, to: '/wallet', icon: Wallet },
            { label: copy.notifications, to: '/notifications', icon: Bell, badge: unreadCount },
            { label: copy.help, to: '/help', icon: HelpCircle },
            { label: copy.settings, to: '/settings', icon: Settings },
          ];

  const toggleLanguage = async () => {
    const next = lang === 'en' ? 'ur' : 'en';
    setLang(next);
    try {
      await apiClient.patch('/auth/profile', { language: next });
    } catch {
      // ignore if offline
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#ECECF4]">
      <div className="px-6 pt-7 pb-6 flex items-center justify-between">
        <BrandLogo />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#6B7280] hover:text-[#030229]"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center justify-between px-4 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-[#605BFF]/12 via-[#605BFF]/5 to-transparent text-[#605BFF] font-semibold'
                    : 'text-[#6E7187] hover:text-[#030229] hover:bg-[#F7F7FB] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        isActive ? 'text-[#605BFF]' : 'text-[#8F92A1] group-hover:text-[#030229]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#FFEDE9] text-[#EF4444] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#F0F1F6] space-y-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4F3FF] text-[#605BFF] hover:bg-[#EAE8FF] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.askAssistant}</span>
          </button>
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-3 py-2 rounded-xl bg-[#F4F5F7] text-[#030229] hover:bg-[#EAEAF2] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {copy.languageLabel}
          </button>
        </div>

        {user?.role !== 'admin' && (
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/wallet');
            }}
            className="w-full rounded-xl bg-[#F4F3FF] px-3.5 py-2.5 text-left hover:bg-[#EAE8FF] transition-colors"
          >
            <p className="text-[11px] font-medium text-[#605BFF]">{copy.sahulatWallet}</p>
            <p className="text-sm font-bold text-[#030229] tabular-nums mt-0.5">
              {formatPKR(user?.walletBalance || 0)}
            </p>
          </button>
        )}

        <div className="flex items-center justify-between gap-2.5 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#605BFF]/12 text-[#605BFF] font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#030229] truncate">{user?.name}</p>
              <p className="text-[11px] text-[#6B7280] capitalize truncate">
                {user?.role === 'provider' && providerProfile?.verificationStatus === 'verified'
                  ? copy.verifiedProvider
                  : user?.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            title={copy.signOut}
            aria-label={copy.signOut}
            className="p-2 rounded-lg text-[#8F92A1] hover:text-[#DC2626] hover:bg-[#FEECEC] transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F7FB] text-[#030229]">
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="px-4 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white border border-[#ECECF4] text-[#030229]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[#030229] truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
          </div>
          {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
        </header>

        <main className="flex-1 px-4 sm:px-8 pb-10">{children}</main>
      </div>

      <AiAssistantModal open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </div>
  );
}
