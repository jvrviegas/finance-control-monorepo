import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
}) => {
  const variantClasses = {
    primary: 'bg-systemBlue active:bg-blue-700',
    secondary: 'bg-systemGray5 active:bg-systemGray4',
    destructive: 'bg-systemRed active:bg-red-700',
    outline: 'bg-transparent border border-systemBlue active:bg-blue-50',
    ghost: 'bg-transparent active:bg-systemGray6',
  };

  const sizeClasses = {
    small: 'px-4 py-2',
    medium: 'px-6 py-3',
    large: 'px-8 py-4',
  };

  const textVariantClasses = {
    primary: 'text-white',
    secondary: 'text-systemBlue',
    destructive: 'text-white',
    outline: 'text-systemBlue',
    ghost: 'text-systemBlue',
  };

  const textSizeClasses = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg',
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`
        rounded-xl items-center justify-center
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${disabled || loading ? 'opacity-50' : ''}
      `}
      style={style}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? '#007AFF' : 'white'} />
      ) : (
        <Text
          className={`
            font-semibold
            ${textVariantClasses[variant]}
            ${textSizeClasses[size]}
          `}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};
