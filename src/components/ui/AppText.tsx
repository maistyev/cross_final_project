import React from 'react';
import { Text, TextProps } from 'react-native-paper';
import { StyleSheet, TextStyle, StyleProp } from 'react-native';

interface AppTextProps extends TextProps<string> {
    variant?: 'displayLarge' | 'displayMedium' | 'displaySmall' | 'headlineLarge' | 'headlineMedium' | 'headlineSmall' | 'titleLarge' | 'titleMedium' | 'titleSmall' | 'bodyLarge' | 'bodyMedium' | 'bodySmall' | 'labelLarge' | 'labelMedium' | 'labelSmall';
    style?: StyleProp<TextStyle>;
    children: React.ReactNode;
}

export const AppText = ({ variant = 'bodyMedium', style, children, ...props }: AppTextProps) => {
    return (
        <Text variant={variant} style={[styles.text, style]} {...props}>
            {children}
        </Text>
    );
};

const styles = StyleSheet.create({
    text: {
        // В майбутньому тут можна додати глобальні стилі для тексту
    },
});
