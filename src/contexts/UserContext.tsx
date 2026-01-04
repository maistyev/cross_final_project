import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@user_settings';

export interface UserSettings {
  currency: 'UAH' | 'USD' | 'EUR' | 'GBP' | 'PLN';
  language: 'uk' | 'en';
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
}

export interface UserContextValue {
  settings: UserSettings;
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;
  setCurrency: (currency: UserSettings['currency']) => Promise<void>;
  setTheme: (theme: UserSettings['theme']) => Promise<void>;
  setLanguage: (language: UserSettings['language']) => Promise<void>;
  toggleNotifications: () => Promise<void>;
  loading: boolean;
}

const defaultSettings: UserSettings = {
  currency: 'UAH',
  language: 'uk',
  theme: 'auto',
  notifications: true,
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedSettings = JSON.parse(stored);
        setSettings({ ...defaultSettings, ...parsedSettings });
      }
    } catch (error) {
      console.error('Error loading user settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      setSettings(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw error;
    }
  };

  const setCurrency = async (currency: UserSettings['currency']) => {
    await updateSettings({ currency });
  };

  const setTheme = async (theme: UserSettings['theme']) => {
    await updateSettings({ theme });
  };

  const setLanguage = async (language: UserSettings['language']) => {
    await updateSettings({ language });
  };

  const toggleNotifications = async () => {
    await updateSettings({ notifications: !settings.notifications });
  };

  const value: UserContextValue = {
    settings,
    updateSettings,
    setCurrency,
    setTheme,
    setLanguage,
    toggleNotifications,
    loading,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUserSettings = (): UserContextValue => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserSettings must be used within UserProvider');
  }
  return context;
};
