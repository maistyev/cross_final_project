import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { AppText } from '../ui/AppText';

interface CategoryIconProps {
    icon: string;
    color: string;
    size?: number;
    style?: ViewStyle;
}

export const CategoryIcon = React.memo(({ icon, color, size = 48, style }: CategoryIconProps) => {
    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: color + '20',
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                },
                style
            ]}
        >
            <AppText style={{ fontSize: size * 0.5 }}>{icon}</AppText>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});
