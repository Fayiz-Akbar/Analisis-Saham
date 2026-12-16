import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { watchlistApi } from "../services/apiClient";
import {
  WATCHLIST_EVENT_NAME,
  WatchlistContext,
  readWatchlistSymbols,
  writeWatchlistSymbols,
} from "../lib/watchlist";

export function WatchlistProvider({ children }) {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const userId = isAuthenticated ? user?.id || null : null;

  const [guestSymbols, setGuestSymbols] = useState(readWatchlistSymbols);
  const [dbState, setDbState] = useState({
    ownerId: null,
    items: [],
    error: null,
    loadedKey: "",
  });
  const [pendingSymbols, setPendingSymbols] = useState([]);
  const [reloadNonce, setReloadNonce] = useState(0);
  const dbItemsRef = useRef([]);

  const activeDbItems = useMemo(
    () => (userId && dbState.ownerId === userId ? dbState.items : []),
    [dbState.items, dbState.ownerId, userId]
  );

  useEffect(() => {
    dbItemsRef.current = activeDbItems;
  }, [activeDbItems]);

  // Sinkronisasi tab lain ketika dalam mode tamu (guest)
  useEffect(() => {
    const handleSync = () => {
      setGuestSymbols(readWatchlistSymbols());
    };
    window.addEventListener(WATCHLIST_EVENT_NAME, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(WATCHLIST_EVENT_NAME, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const requestKey = !authLoading && userId ? `${userId}|${reloadNonce}` : "";

  // Muat daftar watchlist personal dari PostgreSQL saat pengguna login
  useEffect(() => {
    if (!requestKey || !userId) return undefined;

    const controller = new AbortController();

    watchlistApi
      .getAll({ signal: controller.signal })
      .then((json) => {
        if (controller.signal.aborted) return;
        const rows = Array.isArray(json?.data) ? json.data : [];
        setDbState({
          ownerId: userId,
          items: rows,
          error: null,
          loadedKey: requestKey,
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setDbState({
          ownerId: userId,
          items: [],
          error: err?.message || "Gagal memuat watchlist dari akun Anda.",
          loadedKey: requestKey,
        });
      });

    return () => controller.abort();
  }, [requestKey, userId]);

  const watchlistSymbols = useMemo(() => {
    if (userId) {
      return activeDbItems
        .map((item) => String(item.symbol || "").toUpperCase())
        .filter(Boolean);
    }
    return guestSymbols;
  }, [activeDbItems, guestSymbols, userId]);

  const setSymbolPending = useCallback((sym, active) => {
    setPendingSymbols((prev) => {
      if (active) {
        return prev.includes(sym) ? prev : [...prev, sym];
      }
      return prev.filter((item) => item !== sym);
    });
  }, []);

  const refreshWatchlist = useCallback(() => {
    if (userId) {
      setReloadNonce((n) => n + 1);
    } else {
      setGuestSymbols(readWatchlistSymbols());
    }
  }, [userId]);

  const addToWatchlist = useCallback(
    async (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym) return { ok: false, message: "Kode saham tidak valid." };

      if (!userId) {
        const current = readWatchlistSymbols();
        if (current.includes(sym)) {
          return { ok: true, alreadyExists: true, symbol: sym };
        }
        const updated = writeWatchlistSymbols([sym, ...current]);
        setGuestSymbols(updated);
        return { ok: true, symbol: sym };
      }

      if (dbItemsRef.current.some((item) => item.symbol === sym)) {
        return { ok: true, alreadyExists: true, symbol: sym };
      }

      setSymbolPending(sym, true);
      setDbState((prev) => ({ ...prev, error: null }));
      try {
        const json = await watchlistApi.add(sym);
        const created = json?.data;
        if (created) {
          setDbState((prev) => ({
            ...prev,
            ownerId: userId,
            items: [
              created,
              ...(prev.ownerId === userId ? prev.items : []).filter(
                (item) => item.symbol !== created.symbol
              ),
            ],
            error: null,
          }));
        } else {
          setReloadNonce((n) => n + 1);
        }
        return { ok: true, symbol: sym, item: created };
      } catch (err) {
        if (err?.status === 409) {
          setReloadNonce((n) => n + 1);
          return { ok: true, alreadyExists: true, symbol: sym };
        }
        const msg = err?.message || `Gagal menambahkan ${sym} ke watchlist.`;
        setDbState((prev) => ({ ...prev, error: msg }));
        return { ok: false, message: msg };
      } finally {
        setSymbolPending(sym, false);
      }
    },
    [setSymbolPending, userId]
  );

  const removeFromWatchlist = useCallback(
    async (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym) return { ok: false, message: "Kode saham tidak valid." };

      if (!userId) {
        const current = readWatchlistSymbols();
        const updated = writeWatchlistSymbols(current.filter((s) => s !== sym));
        setGuestSymbols(updated);
        return { ok: true, symbol: sym };
      }

      const snapshot = dbItemsRef.current;
      setSymbolPending(sym, true);
      setDbState((prev) => ({
        ...prev,
        ownerId: userId,
        items: (prev.ownerId === userId ? prev.items : []).filter(
          (item) => item.symbol !== sym
        ),
        error: null,
      }));

      try {
        await watchlistApi.remove(sym);
        return { ok: true, symbol: sym };
      } catch (err) {
        if (err?.status === 404) {
          return { ok: true, symbol: sym };
        }
        const msg = err?.message || `Gagal menghapus ${sym} dari watchlist.`;
        setDbState((prev) => ({
          ...prev,
          ownerId: userId,
          items: snapshot,
          error: msg,
        }));
        return { ok: false, message: msg };
      } finally {
        setSymbolPending(sym, false);
      }
    },
    [setSymbolPending, userId]
  );

  const toggleWatchlist = useCallback(
    async (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym) return { ok: false };

      const exists = userId
        ? dbItemsRef.current.some((item) => item.symbol === sym)
        : readWatchlistSymbols().includes(sym);

      if (exists) {
        return removeFromWatchlist(sym);
      }
      return addToWatchlist(sym);
    },
    [addToWatchlist, removeFromWatchlist, userId]
  );

  const isLoadingDb = Boolean(requestKey) && dbState.loadedKey !== requestKey;
  const activeError = userId && dbState.ownerId === userId ? dbState.error : null;

  const value = useMemo(
    () => ({
      watchlistSymbols,
      watchlistItems: activeDbItems,
      isAuthenticated: Boolean(userId),
      isLoading: Boolean(authLoading || isLoadingDb),
      error: activeError,
      pendingSymbols,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      refreshWatchlist,
    }),
    [
      watchlistSymbols,
      activeDbItems,
      userId,
      authLoading,
      isLoadingDb,
      activeError,
      pendingSymbols,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      refreshWatchlist,
    ]
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
}
