import React, { useCallback, useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useTheme, FAB } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { TransactionItem } from '@/components/features/TransactionItem';
import { LoadingSpinner } from '@/components/features/LoadingSpinner';
import { ErrorMessage } from '@/components/features/ErrorMessage';
import { AddTransactionModal } from '@/components/features/AddTransactionModal';
import { TransactionDetailsModal } from '@/components/features/TransactionDetailsModal';
import { Transaction } from '@/types';
import { useExchangeRates } from '@/hooks/useExchangeRates';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';
import { formatCurrency, getCurrencySymbol } from '@/constants/currencies';
import { useUserSettings } from '@/contexts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addTransaction } from '@/store/slices/transactionsSlice';
import { updateStreak, addXP } from '@/store/slices/gamificationSlice';
import { RootStackParamList } from '@/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavigationProp>();
  
  const { settings } = useUserSettings();
  const selectedCurrency = settings.currency;

  // Отримуємо транзакції та баланс з Redux
  const { transactions, balance, status } = useAppSelector(state => state.transactions);
  
  // Стан модального вікна
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Завантаження курсів валют з автоматичним fetch
  const { data: exchangeRates, loading, error, refresh } = useExchangeRates();
  const { convert } = useCurrencyConverter(exchangeRates);

  /**
   * Конвертує суму з UAH у вибрану валюту
   */
  const convertAmount = useCallback((amount: number): number => {
    return convert(amount, 'UAH', selectedCurrency);
  }, [convert, selectedCurrency]);

  /**
   * Форматує суму з валютою
   */
  const formatAmount = useCallback((amount: number): string => {
    const convertedAmount = convertAmount(amount);
    return formatCurrency(convertedAmount, selectedCurrency);
  }, [convertAmount, selectedCurrency]);

  const convertedBalance = useMemo(() => {
    return convertAmount(balance);
  }, [convertAmount, balance, selectedCurrency, exchangeRates]);

  // Показуємо останні 5 транзакцій
  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 5);
  }, [transactions]);

  // Обробник додавання транзакції
  const handleAddTransaction = useCallback(async (transaction: Omit<Transaction, 'id' | 'created_at'>) => {
    dispatch(addTransaction(transaction));
    await dispatch(addXP(5)); // Нараховуємо 5 XP за додавання транзакції
    await dispatch(updateStreak());
  }, [dispatch]);

  // Обробник відкриття деталей транзакції
  const handleTransactionPress = useCallback((transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDetailsModalVisible(true);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setDetailsModalVisible(false);
    setSelectedTransaction(null);
  }, []);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      padding: 16,
      paddingTop: 48,
      paddingBottom: 16,
      backgroundColor: theme.colors.primary,
    },
    headerTitle: {
      color: '#FFF',
    },
    currencyInfo: {
      color: '#FFF',
      opacity: 0.8,
      marginTop: 4,
    },
    balanceCard: {
      margin: 16,
      padding: 20,
      alignItems: 'center',
    },
    balanceLabel: {
      color: theme.colors.onSurfaceVariant,
      marginBottom: 8,
    },
    balanceAmount: {
      color: theme.colors.primary,
      fontWeight: 'bold',
    },
    originalAmount: {
      color: theme.colors.onSurfaceVariant,
      marginTop: 4,
    },
    warningCard: {
      marginHorizontal: 16,
      marginBottom: 16,
      padding: 12,
      backgroundColor: theme.colors.errorContainer,
    },
    warningText: {
      color: theme.colors.onErrorContainer,
    },
    section: {
      margin: 16,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitle: {
      color: theme.colors.onSurface,
    },
    viewAllButton: {
      marginRight: -8,
    },
    transactionMeta: {
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    originalTransactionAmount: {
      color: theme.colors.onSurfaceVariant,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.surfaceVariant,
      marginVertical: 8,
    },
    fab: {
      position: 'absolute',
      margin: 16,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.primary,
    },
    emptyState: {
      padding: 32,
      alignItems: 'center',
    },
    emptyIcon: {
      fontSize: 48,
      marginBottom: 16,
    },
    emptyText: {
      textAlign: 'center',
      color: theme.colors.onSurfaceVariant,
    },
  });

  if (loading && !exchangeRates) {
    return <LoadingSpinner message="Завантаження курсів валют..." />;
  }

  if (error && !exchangeRates) {
    return (
      <ErrorMessage
        message={error.message || 'Не вдалося завантажити курси валют'}
        onRetry={refresh}
      />
    );
  }
  
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
      >
      <View style={styles.header}>
        <AppText variant="headlineMedium" style={styles.headerTitle}>
          Головна
        </AppText>
        {selectedCurrency !== 'UAH' && (
          <AppText variant="bodySmall" style={styles.currencyInfo}>
            Валюта: {selectedCurrency} {getCurrencySymbol(selectedCurrency)}
          </AppText>
        )}
      </View>

      <AppCard style={styles.balanceCard}>
        <AppText variant="labelMedium" style={styles.balanceLabel}>
          Загальний баланс
        </AppText>
        <AppText variant="displaySmall" style={styles.balanceAmount}>
          {formatCurrency(convertedBalance, selectedCurrency)}
        </AppText>
        {selectedCurrency !== 'UAH' && exchangeRates && (
          <AppText variant="bodySmall" style={styles.originalAmount}>
            (₴{balance.toLocaleString('uk-UA')})
          </AppText>
        )}
      </AppCard>

      {error && exchangeRates && (
        <AppCard style={styles.warningCard}>
          <AppText variant="bodySmall" style={styles.warningText}>
            ⚠️ Використовуються кешовані курси валют від{' '}
            {new Date(exchangeRates.date).toLocaleDateString('uk-UA')}
          </AppText>
        </AppCard>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="titleMedium" style={styles.sectionTitle}>
            Останні транзакції
          </AppText>
          {transactions.length > 0 && (
            <AppButton
              mode="text"
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('Transactions')}
            >
              Всі →
            </AppButton>
          )}
        </View>

        <AppCard>
          {recentTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyIcon}>📝</AppText>
              <AppText variant="titleMedium" style={styles.emptyText}>
                Поки немає транзакцій
              </AppText>
              <AppText variant="bodySmall" style={[styles.emptyText, { marginTop: 8 }]}>
                Натисніть + щоб додати першу транзакцію
              </AppText>
            </View>
          ) : (
            recentTransactions.map((transaction, index) => {
              const convertedTransaction: Transaction = {
                ...transaction,
                amount: convertAmount(transaction.amount),
              };

              return (
                <View key={transaction.id}>
                  <TransactionItem 
                    transaction={convertedTransaction}
                    currencySymbol={getCurrencySymbol(selectedCurrency)}
                    onPress={() => handleTransactionPress(transaction)}
                  />
                  <View style={styles.transactionMeta}>
                    {selectedCurrency !== 'UAH' && (
                      <AppText variant="labelSmall" style={styles.originalTransactionAmount}>
                        (₴{transaction.amount.toLocaleString('uk-UA')})
                      </AppText>
                    )}
                  </View>
                  {index < recentTransactions.length - 1 && <View style={styles.divider} />}
                </View>
              );
            })
          )}
        </AppCard>
      </View>
      </ScrollView>

      {/* FAB кнопка для додавання транзакції */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        label="Додати"
        color="#FFFFFF"
      />

      {/* Модальне вікно додавання транзакції */}
      <AddTransactionModal
        visible={modalVisible}
        onDismiss={() => setModalVisible(false)}
        onAdd={handleAddTransaction}
      />

      {/* Модальне вікно деталей транзакції */}
      <TransactionDetailsModal
        visible={detailsModalVisible}
        transaction={selectedTransaction}
        currency={selectedCurrency}
        onClose={handleCloseDetails}
      />
    </View>
  );
};
