import React, { useMemo, useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTheme, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { TransactionItem } from '@/components/features/TransactionItem';
import { TransactionDetailsModal } from '@/components/features/TransactionDetailsModal';
import { Transaction } from '@/types';
import { getCurrencySymbol } from '@/constants/currencies';
import { useUserSettings } from '@/contexts';
import { useAppSelector } from '@/store/hooks';
import { RootStackParamList } from '@/navigation';
import { AppTheme } from '@/types/theme';
import { useExchangeRates } from '@/hooks/useExchangeRates';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const TransactionsScreen = () => {
  const theme = useTheme<AppTheme>();
  const navigation = useNavigation<NavigationProp>();
  const { settings } = useUserSettings();
  const selectedCurrency = settings.currency;

  // Отримуємо всі транзакції з Redux
  const { transactions } = useAppSelector(state => state.transactions);

  // Завантаження курсів валют
  const { data: exchangeRates } = useExchangeRates();
  const { convert } = useCurrencyConverter(exchangeRates);

  // Конвертація суми
  const convertAmount = useCallback((amount: number): number => {
    return convert(amount, 'UAH', selectedCurrency);
  }, [convert, selectedCurrency]);

  // Стан для модального вікна деталей
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Обробник відкриття деталей транзакції
  const handleTransactionPress = useCallback((transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDetailsModalVisible(true);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setDetailsModalVisible(false);
    setSelectedTransaction(null);
  }, []);

  // Групування транзакцій за датою
  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: typeof transactions } = {};

    transactions.forEach(transaction => {
      const date = new Date(transaction.date * 1000);
      const dateKey = date.toLocaleDateString('uk-UA', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(transaction);
    });

    return groups;
  }, [transactions]);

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
    backButton: {
      alignSelf: 'flex-start',
      marginBottom: 0,
      marginLeft: -8,
    },
    headerTitle: {
      color: '#FFF',
    },
    headerSubtitle: {
      color: '#FFF',
      opacity: 0.8,
    },
    content: {
      padding: 16,
    },
    dateSection: {
      marginBottom: 24,
    },
    dateHeader: {
      marginBottom: 12,
      color: theme.colors.onSurfaceVariant,
      fontWeight: 'bold',
    },
    transactionCard: {
      marginBottom: 8,
      padding: 0,
    },
    emptyState: {
      padding: 32,
      alignItems: 'center',
    },
    emptyText: {
      marginTop: 16,
      textAlign: 'center',
      color: theme.colors.onSurfaceVariant,
    },
  });

  return (
    <View style={styles.container}>
      {/* Заголовок */}
      <View style={styles.header}>
        <IconButton
          icon="arrow-left"
          iconColor="#FFF"
          size={24}
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        />
        <AppText variant="headlineMedium" style={styles.headerTitle}>
          Всі транзакції
        </AppText>
        <AppText variant="bodyMedium" style={styles.headerSubtitle}>
          Загалом: {transactions.length} транзакцій
        </AppText>
      </View>

      <ScrollView style={styles.content}>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <AppText variant="displaySmall">📝</AppText>
            <AppText variant="bodyLarge" style={styles.emptyText}>
              Немає жодної транзакції
            </AppText>
          </View>
        ) : (
          Object.entries(groupedTransactions).map(([date, transactionsInDate]) => (
            <View key={date} style={styles.dateSection}>
              <AppText variant="titleMedium" style={styles.dateHeader}>
                {date}
              </AppText>
              {transactionsInDate.map((transaction) => {
                const convertedTransaction: Transaction = {
                  ...transaction,
                  amount: convertAmount(transaction.amount),
                };

                return (
                  <AppCard key={transaction.id} style={styles.transactionCard}>
                    <TransactionItem
                      transaction={convertedTransaction}
                      currencySymbol={getCurrencySymbol(selectedCurrency)}
                      onPress={() => handleTransactionPress(transaction)}
                    />
                  </AppCard>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>

      {/* Модальне вікно деталей транзакції */}
      <TransactionDetailsModal
        visible={detailsModalVisible}
        transaction={selectedTransaction}
        currency={settings.currency}
        onClose={handleCloseDetails}
      />
    </View>
  );
};
