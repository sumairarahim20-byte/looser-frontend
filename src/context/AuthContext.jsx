import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { apiClient, setAccessToken } from '../api/client';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [providerProfile, setProviderProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState('en');
  const [adminBootstrap, setAdminBootstrap] = useState({
    inviteConfigured: false,
    needsFirstRunClaim: false,
  });

  const applySession = useCallback((newToken, nextUser, nextProfile) => {
    setAccessToken(newToken);
    setToken(newToken);
    setUser(nextUser);
    setProviderProfile(nextProfile ?? null);
    if (nextUser?.language === 'ur' || nextUser?.language === 'en') {
      setLangState(nextUser.language);
    }
  }, []);

  const bootstrap = useCallback(async () => {
    try {
      const [statusRes, meRes] = await Promise.allSettled([
        apiClient.get('/auth/admin-status'),
        apiClient.get('/auth/me'),
      ]);

      if (statusRes.status === 'fulfilled') {
        setAdminBootstrap({
          inviteConfigured: Boolean(statusRes.value.data.inviteConfigured),
          needsFirstRunClaim: Boolean(statusRes.value.data.needsFirstRunClaim),
        });
      }

      if (meRes.status === 'fulfilled' && meRes.value.data?.user && meRes.value.data?.token) {
        const { token: t, user: u, providerProfile: p } = meRes.value.data;
        applySession(t, u, p);
      }
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await apiClient.post('/auth/login', { email, password });
      applySession(data.token, data.user, data.providerProfile);
      return data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await apiClient.post('/auth/register', payload);
      applySession(data.token, data.user, data.providerProfile);
      return data.user;
    },
    [applySession]
  );

  const claimFirstRunAdmin = useCallback(
    async (payload) => {
      const { data } = await apiClient.post('/auth/admin-claim', payload);
      applySession(data.token, data.user, null);
      setAdminBootstrap((prev) => ({ ...prev, needsFirstRunClaim: false }));
      return data.user;
    },
    [applySession]
  );

  const refreshMe = useCallback(async () => {
    if (!token) return;
    const { data } = await apiClient.get('/auth/me');
    setUser(data.user);
    setProviderProfile(data.providerProfile ?? null);
    if (data.user.language === 'ur' || data.user.language === 'en') {
      setLangState(data.user.language);
    }
  }, [token]);

  const updateLocalWallet = useCallback((balance) => {
    setUser((prev) => (prev ? { ...prev, walletBalance: balance } : prev));
  }, []);

  const setLang = useCallback((next) => {
    setLangState(next);
  }, []);

  const logout = useCallback(() => {
    apiClient.post('/auth/logout').catch(() => {});
    applySession(null, null, null);
  }, [applySession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        providerProfile,
        loading,
        lang,
        setLang,
        adminBootstrap,
        login,
        register,
        claimFirstRunAdmin,
        refreshMe,
        updateLocalWallet,
        setProviderProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
