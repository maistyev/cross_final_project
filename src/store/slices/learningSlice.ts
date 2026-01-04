import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@learning_progress';

const XP_REWARDS = {
  LESSON_COMPLETE: 50,
  QUIZ_PERFECT: 100, // 100% score
  QUIZ_GOOD: 75,     // 80-99% score
  QUIZ_PASS: 50,     // 60-79% score
  QUIZ_FAIL: 10,     // < 60% score
};

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: number;
  quizScore?: number;
  xpEarned: number;
}

export interface LearningState {
  completedLessons: string[];
  lessonProgress: Record<string, LessonProgress>;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

const initialState: LearningState = {
  completedLessons: [],
  lessonProgress: {},
  status: 'idle',
  error: null,
};

export const fetchLearning = createAsyncThunk('learning/fetch', async () => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        completedLessons: parsed.completedLessons || [],
        lessonProgress: parsed.lessonProgress || {},
      };
    }
    return initialState;
  } catch (error) {
    console.error('Error loading learning progress:', error);
    return initialState;
  }
});

const calculateQuizXP = (score: number): number => {
  if (score >= 100) return XP_REWARDS.QUIZ_PERFECT;
  if (score >= 80) return XP_REWARDS.QUIZ_GOOD;
  if (score >= 60) return XP_REWARDS.QUIZ_PASS;
  return XP_REWARDS.QUIZ_FAIL;
};

export const completeLesson = createAsyncThunk(
  'learning/completeLesson',
  async (
    { lessonId, quizScore }: { lessonId: string; quizScore?: number },
    { getState }
  ) => {
    const state = getState() as { learning: LearningState };
    
    let xpEarned = XP_REWARDS.LESSON_COMPLETE;
    if (quizScore !== undefined) {
      xpEarned += calculateQuizXP(quizScore);
    }

    const progress: LessonProgress = {
      lessonId,
      completed: true,
      completedAt: Date.now(),
      quizScore,
      xpEarned,
    };

    const newCompletedLessons = state.learning.completedLessons.includes(lessonId)
      ? state.learning.completedLessons
      : [...state.learning.completedLessons, lessonId];

    const newLessonProgress = {
      ...state.learning.lessonProgress,
      [lessonId]: progress,
    };

    const newState = {
      completedLessons: newCompletedLessons,
      lessonProgress: newLessonProgress,
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));

    return { lessonId, progress, xpEarned };
  }
);

export const startLesson = createAsyncThunk(
  'learning/startLesson',
  async (lessonId: string) => {
    return { lessonId, startedAt: Date.now() };
  }
);

const learningSlice = createSlice({
  name: 'learning',
  initialState,
  reducers: {
    resetProgress: (state) => {
      state.completedLessons = [];
      state.lessonProgress = {};
      AsyncStorage.removeItem(STORAGE_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLearning.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchLearning.fulfilled, (state, action) => {
        state.completedLessons = action.payload.completedLessons;
        state.lessonProgress = action.payload.lessonProgress;
        state.status = 'idle';
      })
      .addCase(fetchLearning.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to load learning progress';
      })
      .addCase(completeLesson.fulfilled, (state, action) => {
        const { lessonId, progress } = action.payload;
        if (!state.completedLessons.includes(lessonId)) {
          state.completedLessons.push(lessonId);
        }
        state.lessonProgress[lessonId] = progress;
      });
  },
});

export const { resetProgress } = learningSlice.actions;
export default learningSlice.reducer;
