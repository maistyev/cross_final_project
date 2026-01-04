import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Card, useTheme } from 'react-native-paper';

interface AppCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
    onPress?: () => void;
}

export const AppCard = ({ children, style, contentStyle, onPress }: AppCardProps) => {
    const theme = useTheme();

    return (
        <Card
            style={[styles.card, { backgroundColor: theme.colors.surface }, style]}
            onPress={onPress}
            mode="elevated"
        >
            <Card.Content style={contentStyle}>
                {children}
            </Card.Content>
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        marginVertical: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
});
