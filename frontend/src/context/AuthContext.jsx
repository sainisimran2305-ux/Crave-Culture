import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    cafeName: 'Crave Culture',
    tagline: 'Café & Kitchen',
    locationAddress: '14, Indiranagar 100 Feet Road, Bengaluru 560038',
    openingHours: '9:00 AM – 11:00 PM Daily',
    contactEmail: 'hello@craveculture.in',
    contactPhone: '+91 80 4123 7890',
    socialChannels: 'Instagram • Facebook • X',
    gstRatePercent: 5,
  });

  const refreshSettings = async () => {
    try {
      const data = await apiFetch('/settings');
      if (data?.settings) setSettings(data.settings);
    } catch {
      // Fallback to default settings if offline
    }
  };

  useEffect(() => {
    refreshSettings();
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch('/auth/me')
      .then((data) => {
        setUser(data.user);
      })
      .catch(() => {
        setAuthToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setAuthToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        settings,
        refreshSettings,
        login,
        register,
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
