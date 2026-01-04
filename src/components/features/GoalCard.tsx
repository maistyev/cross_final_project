import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { ProgressBar as RNPProgressBar } from 'react-native-paper';
import { FinancialGoal } from '@/store/slices/financialGoalsSlice';
import { formatCurrency } from '@/constants/currencies';

interface GoalCardProps {
  goal: FinancialGoal;
  onPress?: () => void;
}

/**
 * Компонент для відображення однієї фінансової цілі
 */
export const GoalCard: React.FC<GoalCardProps> = ({ goal, onPress }) => {
  const theme = useTheme();

  const progress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;
  const progressPercentage = (progress * 100).toFixed(0);
  const isCompleted = progress >= 1;

  // Обчислюємо скільки днів залишилося до дедлайну
  const daysLeft = goal.deadline 
    ? Math.ceil((goal.deadline - Date.now() / 1000) / 86400)
    : null;

  const styles = StyleSheet.create({
    card: {
      marginBottom: 12,
      backgroundColor: isCompleted ? theme.colors.primaryContainer : theme.colors.surface,
    },
    cardContent: {
      padding: 16,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    icon: {
      fontSize: 32,
      marginRight: 12,
    },
    titleContainer: {
      flex: 1,
    },
    title: {
      fontWeight: 'bold',
      color: isCompleted ? theme.colors.onPrimaryContainer : theme.colors.onSurface,
    },
    deadline: {
      color: theme.colors.onSurfaceVariant,
      fontSize: 12,
      marginTop: 2,
    },
    deadlineUrgent: {
      color: theme.colors.error,
    },
    progressContainer: {
      marginBottom: 8,
    },
    progressBar: {
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.surfaceVariant,
    },
    amountRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    currentAmount: {
      fontWeight: 'bold',
      color: goal.color,
    },
    targetAmount: {
      color: theme.colors.onSurfaceVariant,
    },
    percentage: {
      fontWeight: 'bold',
      color: isCompleted ? theme.colors.primary : theme.colors.onSurfaceVariant,
    },
    completedBadge: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-end',
    },
    completedText: {
      color: '#FFF',
      fontSize: 12,
      fontWeight: 'bold',
    },
  });

  return (
    <AppCard style={styles.card} onPress={onPress}>
      <View style={styles.cardContent}>
        <View style={styles.header}>
          <AppText style={styles.icon}>{goal.icon}</AppText>
          <View style={styles.titleContainer}>
            <AppText variant="titleMedium" style={styles.title}>
              {goal.title}
            </AppText>
            {daysLeft !== null && !isCompleted && (
              <AppText 
                variant="bodySmall" 
                style={[
                  styles.deadline,
                  daysLeft < 7 && styles.deadlineUrgent
                ]}
              >
                {daysLeft > 0 
                  ? `Залишилось ${daysLeft} днів` 
                  : daysLeft === 0
                  ? 'Останній день!'
                  : 'Термін минув'}
              </AppText>
            )}
          </View>
          {isCompleted && (
            <View style={styles.completedBadge}>
              <AppText style={styles.completedText}>✓ Досягнуто</AppText>
            </View>
          )}
        </View>

        <View style={styles.progressContainer}>
          <RNPProgressBar 
            progress={progress} 
            color={goal.color}
            style={styles.progressBar}
          />
        </View>

        <View style={styles.amountRow}>
          <View>
            <AppText variant="bodyMedium" style={styles.currentAmount}>
              {formatCurrency(goal.currentAmount, goal.currency)}
            </AppText>
            <AppText variant="bodySmall" style={styles.targetAmount}>
              з {formatCurrency(goal.targetAmount, goal.currency)}
            </AppText>
          </View>
          <AppText variant="titleMedium" style={styles.percentage}>
            {progressPercentage}%
          </AppText>
        </View>
      </View>
    </AppCard>
  );
};
