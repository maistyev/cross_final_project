import React, { useMemo, useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTheme, SegmentedButtons } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { PieChart } from '@/components/features/PieChart';
import { BarChart } from '@/components/features/BarChart';
import { formatCurrency } from '@/constants/currencies';
import { useUserSettings } from '@/contexts';
import { AppTheme } from '@/types/theme';
import { useAppSelector } from '@/store/hooks';
import { useExchangeRates } from '@/hooks/useExchangeRates';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';

type Period = 'week' | 'month' | 'year';

export const StatisticsScreen = () => {
  const theme = useTheme<AppTheme>();
  const { settings } = useUserSettings();
  const [period, setPeriod] = useState<Period>('month');

  // Отримуємо транзакції з Redux
  const { transactions } = useAppSelector(state => state.transactions);

  // Хуки для конверсії валют
  const { data: exchangeRates } = useExchangeRates();
  const { convert } = useCurrencyConverter(exchangeRates);

  // Функція конверсії
  const convertAmount = useCallback((amount: number): number => {
    return convert(amount, 'UAH', settings.currency);
  }, [convert, settings.currency]);

  // Обчислення загальних витрат та доходів з конверсією
  const summary = useMemo(() => {
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const convertedExpenses = convertAmount(expenses);
    const convertedIncome = convertAmount(income);
    const convertedBalance = convertedIncome - convertedExpenses;

    return {
      expenses: convertedExpenses,
      income: convertedIncome,
      balance: convertedBalance,
      savingsRate: convertedIncome > 0 ? ((convertedIncome - convertedExpenses) / convertedIncome * 100).toFixed(1) : '0',
    };
  }, [transactions, convertAmount]);

  // Дані для кругової діаграми (витрати по категоріях) з конверсією
  const expensesByCategory = useMemo(() => {
    const categoryMap = new Map<string, { label: string; value: number; color: string }>();

    transactions
      .filter(t => t.type === 'expense')
      .forEach(transaction => {
        const existing = categoryMap.get(transaction.category_id);
        if (existing) {
          existing.value += transaction.amount;
        } else {
          categoryMap.set(transaction.category_id, {
            label: transaction.category_name || 'Без категорії',
            value: transaction.amount,
            color: transaction.category_color || '#999999',
          });
        }
      });

    // Конвертуємо суми для кожної категорії
    return Array.from(categoryMap.values())
      .map(category => ({
        ...category,
        value: convertAmount(category.value),
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, convertAmount]);

  // Дані для стовпчастої діаграми (порівняння доходів та витрат)
  const incomeVsExpenses = useMemo(() => {
    return [
      {
        label: 'Доходи',
        value: Math.round(summary.income),
        color: theme.colors.custom.income,
      },
      {
        label: 'Витрати',
        value: Math.round(summary.expenses),
        color: theme.colors.error,
      },
      {
        label: 'Баланс',
        value: Math.round(summary.balance),
        color: summary.balance >= 0 ? theme.colors.custom.income : theme.colors.error,
      },
    ];
  }, [summary, theme]);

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
    content: {
      padding: 16,
    },
    periodSelector: {
      marginBottom: 16,
    },
    summaryCard: {
      marginBottom: 16,
      padding: 16,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginVertical: 4,
    },
    summaryLabel: {
      color: theme.colors.onSurfaceVariant,
    },
    summaryValue: {
      fontWeight: 'bold',
    },
    incomeValue: {
      color: theme.colors.custom.income,
    },
    expenseValue: {
      color: theme.colors.error,
    },
    balanceValue: {
      color: summary.balance >= 0 ? theme.colors.custom.income : theme.colors.error,
    },
    chartCard: {
      marginBottom: 16,
      padding: 16,
    },
    chartTitle: {
      marginBottom: 16,
      fontWeight: 'bold',
    },
    savingsCard: {
      marginBottom: 16,
      padding: 16,
      backgroundColor: theme.colors.primaryContainer,
    },
    savingsText: {
      textAlign: 'center',
      marginBottom: 8,
    },
    savingsValue: {
      textAlign: 'center',
      fontWeight: 'bold',
      color: theme.colors.primary,
    },
    insightCard: {
      marginBottom: 32,
      padding: 16,
      backgroundColor: theme.colors.secondaryContainer,
    },
    insightText: {
      color: theme.colors.onSecondaryContainer,
      lineHeight: 20,
    },
  });

  return (
    <View style={styles.container}>
      {/* Заголовок */}
      <View style={styles.header}>
        <AppText variant="headlineMedium" style={styles.headerTitle}>
          📊 Статистика
        </AppText>
      </View>

      <ScrollView style={styles.content}>
        {/* Вибір періоду */}
        <SegmentedButtons
          value={period}
          onValueChange={(value) => setPeriod(value as Period)}
          buttons={[
            { value: 'week', label: 'Тиждень' },
            { value: 'month', label: 'Місяць' },
            { value: 'year', label: 'Рік' },
          ]}
          style={styles.periodSelector}
        />

        {/* Загальна інформація */}
        <AppCard style={styles.summaryCard}>
          <AppText variant="titleMedium" style={styles.chartTitle}>
            Фінансовий огляд
          </AppText>
          
          <View style={styles.summaryRow}>
            <AppText style={styles.summaryLabel}>Доходи:</AppText>
            <AppText style={[styles.summaryValue, styles.incomeValue]}>
              {formatCurrency(summary.income, settings.currency)}
            </AppText>
          </View>

          <View style={styles.summaryRow}>
            <AppText style={styles.summaryLabel}>Витрати:</AppText>
            <AppText style={[styles.summaryValue, styles.expenseValue]}>
              {formatCurrency(summary.expenses, settings.currency)}
            </AppText>
          </View>

          <View style={[styles.summaryRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.colors.outline }]}>
            <AppText style={[styles.summaryLabel, { fontWeight: 'bold' }]}>Баланс:</AppText>
            <AppText style={[styles.summaryValue, styles.balanceValue]}>
              {formatCurrency(summary.balance, settings.currency)}
            </AppText>
          </View>
        </AppCard>

        {/* Коефіцієнт збережень */}
        <AppCard style={styles.savingsCard}>
          <AppText variant="titleMedium" style={styles.savingsText}>
            💰 Коефіцієнт збережень
          </AppText>
          <AppText variant="headlineMedium" style={styles.savingsValue}>
            {summary.savingsRate}%
          </AppText>
        </AppCard>

        {/* Порівняння доходів та витрат */}
        <AppCard style={styles.chartCard}>
          <AppText variant="titleMedium" style={styles.chartTitle}>
            Порівняння
          </AppText>
          <BarChart data={incomeVsExpenses} width={320} height={220} />
        </AppCard>

        {/* Витрати по категоріях */}
        <AppCard style={styles.chartCard}>
          <AppText variant="titleMedium" style={styles.chartTitle}>
            Витрати по категоріях
          </AppText>
          <PieChart data={expensesByCategory} size={200} innerRadius={50} />
        </AppCard>

        {/* Фінансові поради */}
        <AppCard style={styles.insightCard}>
          <AppText variant="titleMedium" style={[styles.chartTitle, { color: theme.colors.onSecondaryContainer }]}>
            💡 Фінансові поради
          </AppText>
          <AppText style={styles.insightText}>
            {parseFloat(summary.savingsRate) >= 20
              ? 'Відмінно! Ви зберігаєте понад 20% доходів. Розгляньте можливість інвестування частини заощаджень.'
              : parseFloat(summary.savingsRate) >= 10
              ? 'Добре! Спробуйте збільшити коефіцієнт збережень до 20%, скоротивши необов\'язкові витрати.'
              : 'Рекомендуємо переглянути витрати. Намагайтеся зберігати щонайменше 10% доходів щомісяця.'}
          </AppText>
          <AppText style={[styles.insightText, { marginTop: 8 }]}>
            Найбільша категорія витрат: {expensesByCategory[0]?.label || 'Немає даних'} 
            ({expensesByCategory[0] ? formatCurrency(expensesByCategory[0].value, settings.currency) : '-'})
          </AppText>
        </AppCard>
      </ScrollView>
    </View>
  );
};
