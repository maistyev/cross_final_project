import React, { useCallback } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';
import { AppText } from '../ui/AppText';
import { Currency } from '../../types/api';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface CurrencySelectorProps {
  currencies: Currency[];
  selectedCurrency: string;
  onSelectCurrency: (currencyCode: string) => void;
  getRate?: (currencyCode: string) => number | null;
}

// Мемоізований компонент для окремого елементу валюти
const CurrencyItem = React.memo(({ 
  item, 
  isSelected, 
  onPress, 
  exchangeRate,
  primaryColor,
  surfaceColor,
  primaryContainerColor
}: { 
  item: Currency; 
  isSelected: boolean; 
  onPress: () => void; 
  exchangeRate: number | null;
  primaryColor: string;
  surfaceColor: string;
  primaryContainerColor: string;
}) => {
  return (
    <TouchableOpacity
      style={[
        staticStyles.currencyItem,
        { backgroundColor: surfaceColor },
        isSelected && { 
          borderColor: primaryColor, 
          backgroundColor: primaryContainerColor 
        }
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={staticStyles.currencyInfo}>
        <AppText style={staticStyles.flag} variant="displaySmall">
          {item.flag}
        </AppText>
        <View style={staticStyles.currencyDetails}>
          <AppText style={staticStyles.currencyCode} variant="titleMedium">
            {item.code}
          </AppText>
          <AppText style={staticStyles.currencyName} variant="bodyMedium">
            {item.name}
          </AppText>
          {exchangeRate && item.code !== 'UAH' && (
            <AppText style={[staticStyles.rate, { color: primaryColor }]} variant="bodySmall">
              1 UAH = {exchangeRate.toFixed(4)} {item.symbol}
            </AppText>
          )}
        </View>
      </View>
      {isSelected && (
        <MaterialCommunityIcons
          name="check-circle"
          size={24}
          color={primaryColor}
        />
      )}
    </TouchableOpacity>
  );
});

/**
 * Компонент для вибору валюти
 * @param currencies - список доступних валют
 * @param selectedCurrency - код поточної вибраної валюти
 * @param onSelectCurrency - callback при виборі валюти
 * @param getRate - функція для отримання курсу конкретної валюти
 */
export const CurrencySelector: React.FC<CurrencySelectorProps> = React.memo(({
  currencies,
  selectedCurrency,
  onSelectCurrency,
  getRate,
}) => {
  const theme = useTheme();

  // Стабільна функція для рендерингу елемента
  const renderCurrencyItem = useCallback(({ item }: { item: Currency }) => {
    const isSelected = item.code === selectedCurrency;
    const exchangeRate = getRate ? getRate(item.code) : null;

    return (
      <CurrencyItem
        item={item}
        isSelected={isSelected}
        onPress={() => onSelectCurrency(item.code)}
        exchangeRate={exchangeRate}
        primaryColor={theme.colors.primary}
        surfaceColor={theme.colors.surface}
        primaryContainerColor={theme.colors.primaryContainer}
      />
    );
  }, [selectedCurrency, getRate, onSelectCurrency, theme.colors.primary, theme.colors.surface, theme.colors.primaryContainer]);

  // Стабільна функція для keyExtractor
  const keyExtractor = useCallback((item: Currency) => item.code, []);

  return (
    <FlatList
      data={currencies}
      renderItem={renderCurrencyItem}
      keyExtractor={keyExtractor}
      style={staticStyles.list}
      contentContainerStyle={staticStyles.listContent}
      scrollEnabled={false}
    />
  );
});

// Статичні стилі (не залежать від теми)
const staticStyles = StyleSheet.create({
  list: {
    width: '100%',
  },
  listContent: {
    gap: 8,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  currencyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  flag: {
    fontSize: 32,
    marginRight: 12,
  },
  currencyDetails: {
    flex: 1,
  },
  currencyCode: {
    fontWeight: 'bold',
  },
  currencyName: {
    marginTop: 2,
  },
  rate: {
    marginTop: 4,
  },
});
