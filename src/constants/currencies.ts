import { Currency } from '../types/api';

/**
 * Список підтримуваних валют
 * Включає найпопулярніші валюти для українських користувачів
 */
export const CURRENCIES: Currency[] = [
  {
    code: 'UAH',
    name: 'Українська гривня',
    symbol: '₴',
    flag: '🇺🇦',
  },
  {
    code: 'USD',
    name: 'Долар США',
    symbol: '$',
    flag: '🇺🇸',
  },
  {
    code: 'EUR',
    name: 'Євро',
    symbol: '€',
    flag: '🇪🇺',
  },
  {
    code: 'GBP',
    name: 'Британський фунт',
    symbol: '£',
    flag: '🇬🇧',
  },
  {
    code: 'PLN',
    name: 'Польський злотий',
    symbol: 'zl',
    flag: '🇵🇱',
  },
];

/**
 * Знаходить валюту за кодом
 * @param code - код валюти (USD, EUR, тощо)
 * @returns об'єкт валюти або undefined
 */
export function getCurrencyByCode(code: string): Currency | undefined {
  return CURRENCIES.find((currency) => currency.code === code);
}

/**
 * Отримує символ валюти за кодом
 * @param code - код валюти
 * @returns символ валюти або код якщо символ не знайдено
 */
export function getCurrencySymbol(code: string): string {
  const currency = getCurrencyByCode(code);
  return currency?.symbol || code;
}

/**
 * Форматує суму з валютою
 * @param amount - сума
 * @param currencyCode - код валюти
 * @returns відформатована строка (наприклад, "1,234.56 ₴")
 */
export function formatCurrency(amount: number, currencyCode: string): string {
  const symbol = getCurrencySymbol(currencyCode);
  
  const formattedAmount = amount.toFixed(2);
  
  const parts = formattedAmount.split('.');
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const decimalPart = parts[1];
  const finalAmount = `${integerPart}.${decimalPart}`;
  
  // Для гривні символ після суми, для інших - перед
  if (currencyCode === 'UAH') {
    return `${finalAmount} ${symbol}`;
  }
  
  return `${symbol} ${finalAmount}`;
}
