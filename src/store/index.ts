import { configureStore, combineReducers } from '@reduxjs/toolkit';
import learningReducer from './slices/learningSlice';
import gamificationReducer from './slices/gamificationSlice';
import financialGoalsReducer from './slices/financialGoalsSlice';
import transactionsReducer from './slices/transactionsSlice';

const rootReducer = combineReducers({
  learning: learningReducer,
  gamification: gamificationReducer,
  financialGoals: financialGoalsReducer,
  transactions: transactionsReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['learning/fetchLearning/fulfilled', 'gamification/fetchGamification/fulfilled'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
