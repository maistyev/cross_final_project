import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExchangeRatesResponse, CachedRates } from '../types/api';
import { fetchAPI, API_BASE_URL } from './api';

/**
 * Ключ для збереження курсів валют в AsyncStorage
 */
const CACHE_KEY = '@exchange_rates_cache';

/**
 * Ключ для збереження вибраної валюти
 */
const SELECTED_CURRENCY_KEY = '@selected_currency';

/**
 * Час життя кешу (24 години)
 * Курси валют оновлюються раз на добу
 */
const CACHE_DURATION = 24 * 60 * 60 * 1000;

/**
 * Отримує курси валют для базової валюти
 * @param baseCurrency - базова валюта (за замовчуванням UAH)
 * @returns Promise з курсами валют
 */
export async function fetchExchangeRates(
  baseCurrency: string = 'UAH'
): Promise<ExchangeRatesResponse> {
  const url = `${API_BASE_URL}/latest/${baseCurrency}`;
  
  try {
    const data = await fetchAPI<ExchangeRatesResponse>(url);
    
    // Зберігаємо в кеш після успішного запиту
    await cacheRates(data);
    
    return data;
  } catch (error) {
    console.error('Помилка завантаження курсів валют:', error);
    
    // Якщо запит не вдався, спробуємо завантажити з кешу
    const cachedData = await getCachedRates();
    if (cachedData) {
      console.log('Використовуємо кешовані дані');
      return cachedData.rates;
    }
    
    throw error;
  }
}

/**
 * Конвертує суму з однієї валюти в іншу
 * @param amount - сума для конвертації
 * @param fromCurrency - валюта джерела
 * @param toCurrency - цільова валюта
 * @param rates - курси валют
 * @returns сконвертована сума
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: ExchangeRatesResponse
): number {
  // Якщо валюти однакові, повертаємо оригінальну суму
  if (fromCurrency === toCurrency) {
    return amount;
  }

  // Якщо базова валюта співпадає з from, конвертуємо напряму
  if (rates.base === fromCurrency) {
    return amount * rates.rates[toCurrency];
  }

  // Якщо базова валюта співпадає з to, конвертуємо через зворотний курс
  if (rates.base === toCurrency) {
    return amount / rates.rates[fromCurrency];
  }

  // Інакше конвертуємо через базову валюту
  const amountInBase = amount / rates.rates[fromCurrency];
  return amountInBase * rates.rates[toCurrency];
}

/**
 * Зберігає курси валют в кеш
 * @param rates - курси валют
 */
async function cacheRates(rates: ExchangeRatesResponse): Promise<void> {
  try {
    const cacheData: CachedRates = {
      rates,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Помилка збереження в кеш:', error);
  }
}

/**
 * Отримує курси валют з кешу
 * @returns кешовані курси або null якщо кеш застарілий/відсутній
 */
async function getCachedRates(): Promise<CachedRates | null> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const cacheData: CachedRates = JSON.parse(cached);
    
    if (Date.now() - cacheData.timestamp > CACHE_DURATION) {
      console.log('Кеш застарів');
      return null;
    }

    return cacheData;
  } catch (error) {
    console.error('Помилка читання кешу:', error);
    return null;
  }
}

/**
 * Перевіряє чи доступні актуальні дані в кеші
 * @returns true якщо є свіжі кешовані дані
 */
export async function hasFreshCache(): Promise<boolean> {
  const cached = await getCachedRates();
  return cached !== null;
}

/**
 * Зберігає вибрану користувачем валюту
 * @param currencyCode - код валюти (USD, EUR, тощо)
 */
export async function saveSelectedCurrency(currencyCode: string): Promise<void> {
  try {
    await AsyncStorage.setItem(SELECTED_CURRENCY_KEY, currencyCode);
  } catch (error) {
    console.error('Помилка збереження валюти:', error);
  }
}

/**
 * Отримує вибрану користувачем валюту
 * @returns код валюти або 'UAH' за замовчуванням
 */
export async function getSelectedCurrency(): Promise<string> {
  try {
    const currency = await AsyncStorage.getItem(SELECTED_CURRENCY_KEY);
    return currency || 'UAH';
  } catch (error) {
    console.error('Помилка читання валюти:', error);
    return 'UAH';
  }
}
