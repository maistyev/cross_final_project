/**
 * Експорти навігаторів та типів
 *
 * Модульна структура навігації:
 * - RootNavigator - Stack навігація (головний контейнер)
 * - BottomTabNavigator - 3 таби всередині Stack
 * - SCREENS - константи назв екранів
 *
 */

export { RootNavigator } from "./RootNavigator";
export type { RootStackParamList } from "./RootNavigator";

export { BottomTabNavigator } from "./BottomTabNavigator";
export type { BottomTabParamList } from "./BottomTabNavigator";

export { SCREENS } from "./screens.constants";
export type { ScreenNames } from "./screens.constants";
