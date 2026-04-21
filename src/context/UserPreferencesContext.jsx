import React, { createContext, useContext, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

const UserPreferencesContext = createContext(null);

export function UserPreferencesProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [prefs, setPrefs] = useState(null);
  const [prefsId, setPrefsId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setPrefs({ theme: 'light', board_background: 'green', custom_background_url: '' });
      setLoading(false);
      return;
    }
    base44.entities.UserPreferences.filter({ user_email: user.email })
      .then((results) => {
        if (results && results.length > 0) {
          setPrefs(results[0]);
          setPrefsId(results[0].id);
        } else {
          setPrefs({ theme: 'light', board_background: 'green', custom_background_url: '' });
        }
      })
      .finally(() => setLoading(false));
  }, [isAuthenticated, user?.email]);

  // Apply dark mode class
  useEffect(() => {
    if (!prefs) return;
    if (prefs.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [prefs?.theme]);

  const updatePrefs = async (updates) => {
    const newPrefs = { ...prefs, ...updates };
    setPrefs(newPrefs);
    if (!user) return;
    if (prefsId) {
      await base44.entities.UserPreferences.update(prefsId, updates);
    } else {
      const created = await base44.entities.UserPreferences.create({ user_email: user.email, ...newPrefs });
      setPrefsId(created.id);
    }
  };

  return (
    <UserPreferencesContext.Provider value={{ prefs, updatePrefs, loading }}>
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences() {
  return useContext(UserPreferencesContext);
}