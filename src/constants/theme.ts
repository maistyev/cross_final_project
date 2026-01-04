import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { AppTheme } from '@/types/theme';

/**
 * Light theme configuration
 */
export const lightTheme: AppTheme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#6200EE',
        primaryContainer: '#EADDFF',
        secondary: '#03DAC6',
        secondaryContainer: '#CEF6F2',
        background: '#F5F5F5',
        surface: '#FFFFFF',
        error: '#B00020',
        custom: {
            income: '#4CAF50',
            expense: '#F44336',
            warning: '#FFC107',
            success: '#4CAF50',
        }
    },
    roundness: 12,
};

/**
 * Dark theme configuration
 */
export const darkTheme: AppTheme = {
    ...MD3DarkTheme,
    colors: {
        ...MD3DarkTheme.colors,
        primary: '#BB86FC',
        primaryContainer: '#3700B3',
        secondary: '#03DAC6',
        secondaryContainer: '#005047',
        background: '#121212',
        surface: '#1E1E1E',
        surfaceVariant: '#2A2A2A',
        error: '#CF6679',
        onSurface: '#E0E0E0',
        onSurfaceVariant: '#B0B0B0',
        custom: {
            income: '#66BB6A',
            expense: '#EF5350',
            warning: '#FFCA28',
            success: '#66BB6A',
        }
    },
    roundness: 12,
};

/**
 * Default theme (light)
 * @deprecated Use lightTheme or darkTheme directly
 */
export const theme = lightTheme;
