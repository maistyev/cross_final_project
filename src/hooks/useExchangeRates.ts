import { useState, useEffect, useCallback } from 'react';
import { ExchangeRatesResponse, APIError } from '../types/api';
import { fetchExchangeRates, hasFreshCache } from '../services/exchangeRatesService';

interface UseExchangeRatesResult {
  data: ExchangeRatesResponse | null;
  loading: boolean;
  error: APIError | null;
  refresh: () => Promise<void>;
  hasCachedData: boolean;
}

/**
 * Hook для завантаження курсів валют
 * @param baseCurrency - базова валюта (за замовчуванням UAH)
 * @param autoFetch - чи завантажувати автоматично при монтуванні (за замовчуванням true)
 * @returns стан з даними, loading, error та функцією refresh
 */
export function useExchangeRates(
  baseCurrency: string = 'UAH',
  autoFetch: boolean = true
): UseExchangeRatesResult {
  const [data, setData] = useState<ExchangeRatesResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<APIError | null>(null);
  const [hasCachedData, setHasCachedData] = useState<boolean>(false);

  /**
   * Функція для завантаження курсів валют
   */
  const fetchRates = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const rates = await fetchExchangeRates(baseCurrency);
      setData(rates);
    } catch (err) {
      const apiError = err as APIError;
      setError(apiError);
      console.error('Помилка завантаження курсів:', apiError);
    } finally {
      setLoading(false);
    }
  }, [baseCurrency]);

  /**
   * Перевіряє наявність кешованих даних
   */
  const checkCache = useCallback(async () => {
    const hasFresh = await hasFreshCache();
    setHasCachedData(hasFresh);
  }, []);

  /**
   * Автоматичне завантаження при монтуванні компонента
   */
  useEffect(() => {
    checkCache();
    
    if (autoFetch) {
      fetchRates();
    }
  }, [autoFetch, fetchRates, checkCache]);

  return {
    data,
    loading,
    error,
    refresh: fetchRates,
    hasCachedData,
  };
}
