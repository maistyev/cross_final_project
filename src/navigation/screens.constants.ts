//Константи назв екранів для типобезпечної навігації

export const SCREENS = {
  // Root Stack Navigator
  MAIN: 'Main',
  LESSON: 'Lesson',
  QUIZ: 'Quiz',

  // Bottom Tab Navigator
  HOME: 'Home',
  LEARN: 'Learn',
  PROFILE: 'Profile',
} as const;

export type ScreenNames = typeof SCREENS[keyof typeof SCREENS];
