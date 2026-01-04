import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { LESSONS, QUIZZES } from '@/constants/lessons';
import { SCREENS } from '@/navigation/screens.constants';
import { RootStackParamList } from '@/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { completeLesson } from '@/store/slices/learningSlice';
import { addXP, updateStreak, unlockAchievement, ACHIEVEMENT_IDS } from '@/store/slices/gamificationSlice';
import { useTheme, IconButton } from 'react-native-paper';

type LessonScreenRouteProp = RouteProp<RootStackParamList, 'Lesson'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const LessonScreen = () => {
  const theme = useTheme();
  const [currentPage, setCurrentPage] = useState(0);
  const dispatch = useAppDispatch();

  // Анімація для контенту сторінки
  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);

  // Анімація при зміні сторінки
  useEffect(() => {
    // Fade out + slide
    opacity.value = 0;
    translateX.value = -30;
    
    // Fade in + slide to position з плавною анімацією
    opacity.value = withTiming(1, { duration: 600 });
    translateX.value = withSpring(0, {
      damping: 25,
      stiffness: 60,
    });
  }, [currentPage]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ translateX: translateX.value }],
    };
  });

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
    contentCard: {
      margin: 16,
      padding: 24,
    },
    paginationContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 16,
    },
    paginationDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.surfaceVariant,
      marginHorizontal: 4,
    },
    paginationDotActive: {
      backgroundColor: theme.colors.primary,
      width: 24,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      padding: 16,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.surfaceVariant,
    },
    footerButton: {
      flex: 1,
      marginHorizontal: 8,
    },
    tipContainer: {
      backgroundColor: theme.colors.primaryContainer,
      padding: 16,
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: '#F9A825',
    },
    tipLabel: {
      color: '#F57F17',
      marginBottom: 8,
    },
    exampleContainer: {
      backgroundColor: theme.colors.secondaryContainer,
      padding: 16,
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: '#1976D2',
    },
    exampleLabel: {
      color: '#0D47A1',
      marginBottom: 8,
    },
  });

  /**
   * ОТРИМАННЯ ПАРАМЕТРА З ROUTE
   *
   * useRoute<LessonScreenRouteProp>() - хук для доступу до route об'єкту
   * route.params - об'єкт з параметрами, переданими при навігації
   * lessonId - конкретний параметр, переданий з LearnScreen
   */
  const route = useRoute<LessonScreenRouteProp>();
  const { lessonId } = route.params; 
  const navigation = useNavigation<NavigationProp>();

  const lesson = LESSONS.find((l) => l.id === lessonId);

  // Скидання currentPage при зміні lessonId
  useEffect(() => {
    setCurrentPage(0);
  }, [lessonId]);

  const quiz = QUIZZES.find((q) => q.lessonId === lessonId);

  if (!lesson) {
    return (
      <View style={styles.container}>
        <AppText variant="headlineMedium">Урок не знайдено</AppText>
        <AppButton mode="outlined" onPress={() => navigation.goBack()}>
          Повернутися
        </AppButton>
      </View>
    );
  }

  const totalPages = lesson.content.length;
  const isLastPage = currentPage === totalPages - 1;

  /**
   * Рендеринг сторінки уроку залежно від типу
   */
  const renderPage = (page: typeof lesson.content[0]) => {
    switch (page.type) {
      case 'text':
        return <AppText variant="bodyLarge">{page.content}</AppText>;

      case 'tip':
        return (
          <View style={styles.tipContainer}>
            <AppText variant="labelLarge" style={styles.tipLabel}>
              💡 Порада
            </AppText>
            <AppText variant="bodyMedium">{page.content}</AppText>
          </View>
        );

      case 'example':
        return (
          <View style={styles.exampleContainer}>
            <AppText variant="labelLarge" style={styles.exampleLabel}>
              📝 Приклад
            </AppText>
            <AppText variant="bodyMedium">{page.content}</AppText>
          </View>
        );

      default:
        return <AppText variant="bodyLarge">{String(page.content)}</AppText>;
    }
  };

  const handleComplete = async () => {
    if (!quiz) {
      try {
        const result = await dispatch(completeLesson({ lessonId })).unwrap();
        await dispatch(addXP(result.xpEarned));
        await dispatch(updateStreak());
        
        // Отримуємо оновлений стан
        const state = (await import('@/store')).store.getState();
        const completedCount = state.learning.completedLessons.length;
        const totalLessons = LESSONS.length;

        // Перевіряємо досягнення
        if (completedCount === 1) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.FIRST_LESSON));
        } else if (completedCount === 5) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.FIVE_LESSONS));
        } else if (completedCount === totalLessons) {
          await dispatch(unlockAchievement(ACHIEVEMENT_IDS.ALL_LESSONS));
        }

        console.log('Урок завершено, отримано XP:', result.xpEarned);
      } catch (error) {
        console.error('Помилка при завершенні уроку:', error);
      }
    }

    if (quiz) {
      /**
       * НАВІГАЦІЯ ДО КВІЗУ З ПЕРЕДАЧЕЮ ПАРАМЕТРА
       *
       * Передаємо lessonId до QuizScreen, щоб він знав який квіз завантажувати
       */
      navigation.navigate(SCREENS.QUIZ, {
        lessonId,
      });
    } else {
      navigation.goBack();
    }
  };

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
          {lesson.title}
        </AppText>
      </View>

      <ScrollView style={styles.content}>
        <Animated.View style={animatedStyle}>
          <AppCard style={styles.contentCard}>
            {renderPage(lesson.content[currentPage])}
          </AppCard>
        </Animated.View>

        <View style={styles.paginationContainer}>
          {lesson.content.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === currentPage && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {currentPage > 0 && (
          <AppButton
            mode="outlined"
            style={styles.footerButton}
            onPress={() => setCurrentPage(currentPage - 1)}
          >
            Назад
          </AppButton>
        )}

        {!isLastPage ? (
          <AppButton
            mode="contained"
            style={styles.footerButton}
            onPress={() => setCurrentPage(currentPage + 1)}
          >
            Далі
          </AppButton>
        ) : (
          <AppButton
            mode="contained"
            style={styles.footerButton}
            onPress={handleComplete}
          >
            {quiz ? 'Пройти квіз' : 'Завершити'}
          </AppButton>
        )}
      </View>
    </View>
  );
};
