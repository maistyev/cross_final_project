import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Portal, Modal, TextInput, Button, SegmentedButtons, useTheme } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';
import { useUserSettings } from '@/contexts';
import { Transaction } from '@/types';
import { useExchangeRates } from '@/hooks/useExchangeRates';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const EXPENSE_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Їжа', icon: '🍕', color: '#FF6B6B' },
  { id: 'cat-3', name: 'Транспорт', icon: '🚗', color: '#2196F3' },
  { id: 'cat-4', name: 'Розваги', icon: '🎬', color: '#FF9800' },
  { id: 'cat-5', name: 'Комунальні', icon: '💡', color: '#9C27B0' },
  { id: 'cat-6', name: 'Одяг', icon: '👕', color: '#E91E63' },
  { id: 'cat-7', name: 'Здоров\'я', icon: '💊', color: '#F44336' },
  { id: 'cat-8', name: 'Освіта', icon: '📚', color: '#3F51B5' },
  { id: 'cat-9', name: 'Подарунки', icon: '🎁', color: '#9C27B0' },
];

const INCOME_CATEGORIES: Category[] = [
  { id: 'cat-2', name: 'Зарплата', icon: '💰', color: '#4CAF50' },
  { id: 'cat-10', name: 'Фріланс', icon: '💻', color: '#00BCD4' },
  { id: 'cat-11', name: 'Бонус', icon: '🎉', color: '#FFC107' },
  { id: 'cat-12', name: 'Інвестиції', icon: '📈', color: '#8BC34A' },
  { id: 'cat-13', name: 'Подарунок', icon: '🎁', color: '#FF9800' },
];

interface AddTransactionModalProps {
  visible: boolean;
  onDismiss: () => void;
  onAdd: (transaction: Omit<Transaction, 'id' | 'created_at'>) => void;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  visible,
  onDismiss,
  onAdd,
}) => {
  const theme = useTheme();
  const { settings } = useUserSettings();

  // Хуки для конверсії валют
  const { data: exchangeRates } = useExchangeRates();
  const { convert } = useCurrencyConverter(exchangeRates);

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [note, setNote] = useState('');

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleReset = () => {
    setAmount('');
    setSelectedCategory(null);
    setNote('');
  };

  const handleAdd = () => {
    const amountNum = parseFloat(amount);
    
    if (!amountNum || amountNum <= 0) {
      return;
    }
    
    if (!selectedCategory) {
      return;
    }

    // Конвертуємо суму з вибраної валюти в UAH та заокруглюємо до 2 знаків
    const amountInUAH = Math.round(convert(amountNum, settings.currency, 'UAH') * 100) / 100;

    const transaction: Omit<Transaction, 'id' | 'created_at'> = {
      amount: amountInUAH, // Зберігаємо в UAH
      type,
      category_id: selectedCategory.id,
      category_name: selectedCategory.name,
      category_icon: selectedCategory.icon,
      category_color: selectedCategory.color,
      date: Math.floor(Date.now() / 1000),
      note: note.trim() || undefined,
    };

    onAdd(transaction);
    handleReset();
    onDismiss();
  };

  const handleCancel = () => {
    handleReset();
    onDismiss();
  };

  const styles = StyleSheet.create({
    modal: {
      backgroundColor: theme.colors.background,
      margin: 20,
      borderRadius: 12,
      maxHeight: '80%',
    },
    content: {
      padding: 20,
    },
    title: {
      marginBottom: 16,
      textAlign: 'center',
      fontWeight: 'bold',
    },
    typeSelector: {
      marginBottom: 16,
    },
    input: {
      marginBottom: 12,
      backgroundColor: theme.colors.surface,
    },
    categoriesLabel: {
      marginBottom: 8,
      marginTop: 8,
    },
    categoriesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 16,
    },
    categoryButton: {
      width: '22%',
      aspectRatio: 1,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceVariant,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    categoryButtonSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryContainer,
    },
    categoryIcon: {
      fontSize: 28,
      marginBottom: 4,
    },
    categoryName: {
      fontSize: 10,
      textAlign: 'center',
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 16,
      gap: 8,
    },
    button: {
      flex: 1,
    },
  });

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleCancel}
        contentContainerStyle={styles.modal}
      >
        <ScrollView>
          <View style={styles.content}>
            <AppText variant="titleLarge" style={styles.title}>
              Додати транзакцію
            </AppText>

            {/* Вибір типу */}
            <SegmentedButtons
              value={type}
              onValueChange={(value) => {
                setType(value as 'expense' | 'income');
                setSelectedCategory(null); // Скидаємо категорію при зміні типу
              }}
              buttons={[
                {
                  value: 'expense',
                  label: '💸 Витрата',
                  style: type === 'expense' ? { backgroundColor: theme.colors.errorContainer } : {},
                },
                {
                  value: 'income',
                  label: '💰 Надходження',
                  style: type === 'income' ? { backgroundColor: theme.colors.primaryContainer } : {},
                },
              ]}
              style={styles.typeSelector}
            />

            {/* Сума */}
            <TextInput
              label="Сума"
              value={amount}
              onChangeText={setAmount}
              style={styles.input}
              mode="outlined"
              keyboardType="numeric"
              placeholder="0.00"
              right={<TextInput.Affix text={settings.currency} />}
              autoFocus
            />

            {/* Категорія */}
            <AppText variant="bodyMedium" style={styles.categoriesLabel}>
              Категорія:
            </AppText>
            <View style={styles.categoriesGrid}>
              {categories.map((category) => (
                <View
                  key={category.id}
                  style={[
                    styles.categoryButton,
                    selectedCategory?.id === category.id && styles.categoryButtonSelected,
                  ]}
                  onTouchEnd={() => setSelectedCategory(category)}
                >
                  <AppText style={styles.categoryIcon}>{category.icon}</AppText>
                  <AppText variant="bodySmall" style={styles.categoryName}>
                    {category.name}
                  </AppText>
                </View>
              ))}
            </View>

            {/* Нотатка */}
            <TextInput
              label="Нотатка (опціонально)"
              value={note}
              onChangeText={setNote}
              style={styles.input}
              mode="outlined"
              placeholder="Опис транзакції"
              multiline
              numberOfLines={2}
            />

            {/* Кнопки */}
            <View style={styles.buttonRow}>
              <Button
                mode="outlined"
                onPress={handleCancel}
                style={styles.button}
              >
                Скасувати
              </Button>
              <Button
                mode="contained"
                onPress={handleAdd}
                style={styles.button}
                disabled={!amount || !selectedCategory || parseFloat(amount) <= 0}
              >
                Додати
              </Button>
            </View>
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
};
