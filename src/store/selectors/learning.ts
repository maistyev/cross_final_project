import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { LESSONS } from '@/constants/lessons';
import { LessonProgress } from '../slices/learningSlice';

export const selectLearning = (state: RootState) => state.learning;

export const selectCompletedLessons = (state: RootState) => state.learning.completedLessons;

export const selectLessonProgress = (state: RootState) => state.learning.lessonProgress;

export const selectIsLessonCompleted = (lessonId: string) =>
  createSelector([selectCompletedLessons], (completedLessons) =>
    completedLessons.includes(lessonId)
  );

export const selectLessonProgressById = (lessonId: string) =>
  createSelector([selectLessonProgress], (lessonProgress) => lessonProgress[lessonId]);

export const selectLearningProgressPercentage = createSelector(
  [selectCompletedLessons],
  (completedLessons) => {
    const totalLessons = LESSONS.length;
    if (totalLessons === 0) return 0;
    return Math.round((completedLessons.length / totalLessons) * 100);
  }
);

export const selectTotalLearningXP = createSelector([selectLessonProgress], (lessonProgress) => {
  return Object.values<LessonProgress>(lessonProgress).reduce((total: number, progress: LessonProgress) => {
    return total + (progress.xpEarned || 0);
  }, 0);
});

export const selectCompletedLessonsCount = createSelector(
  [selectCompletedLessons],
  (completedLessons) => completedLessons.length
);

export const selectAverageQuizScore = createSelector([selectLessonProgress], (lessonProgress) => {
  const allProgress = Object.values<LessonProgress>(lessonProgress);
  const progressWithScores = allProgress.filter(
    (progress: LessonProgress) => progress.quizScore !== undefined
  );

  if (progressWithScores.length === 0) return 0;

  const totalScore = progressWithScores.reduce((sum: number, progress: LessonProgress) => {
    return sum + (progress.quizScore || 0);
  }, 0);

  return Math.round(totalScore / progressWithScores.length);
});

export const selectAllLessonsCompleted = createSelector(
  [selectCompletedLessons],
  (completedLessons) => {
    return completedLessons.length >= LESSONS.length;
  }
);
