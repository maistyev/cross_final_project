import { useMemo } from 'react';
import { ExchangeRatesResponse } from '../types/api';
import { convertCurrency } from '../services/exchangeRatesService';

/**
 * Hook для конвертації валют
 * @param rates - курси валют від API
 * @returns функція для конвертації сум
 */
export function useCurrencyConverter(rates: ExchangeRatesResponse | null) {
  /**
   * Мемоізована функція конвертації
   */
  const convert = useMemo(() => {
    return (amount: number, from: string, to: string): number => {
      if (!rates) {
        return amount;
      }

      return convertCurrency(amount, from, to, rates);
    };
  }, [rates]);

  /**
   * Перевіряє чи доступна конвертація
   */
  const isAvailable = rates !== null;

  /**
   * Отримує курс для конкретної валюти
   */
  const getRate = useMemo(() => {
    return (currencyCode: string): number | null => {
      if (!rates) return null;
      
      if (rates.base === currencyCode) return 1;
      
      return rates.rates[currencyCode] || null;
    };
  }, [rates]);

  return {
    convert,
    isAvailable,
    getRate,
    baseCurrency: rates?.base || 'UAH',
  };
}
