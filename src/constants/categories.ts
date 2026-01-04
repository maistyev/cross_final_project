import { CategoryInput } from "@/types";

// Категорії витрат
export const DEFAULT_EXPENSE_CATEGORIES: CategoryInput[] = [
  {
    name: "Їжа",
    icon: "🍔",
    color: "#FF6B6B",
    type: "expense",
  },
  {
    name: "Транспорт",
    icon: "🚗",
    color: "#4ECDC4",
    type: "expense",
  },
  {
    name: "Розваги",
    icon: "🎮",
    color: "#95E1D3",
    type: "expense",
  },
  {
    name: "Одяг",
    icon: "👕",
    color: "#F38181",
    type: "expense",
  },
  {
    name: "Здоров'я",
    icon: "💊",
    color: "#E74C3C",
    type: "expense",
  },
  {
    name: "Освіта",
    icon: "📚",
    color: "#3498DB",
    type: "expense",
  },
];

// Категорії доходів
export const DEFAULT_INCOME_CATEGORIES: CategoryInput[] = [
  {
    name: "Зарплата",
    icon: "💰",
    color: "#4CAF50",
    type: "income",
  },
  {
    name: "Подарунок",
    icon: "🎁",
    color: "#FFC107",
    type: "income",
  },
  {
    name: "Інше",
    icon: "💵",
    color: "#2ECC71",
    type: "income",
  },
];

// Всі категорії разом
export const DEFAULT_CATEGORIES: CategoryInput[] = [
  ...DEFAULT_EXPENSE_CATEGORIES,
  ...DEFAULT_INCOME_CATEGORIES,
];
