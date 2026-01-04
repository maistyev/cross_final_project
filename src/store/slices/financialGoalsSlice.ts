import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@financial_goals';

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  currency: 'UAH' | 'USD' | 'EUR' | 'GBP' | 'PLN';
  icon: string;
  color: string;
  deadline?: number; // Unix timestamp
  createdAt: number;
  updatedAt: number;
}

export interface FinancialGoalsState {
  goals: FinancialGoal[];
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

const initialState: FinancialGoalsState = {
  goals: [],
  status: 'idle',
  error: null,
};

/**
 * Завантаження фінансових цілей з AsyncStorage
 */
export const fetchGoals = createAsyncThunk(
  'financialGoals/fetch',
  async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as FinancialGoal[];
      }
      return [];
    } catch (error) {
      console.error('Error loading financial goals:', error);
      throw error;
    }
  }
);

/**
 * Збереження фінансових цілей в AsyncStorage
 */
const saveGoals = async (goals: FinancialGoal[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch (error) {
    console.error('Error saving financial goals:', error);
    throw error;
  }
};

const financialGoalsSlice = createSlice({
  name: 'financialGoals',
  initialState,
  reducers: {
    addGoal: (state, action: PayloadAction<Omit<FinancialGoal, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const now = Math.floor(Date.now() / 1000);
      const newGoal: FinancialGoal = {
        ...action.payload,
        id: `goal-${now}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: now,
        updatedAt: now,
      };
      
      state.goals.push(newGoal);
      saveGoals(state.goals);
    },

    updateGoal: (state, action: PayloadAction<{ id: string; updates: Partial<FinancialGoal> }>) => {
      const { id, updates } = action.payload;
      const goalIndex = state.goals.findIndex(g => g.id === id);
      
      if (goalIndex !== -1) {
        state.goals[goalIndex] = {
          ...state.goals[goalIndex],
          ...updates,
          updatedAt: Math.floor(Date.now() / 1000),
        };
        saveGoals(state.goals);
      }
    },

    deleteGoal: (state, action: PayloadAction<string>) => {
      state.goals = state.goals.filter(g => g.id !== action.payload);
      saveGoals(state.goals);
    },

    contributeToGoal: (state, action: PayloadAction<{ id: string; amount: number }>) => {
      const { id, amount } = action.payload;
      const goal = state.goals.find(g => g.id === id);
      
      if (goal) {
        goal.currentAmount = Math.min(goal.currentAmount + amount, goal.targetAmount);
        goal.updatedAt = Math.floor(Date.now() / 1000);
        saveGoals(state.goals);
      }
    },

    resetGoalProgress: (state, action: PayloadAction<string>) => {
      const goal = state.goals.find(g => g.id === action.payload);
      if (goal) {
        goal.currentAmount = 0;
        goal.updatedAt = Math.floor(Date.now() / 1000);
        saveGoals(state.goals);
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchGoals.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchGoals.fulfilled, (state, action) => {
        state.status = 'idle';
        state.goals = action.payload;
      })
      .addCase(fetchGoals.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to load financial goals';
      });
  },
});

export const {
  addGoal,
  updateGoal,
  deleteGoal,
  contributeToGoal,
  resetGoalProgress,
} = financialGoalsSlice.actions;

export default financialGoalsSlice.reducer;
