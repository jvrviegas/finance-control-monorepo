import React from 'react';
import { View, Text, TextInput, TextInputProps, ViewStyle } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  containerStyle,
  ...props
}) => {
  return (
    <View style={containerStyle}>
      {label && (
        <Text className="text-sm font-medium text-systemGray mb-2">
          {label}
        </Text>
      )}
      <TextInput
        className={`
          bg-systemGray6 dark:bg-systemGray5
          rounded-xl px-4 py-3
          text-base text-label dark:text-white
          ${error ? 'border border-systemRed' : ''}
        `}
        placeholderTextColor="#8E8E93"
        {...props}
      />
      {error && (
        <Text className="text-sm text-systemRed mt-1">
          {error}
        </Text>
      )}
    </View>
  );
};
