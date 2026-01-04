import { MD3Theme } from 'react-native-paper';

export interface CustomColors {
  income: string;
  expense: string;
  warning: string;
  success: string;
}

/**
 * Розширена тема Material Design 3 з custom кольорами
 */
export interface AppTheme extends MD3Theme {
  colors: MD3Theme['colors'] & {
    custom: CustomColors;
  };
}

/**
 * Type guard для перевірки наявності custom colors
 */
export const isAppTheme = (theme: MD3Theme): theme is AppTheme => {
  return 'custom' in theme.colors;
};
