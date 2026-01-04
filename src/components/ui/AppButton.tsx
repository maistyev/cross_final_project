import React from 'react';
import { Button, ButtonProps } from 'react-native-paper';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';

interface AppButtonProps extends ButtonProps {
    style?: StyleProp<ViewStyle>;
}

export const AppButton = ({ mode = 'contained', style, children, ...props }: AppButtonProps) => {
    return (
        <Button
            mode={mode}
            style={[styles.button, style]}
            contentStyle={styles.content}
            labelStyle={styles.label}
            {...props}
        >
            {children}
        </Button>
    );
};

const styles = StyleSheet.create({
    button: {
        marginVertical: 4,
        borderRadius: 12,
    },
    content: {
        paddingVertical: 4,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
        lineHeight: 20,
    },
});
