import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { QUIZZES, LESSONS } from '@/constants/lessons';
import { RootStackParamList } from '@/navigation';
import { useAppDispatch } from '@/store/hooks';
import { completeLesson } from '@/store/slices/learningSlice';
import { addXP, updateStreak, unlockAchievement, ACHIEVEMENT_IDS } from '@/store/slices/gamificationSlice';
import { useTheme, IconButton } from 'react-native-paper';

type QuizScreenRouteProp = RouteProp<RootStackParamList, 'Quiz'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const QuizScreen = () => {
  const theme = useTheme();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const dispatch = useAppDispatch();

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
    content: {
      flex: 1,
    },
    questionCard: {
      margin: 16,
      padding: 24,
    },
    optionsContainer: {
      padding: 16,
      paddingTop: 0,
    },
    option: {
      padding: 16,
      marginBottom: 12,
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: theme.colors.surfaceVariant,
    },
    optionSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryContainer,
    },
    optionText: {
      color: theme.colors.onSurface,
    },
    optionTextSelected: {
      color: theme.colors.primary,
      fontWeight: 'bold',
    },
    footer: {
      padding: 16,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.surfaceVariant,
    },
    resultContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    resultScore: {
      color: '#4CAF50',
      fontWeight: 'bold',
      marginBottom: 16,
    },
    resultText: {
      color: theme.colors.onSurface,
      marginBottom: 32,
    },
    resultButton: {
      minWidth: 200,
    },
  });

  /**
   * ОТРИМАННЯ ПАРАМЕТРА lessonId
   * Переданого з LessonScreen для завантаження відповідного квізу
   */
  const route = useRoute<QuizScreenRouteProp>();
  const { lessonId } = route.params;

  const navigation = useNavigation<NavigationProp>();

  // Пошук квізу за lessonId
  const quiz = QUIZZES.find((q) => q.lessonId === lessonId);

  if (!quiz) {
    return (
      <View style={styles.container}>
        <AppText variant="headlineMedium">Квіз не знайдено</AppText>
        <AppButton mode="outlined" onPress={() => navigation.goBack()}>
          Повернутися
        </AppButton>
      </View>
    );
  }

  const question = quiz.questions[currentQuestion];
  const totalQuestions = quiz.questions.length;
  const isLastQuestion = currentQuestion === totalQuestions - 1;

  const handleAnswer = async () => {
    if (selectedAnswer === question.correctAnswer) {
      setCorrectAnswers(correctAnswers + 1);
    }

    if (isLastQuestion) {
      const finalCorrectAnswers = correctAnswers + (selectedAnswer === question.correctAnswer ? 1 : 0);
      const score = Math.round((finalCorrectAnswers / totalQuestions) * 100);

      try {
        const result = await dispatch(completeLesson({ lessonId, quizScore: score })).unwrap();
        
        await dispatch(addXP(result.xpEarned));
        await dispatch(updateStreak());
        
        if (score === 100) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.PERFECT_QUIZ));
        }

        // Отримуємо оновлений стан та перевіряємо досягнення за кількість уроків
        const state = (await import('@/store')).store.getState();
        const completedCount = state.learning.completedLessons.length;
        const totalLessons = LESSONS.length;

        if (completedCount === 1) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.FIRST_LESSON));
        } else if (completedCount === 5) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.FIVE_LESSONS));
        } else if (completedCount === totalLessons) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.ALL_LESSONS));
        }
        
        console.log('Квіз завершено, отримано XP:', result.xpEarned);
      } catch (error) {
        console.error('Помилка при збереженні результату квізу:', error);
      }

      setIsFinished(true);
    } else {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    }
  };

  if (isFinished) {
    const score = Math.round((correctAnswers / totalQuestions) * 100);

    return (
      <View style={styles.container}>
        <View style={styles.resultContainer}>
          <AppText variant="displayMedium" style={styles.resultScore}>
            {score}%
          </AppText>
          <AppText variant="titleLarge" style={styles.resultText}>
            Правильних відповідей: {correctAnswers} з {totalQuestions}
          </AppText>

          <AppButton
            mode="contained"
            style={styles.resultButton}
            onPress={() => navigation.navigate('Main', { screen: 'Learn' })}
          >
            Завершити
          </AppButton>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <IconButton
          icon="arrow-left"
          iconColor="#FFF"
          size={24}
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        />
        <AppText variant="titleMedium" style={styles.headerTitle}>
          Питання {currentQuestion + 1} з {totalQuestions}
        </AppText>
      </View>

      <ScrollView style={styles.content}>
        <AppCard style={styles.questionCard}>
          <AppText variant="titleLarge">{question.question}</AppText>
        </AppCard>

        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.option,
                selectedAnswer === index && styles.optionSelected,
              ]}
              onPress={() => setSelectedAnswer(index)}
            >
              <AppText
                variant="bodyLarge"
                style={[
                  styles.optionText,
                  selectedAnswer === index && styles.optionTextSelected,
                ]}
              >
                {option}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          mode="contained"
          disabled={selectedAnswer === null}
          onPress={handleAnswer}
        >
          {isLastQuestion ? 'Завершити' : 'Далі'}
        </AppButton>
      </View>
    </View>
  );
};
