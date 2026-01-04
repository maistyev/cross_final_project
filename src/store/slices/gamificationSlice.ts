import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@gamification_data';

const LEVEL_THRESHOLDS = [
  0,     // Level 1
  100,   // Level 2
  250,   // Level 3
  500,   // Level 4
  1000,  // Level 5
  2000,  // Level 6
  3500,  // Level 7
  5500,  // Level 8
  8000,  // Level 9
  11000, // Level 10
];

export const ACHIEVEMENT_IDS = {
  FIRST_LESSON: 'first-lesson',
  FIVE_LESSONS: 'five-lessons',
  ALL_LESSONS: 'all-lessons',
  STREAK_3: 'streak-3',
  STREAK_7: 'streak-7',
  STREAK_30: 'streak-30',
  LEVEL_5: 'level-5',
  LEVEL_10: 'level-10',
  PERFECT_QUIZ: 'perfect-quiz',
};

export interface Streak {
  current: number;
  longest: number;
  lastActiveDate: string; // ISO date string (YYYY-MM-DD)
}

export interface GamificationState {
  xp: number;
  level: number;
  streak: Streak;
  unlockedAchievements: string[];
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

const initialState: GamificationState = {
  xp: 0,
  level: 1,
  streak: {
    current: 0,
    longest: 0,
    lastActiveDate: '',
  },
  unlockedAchievements: [],
  status: 'idle',
  error: null,
};

const calculateLevel = (xp: number): number => {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      return i + 1;
    }
  }
  return 1;
};

export const getXPForNextLevel = (level: number): number => {
  if (level >= LEVEL_THRESHOLDS.length) {
    return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] + (level - LEVEL_THRESHOLDS.length + 1) * 5000;
  }
  return LEVEL_THRESHOLDS[level];
};

const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

const isConsecutiveDay = (lastDate: string, currentDate: string): boolean => {
  const last = new Date(lastDate);
  const current = new Date(currentDate);
  const diffTime = current.getTime() - last.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

export const fetchGamification = createAsyncThunk('gamification/fetch', async () => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        xp: parsed.xp || 0,
        level: parsed.level || 1,
        streak: parsed.streak || initialState.streak,
        unlockedAchievements: parsed.unlockedAchievements || [],
      };
    }
    return initialState;
  } catch (error) {
    console.error('Error loading gamification data:', error);
    return initialState;
  }
});

const saveToStorage = async (state: GamificationState) => {
  try {
    const data = {
      xp: state.xp,
      level: state.level,
      streak: state.streak,
      unlockedAchievements: state.unlockedAchievements,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving gamification data:', error);
  }
};

export const addXP = createAsyncThunk(
  'gamification/addXP',
  async (amount: number, { getState }) => {
    const state = getState() as { gamification: GamificationState };
    const newXP = state.gamification.xp + amount;
    const newLevel = calculateLevel(newXP);
    const leveledUp = newLevel > state.gamification.level;

    return { newXP, newLevel, leveledUp, xpGained: amount };
  }
);

export const updateStreak = createAsyncThunk(
  'gamification/updateStreak',
  async (_, { getState }) => {
    const state = getState() as { gamification: GamificationState };
    const today = getTodayDateString();
    const lastDate = state.gamification.streak.lastActiveDate;

    // Якщо вже оновлювали сьогодні, просто повертаємо поточний стан
    if (lastDate === today) {
      return state.gamification.streak;
    }

    let newCurrent = 1;
    let newLongest = state.gamification.streak.longest;

    // Якщо є попередня дата і це послідовний день
    if (lastDate && isConsecutiveDay(lastDate, today)) {
      newCurrent = state.gamification.streak.current + 1;
    } else if (!lastDate) {
      // Якщо це перший раз (немає попередньої дати)
      newCurrent = 1;
    }
    // Інакше серія скидається до 1 (пропущено день)

    if (newCurrent > newLongest) {
      newLongest = newCurrent;
    }

    return {
      current: newCurrent,
      longest: newLongest,
      lastActiveDate: today,
    };
  }
);

export const unlockAchievement = createAsyncThunk(
  'gamification/unlockAchievement',
  async (achievementId: string, { getState }) => {
    const state = getState() as { gamification: GamificationState };
    
    if (state.gamification.unlockedAchievements.includes(achievementId)) {
      return null;
    }

    return achievementId;
  }
);

const gamificationSlice = createSlice({
  name: 'gamification',
  initialState,
  reducers: {
    resetGamification: (state) => {
      state.xp = 0;
      state.level = 1;
      state.streak = {
        current: 0,
        longest: 0,
        lastActiveDate: '',
      };
      state.unlockedAchievements = [];
      AsyncStorage.removeItem(STORAGE_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGamification.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchGamification.fulfilled, (state, action) => {
        state.xp = action.payload.xp;
        state.level = action.payload.level;
        state.streak = action.payload.streak;
        state.unlockedAchievements = action.payload.unlockedAchievements;
        state.status = 'idle';
      })
      .addCase(fetchGamification.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to load gamification data';
      })
      .addCase(addXP.fulfilled, (state, action) => {
        const { newXP, newLevel, leveledUp } = action.payload;
        state.xp = newXP;
        state.level = newLevel;

        if (leveledUp) {
          if (newLevel === 5 && !state.unlockedAchievements.includes(ACHIEVEMENT_IDS.LEVEL_5)) {
            state.unlockedAchievements.push(ACHIEVEMENT_IDS.LEVEL_5);
          }
          if (newLevel === 10 && !state.unlockedAchievements.includes(ACHIEVEMENT_IDS.LEVEL_10)) {
            state.unlockedAchievements.push(ACHIEVEMENT_IDS.LEVEL_10);
          }
        }

        saveToStorage(state);
      })
      .addCase(updateStreak.fulfilled, (state, action) => {
        state.streak = action.payload;

        const current = action.payload.current;
        if (current >= 3 && !state.unlockedAchievements.includes(ACHIEVEMENT_IDS.STREAK_3)) {
          state.unlockedAchievements.push(ACHIEVEMENT_IDS.STREAK_3);
        }
        if (current >= 7 && !state.unlockedAchievements.includes(ACHIEVEMENT_IDS.STREAK_7)) {
          state.unlockedAchievements.push(ACHIEVEMENT_IDS.STREAK_7);
        }
        if (current >= 30 && !state.unlockedAchievements.includes(ACHIEVEMENT_IDS.STREAK_30)) {
          state.unlockedAchievements.push(ACHIEVEMENT_IDS.STREAK_30);
        }

        saveToStorage(state);
      })
      .addCase(unlockAchievement.fulfilled, (state, action) => {
        if (action.payload && !state.unlockedAchievements.includes(action.payload)) {
          state.unlockedAchievements.push(action.payload);
          saveToStorage(state);
        }
      });
  },
});

export const { resetGamification } = gamificationSlice.actions;
export default gamificationSlice.reducer;
