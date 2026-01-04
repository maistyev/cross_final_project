import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppText } from '../ui/AppText';
import { CategoryIcon } from './CategoryIcon';
import { Transaction } from '@/types';
import { useTheme } from 'react-native-paper';
import { AppTheme } from '@/types/theme';

interface TransactionItemProps {
    transaction: Transaction;
    onPress?: () => void;
    currencySymbol?: string;
}

export const TransactionItem = React.memo(({ transaction, onPress, currencySymbol = '₴' }: TransactionItemProps) => {
    const theme = useTheme() as AppTheme;

    // Мемоізація форматування дати
    const dateStr = useMemo(() => {
        return new Date(transaction.date * 1000).toLocaleString('uk-UA', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    }, [transaction.date]);

    // Мемоізація даних про транзакцію
    const transactionData = useMemo(() => {
        const isExpense = transaction.type === 'expense';
        const amountColor = isExpense ? theme.colors.error : theme.colors.custom.income;
        const sign = isExpense ? '-' : '+';

        const formattedAmount = transaction.amount.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        return { amountColor, sign, formattedAmount };
    }, [transaction.type, transaction.amount, theme.colors.error, theme.colors.custom.income]);

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <CategoryIcon
                icon={transaction.category_icon || '❓'}
                color={transaction.category_color || '#999'}
                size={40}
            />

            <View style={styles.content}>
                <AppText variant="titleMedium" numberOfLines={1}>
                    {transaction.category_name || 'Без категорії'}
                </AppText>
                <AppText variant="bodySmall" style={{ color: theme.colors.outline }}>
                    {transaction.note || dateStr}
                </AppText>
            </View>

            <View style={styles.amountContainer}>
                <AppText variant="titleMedium" style={{ color: transactionData.amountColor }}>
                    {`${transactionData.sign} ${transactionData.formattedAmount} ${currencySymbol}`}
                </AppText>
            </View>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 0.5,
        borderBottomColor: '#E0E0E0',
    },
    content: {
        flex: 1,
        marginLeft: 12,
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
});
