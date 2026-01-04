// ==========================================
// ТИПИ ДЛЯ ТРАНЗАКЦІЙ
// ==========================================

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category_id: string;
  date: number; // Unix timestamp
  note?: string | null;
  created_at: number;
  // Joined з категорії
  category_name?: string;
  category_icon?: string;
  category_color?: string;
}

export interface TransactionInput {
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: number;
  note?: string;
}

export interface TransactionFilter {
  period?: 'week' | 'month' | 'year' | 'all';
  type?: TransactionType | 'all';
  categoryId?: string | null;
  startDate?: number;
  endDate?: number;
}

// ==========================================
// ТИПИ ДЛЯ КАТЕГОРІЙ
// ==========================================

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  created_at: number;
}

export interface CategoryInput {
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

// ==========================================
// ТИПИ ДЛЯ ГЕЙМИФІКАЦІЇ
// ==========================================

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  // Примітка: condition видалено для спрощеної версії без Redux
}

export interface Streak {
  current: number;
  lastActiveDate: string | null; // ISO date string (YYYY-MM-DD)
  longest: number;
}

export interface GamificationState {
  xp: number;
  level: number;
  streak: Streak;
  unlockedAchievements: string[]; // ID досягнень
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

// ==========================================
// ТИПИ ДЛЯ НАВЧАННЯ
// ==========================================

export interface Lesson {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'basics' | 'budgeting' | 'saving' | 'investing';
  duration: number; // хвилини
  xpReward: number;
  content: LessonContent[];
}

export interface LessonContent {
  type: 'text' | 'tip' | 'example';
  content: string;
}

export interface Quiz {
  id: string;
  lessonId: string;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // індекс правильної відповіді
  explanation: string;
}

export interface QuizResult {
  id: string;
  lessonId: string;
  score: number;
  totalQuestions: number;
  completedAt: number;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: number;
  quizScore?: number; // % правильних відповідей
}

export interface LearningState {
  completedLessons: string[]; // ID завершених уроків
  lessonProgress: Record<string, LessonProgress>;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

// ==========================================
// ТИПИ ДЛЯ КОРИСТУВАЧА
// ==========================================

export interface UserSettings {
  currency: 'UAH' | 'USD' | 'EUR';
  language: 'uk' | 'en';
  notifications: boolean;
  theme: 'light' | 'dark' | 'auto';
}

export interface UserState {
  settings: UserSettings;
  onboardingCompleted: boolean;
  name?: string;
}

// ==========================================
// ТИПИ ДЛЯ АНАЛІТИКИ
// ==========================================

export interface ExpenseByCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
  total: number;
  count: number;
  percentage?: number;
}

export interface MonthlyTrend {
  month: string; // YYYY-MM
  income: number;
  expense: number;
  balance: number;
}

export interface FinancialInsight {
  type: 'warning' | 'success' | 'info';
  title: string;
  description: string;
  icon: string;
}

// ==========================================
// ТИПИ ДЛЯ ВАЛЮТИ
// ==========================================

export interface ExchangeRate {
  code: string; // UAH, USD, EUR
  rate: number; // курс до базової валюти
  lastUpdated: number;
}

export interface CurrencyState {
  baseCurrency: 'UAH';
  rates: Record<string, ExchangeRate>;
  lastFetched: number | null;
}
