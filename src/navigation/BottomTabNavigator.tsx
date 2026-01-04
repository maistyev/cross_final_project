import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTheme } from "react-native-paper";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  HomeScreen,
  LearnScreen,
  ProfileScreen,
} from "@/screens";
import { StatisticsScreen } from "@/screens/StatisticsScreen";
import { GoalsScreen } from "@/screens/GoalsScreen";
import { SCREENS } from "./screens.constants";

// ==========================================
// ТИПИ НАВІГАЦІЇ
// ==========================================

export type BottomTabParamList = {
  Home: undefined;
  Statistics: undefined;
  Goals: undefined;
  Learn: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

// ==========================================
// BOTTOM TAB NAVIGATOR
// ==========================================

/**
 * Bottom Tab Navigator з 5 вкладками
 *
 * Таби:
 * 1. Home (Головна) - баланс та останні транзакції
 * 2. Statistics (Статистика) - графіки та аналітика
 * 3. Goals (Цілі) - фінансові цілі користувача
 * 4. Learn (Навчання) - список уроків
 * 5. Profile (Профіль) - досягнення та налаштування
 *
 */
export const BottomTabNavigator = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,

        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.surfaceVariant,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },

        tabBarLabelStyle: {
          fontSize: 12,                   
          fontWeight: "600",              
        },

        // Приховати заголовки на всіх екранах 
        headerShown: false,
      }}
    >
      {/* ТАБ 1: ГОЛОВНА */}
      <Tab.Screen
        name={SCREENS.HOME}
        component={HomeScreen}
        options={{
          tabBarLabel: "Головна",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />

      {/* ТАБ 2: СТАТИСТИКА */}
      <Tab.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{
          tabBarLabel: "Статистика",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-bar" size={size} color={color} />
          ),
        }}
      />

      {/* ТАБ 3: ЦІЛІ */}
      <Tab.Screen
        name="Goals"
        component={GoalsScreen}
        options={{
          tabBarLabel: "Цілі",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="target" size={size} color={color} />
          ),
        }}
      />

      {/* ТАБ 4: НАВЧАННЯ */}
      <Tab.Screen
        name={SCREENS.LEARN}
        component={LearnScreen}
        options={{
          tabBarLabel: "Навчання",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />

      {/* ТАБ 5: ПРОФІЛЬ */}
      <Tab.Screen
        name={SCREENS.PROFILE}
        component={ProfileScreen}
        options={{
          tabBarLabel: "Профіль",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
