import React, { useMemo } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { Portal, useTheme } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { Transaction } from '@/types';
import { formatCurrency } from '@/constants/currencies';
import { AppTheme } from '@/types/theme';
import { useExchangeRates } from '@/hooks/useExchangeRates';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';

interface TransactionDetailsModalProps {
  visible: boolean;
  transaction: Transaction | null;
  currency: string;
  onClose: () => void;
}

export const TransactionDetailsModal: React.FC<TransactionDetailsModalProps> = ({
  visible,
  transaction,
  currency,
  onClose,
}) => {
  const theme = useTheme<AppTheme>();

  // Завантаження курсів валют
  const { data: exchangeRates } = useExchangeRates();
  const { convert } = useCurrencyConverter(exchangeRates);

  // Конвертація суми
  const convertedAmount = useMemo(() => {
    if (!transaction) return 0;
    return convert(transaction.amount, 'UAH', currency);
  }, [transaction, convert, currency]);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';
  const typeColor = isIncome ? theme.colors.custom.income : theme.colors.error;
  const typeLabel = isIncome ? 'Надходження' : 'Витрата';
  
  const date = new Date(transaction.date * 1000);
  const formattedDate = date.toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalCard: {
      width: '100%',
      maxWidth: 400,
      padding: 24,
    },
    header: {
      alignItems: 'center',
      marginBottom: 24,
      paddingTop: 8,
    },
    categoryIcon: {
      fontSize: 48,
      marginBottom: 12,
      lineHeight: 56,
    },
    categoryName: {
      marginBottom: 8,
      textAlign: 'center',
    },
    typeLabel: {
      color: typeColor,
      textAlign: 'center',
    },
    amountContainer: {
      alignItems: 'center',
      marginBottom: 24,
      paddingVertical: 20,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.colors.outline,
      minHeight: 80,
    },
    amount: {
      fontSize: 36,
      fontWeight: 'bold',
      color: typeColor,
      lineHeight: 44,
    },
    detailsSection: {
      marginBottom: 24,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    detailLabel: {
      color: theme.colors.onSurfaceVariant,
    },
    detailValue: {
      fontWeight: '600',
      textAlign: 'right',
      flex: 1,
      marginLeft: 16,
    },
    noteContainer: {
      marginBottom: 24,
      padding: 12,
      backgroundColor: theme.colors.surfaceVariant,
      borderRadius: 8,
    },
    noteLabel: {
      color: theme.colors.onSurfaceVariant,
      marginBottom: 4,
    },
    noteText: {
      lineHeight: 20,
    },
    closeButton: {
      marginTop: 8,
    },
  });

  return (
    <Portal>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <AppCard style={styles.modalCard}>
            {/* Заголовок з категорією */}
            <View style={styles.header}>
              <AppText style={styles.categoryIcon}>
                {transaction.category_icon || '💰'}
              </AppText>
              <AppText variant="titleLarge" style={styles.categoryName}>
                {transaction.category_name || 'Без категорії'}
              </AppText>
              <AppText variant="labelLarge" style={styles.typeLabel}>
                {typeLabel}
              </AppText>
            </View>

            {/* Сума */}
            <View style={styles.amountContainer}>
              <AppText style={styles.amount}>
                {isIncome ? '+' : '-'}{formatCurrency(convertedAmount, currency)}
              </AppText>
            </View>

            {/* Деталі */}
            <View style={styles.detailsSection}>
              <View style={styles.detailRow}>
                <AppText variant="bodyMedium" style={styles.detailLabel}>
                  Дата:
                </AppText>
                <AppText variant="bodyMedium" style={styles.detailValue}>
                  {formattedDate}
                </AppText>
              </View>

              <View style={styles.detailRow}>
                <AppText variant="bodyMedium" style={styles.detailLabel}>
                  Час:
                </AppText>
                <AppText variant="bodyMedium" style={styles.detailValue}>
                  {formattedTime}
                </AppText>
              </View>
            </View>

            {/* Нотатка */}
            {transaction.note && (
              <View style={styles.noteContainer}>
                <AppText variant="labelMedium" style={styles.noteLabel}>
                  Нотатка:
                </AppText>
                <AppText variant="bodyMedium" style={styles.noteText}>
                  {transaction.note}
                </AppText>
              </View>
            )}

            {/* Кнопка закриття */}
            <AppButton
              mode="contained"
              onPress={onClose}
              style={styles.closeButton}
            >
              Закрити
            </AppButton>
          </AppCard>
        </View>
      </Modal>
    </Portal>
  );
};
