import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTheme, FAB, Portal, Modal, TextInput, Button } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchGoals, addGoal, contributeToGoal } from '@/store/slices/financialGoalsSlice';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { GoalCard } from '@/components/features/GoalCard';
import { LoadingSpinner } from '@/components/features/LoadingSpinner';
import { useUserSettings } from '@/contexts';

const GOAL_ICONS = ['🎯', '🏠', '🚗', '✈️', '💍', '📚', '💻', '🎓', '🏖️', '💰'];
const GOAL_COLORS = ['#FF6B6B', '#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#00BCD4', '#E91E63', '#FFC107'];

export const GoalsScreen = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { settings } = useUserSettings();
  
  const { goals, status } = useAppSelector(state => state.financialGoals);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [contributeModalVisible, setContributeModalVisible] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  
  // Форма нової цілі
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalIcon, setNewGoalIcon] = useState(GOAL_ICONS[0]);
  const [newGoalColor, setNewGoalColor] = useState(GOAL_COLORS[0]);
  
  // Форма внеску
  const [contributeAmount, setContributeAmount] = useState('');

  useEffect(() => {
    dispatch(fetchGoals());
  }, [dispatch]);

  const handleAddGoal = () => {
    if (newGoalTitle.trim() && newGoalTarget) {
      const targetAmount = parseFloat(newGoalTarget);
      if (!isNaN(targetAmount) && targetAmount > 0) {
        dispatch(addGoal({
          title: newGoalTitle.trim(),
          targetAmount,
          currentAmount: 0,
          currency: settings.currency,
          icon: newGoalIcon,
          color: newGoalColor,
        }));
        
        setModalVisible(false);
        setNewGoalTitle('');
        setNewGoalTarget('');
        setNewGoalIcon(GOAL_ICONS[0]);
        setNewGoalColor(GOAL_COLORS[0]);
      }
    }
  };

  const handleContribute = () => {
    if (selectedGoalId && contributeAmount) {
      const amount = parseFloat(contributeAmount);
      if (!isNaN(amount) && amount > 0) {
        dispatch(contributeToGoal({ id: selectedGoalId, amount }));
        setContributeModalVisible(false);
        setContributeAmount('');
        setSelectedGoalId(null);
      }
    }
  };

  const openContributeModal = (goalId: string) => {
    setSelectedGoalId(goalId);
    setContributeModalVisible(true);
  };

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
    emptyCard: {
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
      marginBottom: 8,
    },
    fab: {
      position: 'absolute',
      margin: 16,
      right: 0,
      bottom: 0,
    },
    modal: {
      backgroundColor: theme.colors.background,
      padding: 20,
      margin: 20,
      borderRadius: 8,
    },
    modalTitle: {
      marginBottom: 16,
      textAlign: 'center',
    },
    input: {
      marginBottom: 12,
      backgroundColor: theme.colors.surface,
    },
    iconSelector: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    iconButton: {
      width: 45,
      height: 45,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 8,
      marginBottom: 8,
      backgroundColor: theme.colors.surfaceVariant,
    },
    iconButtonSelected: {
      backgroundColor: theme.colors.primaryContainer,
      borderWidth: 2,
      borderColor: theme.colors.primary,
    },
    iconText: {
      fontSize: 24,
    },
    colorSelector: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    colorButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginBottom: 8,
    },
    colorButtonSelected: {
      borderWidth: 3,
      borderColor: theme.colors.primary,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 16,
    },
    button: {
      flex: 1,
      marginHorizontal: 4,
    },
    summaryCard: {
      marginBottom: 16,
      padding: 16,
      backgroundColor: theme.colors.primaryContainer,
    },
    summaryText: {
      textAlign: 'center',
      color: theme.colors.onPrimaryContainer,
      marginBottom: 4,
    },
    summaryValue: {
      textAlign: 'center',
      fontWeight: 'bold',
      color: theme.colors.primary,
    },
  });

  if (status === 'loading') {
    return <LoadingSpinner />;
  }

  const completedGoals = goals.filter(g => g.currentAmount >= g.targetAmount).length;
  const totalGoals = goals.length;

  return (
    <View style={styles.container}>
      {/* Заголовок */}
      <View style={styles.header}>
        <AppText variant="headlineMedium" style={styles.headerTitle}>
          🎯 Фінансові цілі
        </AppText>
      </View>

      <ScrollView style={styles.content}>
        {/* Статистика цілей */}
        {totalGoals > 0 && (
          <AppCard style={styles.summaryCard}>
            <AppText variant="titleMedium" style={styles.summaryText}>
              Виконано цілей
            </AppText>
            <AppText variant="headlineMedium" style={styles.summaryValue}>
              {completedGoals} / {totalGoals}
            </AppText>
          </AppCard>
        )}

        {/* Список цілей */}
        {goals.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <AppText style={styles.emptyIcon}>🎯</AppText>
            <AppText variant="titleMedium" style={styles.emptyText}>
              У вас поки немає фінансових цілей
            </AppText>
            <AppText variant="bodyMedium" style={styles.emptyText}>
              Натисніть + щоб створити першу ціль
            </AppText>
          </AppCard>
        ) : (
          goals.map(goal => (
            <GoalCard 
              key={goal.id} 
              goal={goal} 
              onPress={() => openContributeModal(goal.id)}
            />
          ))
        )}
      </ScrollView>

      {/* FAB для додавання нової цілі */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        label="Нова ціль"
      />

      {/* Модальне вікно для створення цілі */}
      <Portal>
        <Modal 
          visible={modalVisible} 
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <AppText variant="titleLarge" style={styles.modalTitle}>
            Створити нову ціль
          </AppText>

          <TextInput
            label="Назва цілі"
            value={newGoalTitle}
            onChangeText={setNewGoalTitle}
            style={styles.input}
            mode="outlined"
            placeholder="Наприклад: Відпустка"
          />

          <TextInput
            label="Цільова сума"
            value={newGoalTarget}
            onChangeText={setNewGoalTarget}
            style={styles.input}
            mode="outlined"
            keyboardType="numeric"
            placeholder="0"
            right={<TextInput.Affix text={settings.currency} />}
          />

          <AppText variant="bodyMedium" style={{ marginBottom: 8 }}>
            Оберіть іконку:
          </AppText>
          <View style={styles.iconSelector}>
            {GOAL_ICONS.map(icon => (
              <View 
                key={icon} 
                style={[
                  styles.iconButton,
                  newGoalIcon === icon && styles.iconButtonSelected
                ]}
              >
                <AppText 
                  style={styles.iconText}
                  onPress={() => setNewGoalIcon(icon)}
                >
                  {icon}
                </AppText>
              </View>
            ))}
          </View>

          <AppText variant="bodyMedium" style={{ marginBottom: 8 }}>
            Оберіть колір:
          </AppText>
          <View style={styles.colorSelector}>
            {GOAL_COLORS.map(color => (
              <View 
                key={color}
                style={[
                  styles.colorButton,
                  { backgroundColor: color },
                  newGoalColor === color && styles.colorButtonSelected
                ]}
                onTouchEnd={() => setNewGoalColor(color)}
              />
            ))}
          </View>

          <View style={styles.buttonRow}>
            <Button 
              mode="outlined" 
              onPress={() => setModalVisible(false)}
              style={styles.button}
            >
              Скасувати
            </Button>
            <Button 
              mode="contained" 
              onPress={handleAddGoal}
              style={styles.button}
              disabled={!newGoalTitle.trim() || !newGoalTarget}
            >
              Створити
            </Button>
          </View>
        </Modal>

        {/* Модальне вікно для внеску */}
        <Modal 
          visible={contributeModalVisible} 
          onDismiss={() => setContributeModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <AppText variant="titleLarge" style={styles.modalTitle}>
            Додати внесок
          </AppText>

          <TextInput
            label="Сума внеску"
            value={contributeAmount}
            onChangeText={setContributeAmount}
            style={styles.input}
            mode="outlined"
            keyboardType="numeric"
            placeholder="0"
            right={<TextInput.Affix text={settings.currency} />}
            autoFocus
          />

          <View style={styles.buttonRow}>
            <Button 
              mode="outlined" 
              onPress={() => {
                setContributeModalVisible(false);
                setContributeAmount('');
              }}
              style={styles.button}
            >
              Скасувати
            </Button>
            <Button 
              mode="contained" 
              onPress={handleContribute}
              style={styles.button}
              disabled={!contributeAmount}
            >
              Додати
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};
