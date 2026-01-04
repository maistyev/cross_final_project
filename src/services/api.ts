import { APIError } from '../types/api';


export const API_BASE_URL = 'https://api.exchangerate-api.com/v4';

/**
 * Альтернативний API (якщо основний не працює)
 */
export const API_FALLBACK_URL = 'https://api.frankfurter.app';

/**
 * Виконує GET запит до API
 * @param url - повний URL для запиту
 * @returns Promise з відповіддю API
 * @throws APIError якщо запит не вдався
 */
export async function fetchAPI<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw {
        message: `HTTP помилка: ${response.status}`,
        code: response.status.toString(),
      } as APIError;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw {
        message: 'Помилка з\'єднання. Перевірте інтернет.',
        code: 'NETWORK_ERROR',
      } as APIError;
    }

    throw error;
  }
}
