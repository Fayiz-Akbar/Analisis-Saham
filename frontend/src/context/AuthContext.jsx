import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AUTH_USER_STORAGE_KEY,
  authApi,
  clearStoredSession,
  getStoredToken,
  setStoredSession,
} from "../services/apiClient";

const AuthContext = createContext(null);

const getInitialCachedUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children, onRequireAuth = null }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getInitialCachedUser());
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));
  const [authModalMode, setAuthModalMode] = useState(null); // "login" | "register" | null

  // Sinkronisasi sesi dari token tersimpan di localStorage saat aplikasi dimuat
  useEffect(() => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      return undefined;
    }

    let isMounted = true;

    async function verifySession() {
      try {
        setIsLoading(true);
        const res = await authApi.getMe(activeToken);
        if (isMounted && res?.data?.user) {
          setUser(res.data.user);
          setToken(activeToken);
          setStoredSession(activeToken, res.data.user);
        }
      } catch {
        if (isMounted) {
          clearStoredSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    verifySession();
    return () => {
      isMounted = false;
    };
  }, []);

  const applySession = useCallback((nextToken, nextUser) => {
    setStoredSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await authApi.login({ email, password });
      const { token: newToken, user: loggedUser } = res.data;
      applySession(newToken, loggedUser);
      return loggedUser;
    },
    [applySession]
  );

  const register = useCallback(
    async ({ name, email, password, investorProfile }) => {
      const res = await authApi.register({ name, email, password, investorProfile });
      const { token: newToken, user: registeredUser } = res.data;
      applySession(newToken, registeredUser);
      return registeredUser;
    },
    [applySession]
  );

  const loginAdmin = useCallback(
    async ({ email, password }) => {
      const res = await authApi.adminLogin({ email, password });
      const { token: newToken, user: adminUser } = res.data;
      applySession(newToken, adminUser);
      return adminUser;
    },
    [applySession]
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const updateUserProfile = useCallback(
    async ({ name, investorProfile }) => {
      const payload = {};
      if (name !== undefined) payload.name = name;
      if (investorProfile !== undefined) payload.investorProfile = investorProfile;
      const res = await authApi.updateProfile(payload);
      const updatedUser = res?.data?.user;
      const nextToken = res?.data?.token || token || getStoredToken();
      if (updatedUser && nextToken) {
        applySession(nextToken, updatedUser);
      } else if (updatedUser) {
        setUser(updatedUser);
      }
      return updatedUser;
    },
    [applySession, token]
  );

  const changeUserPassword = useCallback(async ({ currentPassword, newPassword }) => {
    const res = await authApi.changePassword({ currentPassword, newPassword });
    return res?.data || { updated: true };
  }, []);

  const openAuthModal = useCallback(
    (mode = "login", options = null) => {
      if (typeof onRequireAuth === "function") {
        onRequireAuth(mode, options);
        return;
      }
      setAuthModalMode(mode);
    },
    [onRequireAuth]
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalMode(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === "ADMIN",
      login,
      register,
      loginAdmin,
      logout,
      updateUserProfile,
      changeUserPassword,
      authModalMode,
      openAuthModal,
      closeAuthModal,
    }),
    [user, token, isLoading, login, register, loginAdmin, logout, updateUserProfile, changeUserPassword, authModalMode, openAuthModal, closeAuthModal]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam <AuthProvider>");
  }
  return ctx;
}

