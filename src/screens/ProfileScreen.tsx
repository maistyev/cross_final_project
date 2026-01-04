import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { ProgressBar } from '@/components/features/ProgressBar';
import { CurrencySelector } from '@/components/features/CurrencySelector';
import { LoadingSpinner } from '@/components/features/LoadingSpinner';
import { useExchangeRates } from '@/hooks/useExchangeRates';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';
import { CURRENCIES } from '@/constants/currencies';
import { useUserSettings } from '@/contexts';
import { useAppSelector } from '@/store/hooks';
import { selectGamificationSummary, selectLevelProgress } from '@/store/selectors/gamification';


// Досягнення з іконками
const ACHIEVEMENT_LABELS: Record<string, { title: string; description: string; icon: string }> = {
  'first-lesson': { title: 'Перший урок', description: 'Завершено перший урок', icon: '🎓' },
  'five-lessons': { title: "П'ять уроків", description: "Завершено 5 уроків", icon: '📚' },
  'all-lessons': { title: 'Всі уроки', description: 'Завершено всі уроки', icon: '🏆' },
  'streak-3': { title: '3 дні поспіль', description: '3 дні навчання підряд', icon: '🔥' },
  'streak-7': { title: 'Тиждень навчання', description: '7 днів поспіль', icon: '🔥' },
  'streak-30': { title: 'Місяць навчання', description: '30 днів поспіль', icon: '🔥' },
  'level-5': { title: 'Рівень 5', description: 'Досягнуто 5 рівень', icon: '⭐' },
  'level-10': { title: 'Рівень 10', description: 'Досягнуто 10 рівень', icon: '⭐' },
  'perfect-quiz': { title: 'Ідеальний тест', description: '100% у тесті', icon: '💯' },
};

