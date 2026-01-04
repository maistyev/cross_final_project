export interface ExchangeRatesResponse {
  base: string;
  date: string;
  rates: {
    [currencyCode: string]: number;
  };
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

export interface APIError {
  message: string;
  code?: string;
}

export interface CachedRates {
  rates: ExchangeRatesResponse;
  timestamp: number;
}
