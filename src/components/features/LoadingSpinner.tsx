import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { AppText } from '../ui/AppText';
import { theme } from '../../constants/theme';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
}

/**
 * Компонент індикатора завантаження
 * @param message - текст який відображається під індикатором
 * @param size - розмір індикатора
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Завантаження...',
  size = 'large',
}) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={theme.colors.primary} />
      {message && (
        <AppText style={styles.message} variant="bodyMedium">
          {message}
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    marginTop: 12,
    color: theme.colors.onSurfaceVariant,
  },
});