export const ProfileScreen = () => {
  const theme = useTheme();
  
  const gamificationData = useAppSelector(selectGamificationSummary);
  const unlockedAchievements = useAppSelector((state) => state.gamification.unlockedAchievements);
  const levelProgress = useAppSelector(selectLevelProgress);

  const xpProgress = levelProgress / 100;

  const getProgressColor = (progress: number): string => {
    if (progress < 0.25) return '#FF5252'; // Червоний (0-25%)
    if (progress < 0.5) return '#FFA726'; // Помаранчевий (25-50%)
    if (progress < 0.75) return '#FFEB3B'; // Жовтий (50-75%)
    return '#66BB6A'; // Зелений (75-100%)
  };

  const { settings, setCurrency, setTheme } = useUserSettings();
  const selectedCurrency = settings.currency;

  const { data: exchangeRates, loading: ratesLoading } = useExchangeRates();
  const { getRate } = useCurrencyConverter(exchangeRates);

  const handleCurrencySelect = async (currencyCode: string) => {
    await setCurrency(currencyCode as 'UAH' | 'USD' | 'EUR' | 'GBP' | 'PLN');
  };

  const achievements = unlockedAchievements.map((id: string) => ({
    id,
    ...ACHIEVEMENT_LABELS[id],
  })).filter((a: { title?: string }) => a.title); 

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
    levelCard: {
      margin: 16,
      padding: 20,
    },
    levelHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    levelNumber: {
      color: theme.colors.primary,
      fontWeight: 'bold',
      marginRight: 16,
    },
    levelInfo: {
      flex: 1,
    },
    xpText: {
      color: theme.colors.onSurfaceVariant,
      marginTop: 4,
    },
    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: 16,
    },
    statItem: {
      flex: 1,
      marginHorizontal: 4,
    },
    statCard: {
      padding: 16,
      alignItems: 'center',
    },
    statNumber: {
      marginBottom: 8,
    },
    statLabel: {
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
    },
    section: {
      margin: 16,
    },
    sectionTitle: {
      marginBottom: 12,
      color: theme.colors.onSurface,
    },
    themeCard: {
      padding: 16,
    },
    themeOptions: {
      gap: 12,
    },
    themeOption: {
      padding: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'transparent',
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
      minHeight: 60,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      marginVertical: 6,
    },
    themeOptionSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryContainer,
    },
    themeOptionText: {
      color: theme.colors.onSurfaceVariant,
    },
    themeOptionTextSelected: {
      color: theme.colors.primary,
      fontWeight: 'bold',
    },
    achievementCard: {
      marginBottom: 12,
      padding: 16,
    },
    achievementContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    achievementIcon: {
      marginRight: 16,
    },
    achievementInfo: {
      flex: 1,
    },
    achievementDescription: {
      color: theme.colors.onSurfaceVariant,
      marginTop: 4,
    },
    currencyCard: {
      padding: 16,
    },
    currencyDescription: {
      color: theme.colors.onSurfaceVariant,
      marginBottom: 16,
      textAlign: 'center',
    },
    emptyCard: {
      padding: 20,
      alignItems: 'center',
    },
    emptyText: {
      color: theme.colors.onSurfaceDisabled,
      textAlign: 'center',
    },
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <AppText variant="headlineMedium" style={styles.headerTitle}>
          Профіль
        </AppText>
      </View>

      <AppCard style={styles.levelCard}>
        <View style={styles.levelHeader}>
          <AppText variant="displaySmall" style={styles.levelNumber}>
            {gamificationData.level}
          </AppText>
          <View style={styles.levelInfo}>
            <AppText variant="titleLarge">Рівень</AppText>
            <AppText variant="bodyMedium" style={styles.xpText}>
              {gamificationData.xp} XP
            </AppText>
            <AppText variant="bodySmall" style={styles.xpText}>
              {gamificationData.xpToNextLevel} до наступного рівня ({levelProgress}%)
            </AppText>
          </View>
        </View>
        <ProgressBar progress={xpProgress} color={getProgressColor(xpProgress)} />
      </AppCard>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <AppCard style={styles.statCard}>
            <AppText variant="displaySmall" style={styles.statNumber}>
              🔥 {gamificationData.currentStreak}
            </AppText>
            <AppText variant="labelMedium" style={styles.statLabel}>
              Поточна серія
            </AppText>
          </AppCard>
        </View>

        <View style={styles.statItem}>
          <AppCard style={styles.statCard}>
            <AppText variant="displaySmall" style={styles.statNumber}>
              ⚡ {gamificationData.longestStreak}
            </AppText>
            <AppText variant="labelMedium" style={styles.statLabel}>
              Найдовша серія
            </AppText>
          </AppCard>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="titleMedium" style={styles.sectionTitle}>
          Валюта
        </AppText>

        <AppCard style={styles.currencyCard}>
          <AppText variant="bodyMedium" style={styles.currencyDescription}>
            Виберіть валюту для відображення балансу та транзакцій
          </AppText>

          {ratesLoading ? (
            <LoadingSpinner message="Завантаження курсів..." size="small" />
          ) : (
            <CurrencySelector
              currencies={CURRENCIES}
              selectedCurrency={selectedCurrency}
              onSelectCurrency={handleCurrencySelect}
              getRate={getRate}
            />
          )}
        </AppCard>
      </View>

      <View style={styles.section}>
        <AppText variant="titleMedium" style={styles.sectionTitle}>
          Тема
        </AppText>

        <AppCard style={styles.themeCard}>
          <AppText variant="bodyMedium" style={styles.currencyDescription}>
            Виберіть тему оформлення застосунку
          </AppText>

          <View style={styles.themeOptions}>
            {[
              { value: 'light' as const, label: '☀️ Світла', icon: '☀️' },
              { value: 'dark' as const, label: '🌙 Темна', icon: '🌙' },
              { value: 'auto' as const, label: '🔄 Авто', icon: '🔄' },
            ].map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.themeOption,
                  settings.theme === option.value && styles.themeOptionSelected,
                ]}
                onPress={async () => await setTheme(option.value)}
                activeOpacity={0.7}
              >
                <AppText
                  variant="titleMedium"
                  style={[
                    styles.themeOptionText,
                    settings.theme === option.value && styles.themeOptionTextSelected,
                  ]}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </AppCard>
      </View>

      <View style={styles.section}>
        <AppText variant="titleMedium" style={styles.sectionTitle}>
          Досягнення ({achievements.length})
        </AppText>

        {achievements.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <AppText variant="bodyMedium" style={styles.emptyText}>
              Завершіть перший урок, щоб отримати досягнення! 🎯
            </AppText>
          </AppCard>
        ) : (
          achievements.map((achievement: any) => (
            <AppCard key={achievement.id} style={styles.achievementCard}>
              <View style={styles.achievementContent}>
                <AppText variant="displaySmall" style={styles.achievementIcon}>
                  {achievement.icon}
                </AppText>
                <View style={styles.achievementInfo}>
                  <AppText variant="titleMedium">{achievement.title}</AppText>
                  <AppText variant="bodySmall" style={styles.achievementDescription}>
                    {achievement.description}
                  </AppText>
                </View>
              </View>
            </AppCard>
          ))
        )}
      </View>
    </ScrollView>
  );
};
