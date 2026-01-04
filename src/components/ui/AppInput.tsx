import React from 'react';
import { TextInput, TextInputProps } from 'react-native-paper';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';

interface AppInputProps extends Omit<TextInputProps, 'mode'> {
    mode?: 'outlined' | 'flat';
    style?: StyleProp<ViewStyle>;
    left?: React.ReactNode;
    right?: React.ReactNode;
}

export const AppInput = ({
    mode = 'outlined',
    style,
    left,
    right,
    ...props
}: AppInputProps) => {
    return (
        <TextInput
            mode={mode}
            style={[styles.input, style]}
            left={left}
            right={right}
            {...props}
        />
    );
};

const styles = StyleSheet.create({
    input: {
        marginBottom: 12,
        backgroundColor: '#FFFFFF',
    },
});
