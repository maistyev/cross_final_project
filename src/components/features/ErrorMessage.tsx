import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { theme } from '../../constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  showIcon?: boolean;
}

/**
 * Компонент для відображення помилок
 * @param message - текст помилки
 * @param onRetry - функція для повторної спроби
 * @param showIcon - чи показувати іконку помилки
 */
export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onRetry,
  showIcon = true,
}) => {
  return (
    <View style={styles.container}>
      {showIcon && (
        <MaterialCommunityIcons
          name="alert-circle-outline"
          size={48}
          color={theme.colors.error}
          style={styles.icon}
        />
      )}
      <AppText style={styles.message} variant="bodyMedium">
        {message}
      </AppText>
      {onRetry && (
        <AppButton
          onPress={onRetry}
          style={styles.button}
        >
          Спробувати знову
        </AppButton>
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
  icon: {
    marginBottom: 16,
  },
  message: {
    textAlign: 'center',
    color: theme.colors.error,
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});
