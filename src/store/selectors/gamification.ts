import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { getXPForNextLevel, ACHIEVEMENT_IDS } from '../slices/gamificationSlice';

export const selectGamification = (state: RootState) => state.gamification;

export const selectXP = (state: RootState) => state.gamification.xp;

export const selectLevel = (state: RootState) => state.gamification.level;

export const selectStreak = (state: RootState) => state.gamification.streak;

export const selectUnlockedAchievements = (state: RootState) =>
  state.gamification.unlockedAchievements;

export const selectXPToNextLevel = createSelector(
  [selectXP, selectLevel],
  (xp, level) => {
    const nextLevelXP = getXPForNextLevel(level);
    return Math.max(0, nextLevelXP - xp);
  }
);

export const selectLevelProgress = createSelector(
  [selectXP, selectLevel],
  (xp, level) => {
    const currentLevelXP = level === 1 ? 0 : getXPForNextLevel(level - 1);
    const nextLevelXP = getXPForNextLevel(level);
    const xpInCurrentLevel = xp - currentLevelXP;
    const xpNeededForLevel = nextLevelXP - currentLevelXP;

    if (xpNeededForLevel === 0) return 100;
    
    return Math.min(100, Math.round((xpInCurrentLevel / xpNeededForLevel) * 100));
  }
);

export const selectIsAchievementUnlocked = (achievementId: string) =>
  createSelector([selectUnlockedAchievements], (unlockedAchievements) =>
    unlockedAchievements.includes(achievementId)
  );

export const selectUnlockedAchievementsCount = createSelector(
  [selectUnlockedAchievements],
  (unlockedAchievements) => unlockedAchievements.length
);

export const selectCurrentStreak = createSelector(
  [selectStreak],
  (streak) => streak.current
);

export const selectLongestStreak = createSelector(
  [selectStreak],
  (streak) => streak.longest
);

export const selectIsActiveToday = createSelector(
  [selectStreak],
  (streak) => {
    const today = new Date().toISOString().split('T')[0];
    return streak.lastActiveDate === today;
  }
);

export const selectGamificationSummary = createSelector(
  [selectXP, selectLevel, selectStreak, selectUnlockedAchievements, selectXPToNextLevel],
  (xp, level, streak, achievements, xpToNextLevel) => ({
    xp,
    level,
    currentStreak: streak.current,
    longestStreak: streak.longest,
    achievementsCount: achievements.length,
    xpToNextLevel,
  })
);
