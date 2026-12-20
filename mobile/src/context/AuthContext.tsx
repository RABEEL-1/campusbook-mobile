import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, configureApi, getDefaultApiBaseUrl } from '../api/client';
import { UserDto } from '../api/types';

const TOKEN_KEY = 'campusbook_jwt_token';
const API_URL_KEY = 'campusbook_api_base_url';
const ONBOARDED_KEY = 'campusbook_onboarded';

interface AuthContextValue {
  user: UserDto | null;
  token: string | null;
  loading: boolean;
  onboarded: boolean;
  apiBaseUrl: string;
  completeOnboarding: () => void;
  setApiBaseUrl: (url: string) => Promise<void>;
  login: (email: string, password: string) => Promise<UserDto>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: 'STUDENT' | 'LECTURER';
    department?: string;
    office?: string;
  }) => Promise<UserDto>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboarded, setOnboarded] = useState(false);
  const [apiBaseUrl, setApiBaseUrlState] = useState(getDefaultApiBaseUrl());

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [savedToken, savedUrl, savedOnboarded] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(API_URL_KEY),
          AsyncStorage.getItem(ONBOARDED_KEY),
        ]);
        const resolvedUrl = savedUrl || getDefaultApiBaseUrl();
        if (!mounted) return;
        setApiBaseUrlState(resolvedUrl);
        setOnboarded(savedOnboarded === 'true');
        configureApi(resolvedUrl, savedToken);

        if (savedToken) {
          setToken(savedToken);
          try {
            const me = await api.me();
            if (mounted) setUser(me);
          } catch {
            await AsyncStorage.removeItem(TOKEN_KEY);
            configureApi(resolvedUrl, null);
            if (mounted) {
              setToken(null);
              setUser(null);
            }
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    AsyncStorage.setItem(ONBOARDED_KEY, 'true').catch(() => {});
  }, []);

  const setApiBaseUrl = useCallback(
    async (url: string) => {
      const cleaned = url.trim().replace(/\/+$/, '') || getDefaultApiBaseUrl();
      setApiBaseUrlState(cleaned);
      configureApi(cleaned, token);
      await AsyncStorage.setItem(API_URL_KEY, cleaned);
    },
    [token]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      configureApi(apiBaseUrl, null);
      const res = await api.login(email, password);
      configureApi(apiBaseUrl, res.accessToken);
      setToken(res.accessToken);
      setUser(res.user);
      setOnboarded(true);
      await Promise.all([
        AsyncStorage.setItem(TOKEN_KEY, res.accessToken),
        AsyncStorage.setItem(ONBOARDED_KEY, 'true'),
      ]);
      return res.user;
    },
    [apiBaseUrl]
  );

  const register = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      role: 'STUDENT' | 'LECTURER';
      department?: string;
      office?: string;
    }) => {
      configureApi(apiBaseUrl, null);
      const res = await api.register(payload);
      configureApi(apiBaseUrl, res.accessToken);
      setToken(res.accessToken);
      setUser(res.user);
      setOnboarded(true);
      await Promise.all([
        AsyncStorage.setItem(TOKEN_KEY, res.accessToken),
        AsyncStorage.setItem(ONBOARDED_KEY, 'true'),
      ]);
      return res.user;
    },
    [apiBaseUrl]
  );

  const refreshUser = useCallback(async () => {
    if (!token) return;
    const me = await api.me();
    setUser(me);
  }, [token]);

  const logout = useCallback(async () => {
    configureApi(apiBaseUrl, null);
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
  }, [apiBaseUrl]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      onboarded,
      apiBaseUrl,
      completeOnboarding,
      setApiBaseUrl,
      login,
      register,
      refreshUser,
      logout,
    }),
    [
      user,
      token,
      loading,
      onboarded,
      apiBaseUrl,
      completeOnboarding,
      setApiBaseUrl,
      login,
      register,
      refreshUser,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
