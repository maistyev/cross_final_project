import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '@/types';

const STORAGE_KEY = '@transactions_data';

export interface TransactionsState {
  transactions: Transaction[];
  balance: number;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

const initialState: TransactionsState = {
  transactions: [],
  balance: 0,
  status: 'idle',
  error: null,
};

/**
 * Завантаження транзакцій з AsyncStorage
 */
export const fetchTransactions = createAsyncThunk(
  'transactions/fetch',
  async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as Transaction[];
      }
      // Повертаємо початкові mock дані якщо немає збережених
      return getInitialMockTransactions();
    } catch (error) {
      console.error('Error loading transactions:', error);
      throw error;
    }
  }
);

/**
 * Збереження транзакцій в AsyncStorage
 */
const saveTransactions = async (transactions: Transaction[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Error saving transactions:', error);
    throw error;
  }
};

/**
 * Обчислення балансу на основі транзакцій
 */
const calculateBalance = (transactions: Transaction[]): number => {
  return transactions.reduce((total, transaction) => {
    if (transaction.type === 'income') {
      return total + transaction.amount;
    } else {
      return total - transaction.amount;
    }
  }, 0);
};

/**
 * Початкові mock дані
 */
function getInitialMockTransactions(): Transaction[] {
  const now = Math.floor(Date.now() / 1000);
  
  return [
    {
      id: '1',
      amount: 250,
      type: 'expense',
      category_id: 'cat-1',
      category_name: 'Їжа',
      category_icon: '🍕',
      category_color: '#FF6B6B',
      date: now - 3600,
      note: 'Обід у кафе',
      created_at: now,
    },
    {
      id: '2',
      amount: 3000,
      type: 'income',
      category_id: 'cat-2',
      category_name: 'Зарплата',
      category_icon: '💰',
      category_color: '#4CAF50',
      date: now - 86400,
      created_at: now,
    },
    {
      id: '3',
      amount: 150,
      type: 'expense',
      category_id: 'cat-3',
      category_name: 'Транспорт',
      category_icon: '🚗',
      category_color: '#2196F3',
      date: now - 172800,
      note: 'Заправка авто',
      created_at: now,
    },
    {
      id: '4',
      amount: 89,
      type: 'expense',
      category_id: 'cat-4',
      category_name: 'Розваги',
      category_icon: '🎬',
      category_color: '#FF9800',
      date: now - 259200,
      note: 'Кіно',
      created_at: now,
    },
    {
      id: '5',
      amount: 320,
      type: 'expense',
      category_id: 'cat-5',
      category_name: 'Комунальні',
      category_icon: '💡',
      category_color: '#9C27B0',
      date: now - 432000,
      note: 'Електроенергія',
      created_at: now,
    },
  ];
}

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    addTransaction: (state, action: PayloadAction<Omit<Transaction, 'id' | 'created_at'>>) => {
      const now = Math.floor(Date.now() / 1000);
      const newTransaction: Transaction = {
        ...action.payload,
        id: `txn-${now}-${Math.random().toString(36).substr(2, 9)}`,
        created_at: now,
      };
      
      state.transactions.unshift(newTransaction); // Додаємо на початок
      state.balance = calculateBalance(state.transactions);
      saveTransactions(state.transactions);
    },

    updateTransaction: (state, action: PayloadAction<{ id: string; updates: Partial<Transaction> }>) => {
      const { id, updates } = action.payload;
      const index = state.transactions.findIndex(t => t.id === id);
      
      if (index !== -1) {
        state.transactions[index] = {
          ...state.transactions[index],
          ...updates,
        };
        state.balance = calculateBalance(state.transactions);
        saveTransactions(state.transactions);
      }
    },

    deleteTransaction: (state, action: PayloadAction<string>) => {
      state.transactions = state.transactions.filter(t => t.id !== action.payload);
      state.balance = calculateBalance(state.transactions);
      saveTransactions(state.transactions);
    },

    clearAllTransactions: (state) => {
      state.transactions = [];
      state.balance = 0;
      saveTransactions(state.transactions);
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.status = 'idle';
        state.transactions = action.payload;
        state.balance = calculateBalance(action.payload);
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to load transactions';
      });
  },
});

export const {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  clearAllTransactions,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
