import { useCallback, useEffect, useRef, useState } from "react";
import { marketApi } from "../services/apiClient";
import { fetchMarketSentimentSnapshot } from "../lib/api";

export function useMarketSentiment({ initialPeriod = "1m", initialIndex = "IHSG" } = {}) {
  const [period, setPeriod] = useState(initialPeriod);
  const [domesticIndex, setDomesticIndex] = useState(initialIndex);
  const [data, setData] = useState(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [missingSources, setMissingSources] = useState([]);
  const [reloadNonce, setReloadNonce] = useState(0);
  const forceRefreshRef = useRef(false);

  const [customSynthesis, setCustomSynthesis] = useState(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiError, setAiError] = useState(null);

  const requestKey = `${domesticIndex}|${period}|${reloadNonce}`;
  const isLoading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    const shouldForce = forceRefreshRef.current;
    forceRefreshRef.current = false;

    fetchMarketSentimentSnapshot({
      period,
      index: domesticIndex,
      refresh: shouldForce,
      signal: controller.signal,
    })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setData(payload || null);
        setError(null);
        setErrorCode(null);
        setMissingSources([]);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        const code = err?.code || null;
        setErrorCode(code);
        if (code === "INCOMPLETE_MARKET_DATA") {
          setData(null);
          setError("Data pasar belum lengkap");
          const sources = err?.payload?.error?.details?.missingSources || [];
          setMissingSources(Array.isArray(sources) ? sources : []);
        } else {
          setError(err?.message || "Gagal memuat data Market & Sentiment dari server.");
          setMissingSources([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [domesticIndex, period, requestKey]);

  const refreshMarket = useCallback(() => {
    forceRefreshRef.current = true;
    setReloadNonce((n) => n + 1);
  }, []);

  const requestAiSynthesis = useCallback(async (focusText = "") => {
    setIsAnalyzingAi(true);
    setAiError(null);
    try {
      const res = await marketApi.analyzeMarketSentiment({
        focus: String(focusText || "").trim(),
      });
      if (res?.data) {
        setCustomSynthesis(res.data);
      }
    } catch (err) {
      setAiError(err?.message || "Gagal menyusun sintesis sentimen pasar.");
    } finally {
      setIsAnalyzingAi(false);
    }
  }, []);

  const activeSynthesis = customSynthesis || data?.synthesis || null;

  return {
    period,
    setPeriod,
    domesticIndex,
    setDomesticIndex,
    data,
    activeSynthesis,
    hasCustomSynthesis: Boolean(customSynthesis),
    isLoading: isLoading && !data,
    isRefreshing: isLoading && Boolean(data),
    error,
    errorCode,
    missingSources,
    refreshMarket,
    isAnalyzingAi,
    aiError,
    requestAiSynthesis,
  };
}
