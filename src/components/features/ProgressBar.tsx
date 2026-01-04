import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from 'react-native-paper';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface ProgressBarProps {
    progress: number; // 0 to 1
    color?: string;
    height?: number;
    style?: ViewStyle;
}

export const ProgressBar = React.memo(({ progress, color, height = 8, style }: ProgressBarProps) => {
    const theme = useTheme();
    const activeColor = color || theme.colors.primary;
    
    // Анімований прогрес
    const animatedProgress = useSharedValue(0);

    useEffect(() => {
        // Анімуємо зміну прогресу з spring ефектом
        animatedProgress.value = withSpring(Math.min(Math.max(progress, 0), 1), {
            damping: 15,
            stiffness: 100,
        });
    }, [progress]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            width: `${animatedProgress.value * 100}%`,
        };
    });

    return (
        <View style={[styles.container, { height, backgroundColor: theme.colors.surfaceVariant }, style]}>
            <Animated.View
                style={[
                    styles.fill,
                    {
                        backgroundColor: activeColor,
                    },
                    animatedStyle,
                ]}
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderRadius: 999,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: 999,
    },
});
