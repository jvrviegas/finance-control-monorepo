import React from 'react';
import { View, ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'grouped';
  padding?: boolean;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = true,
  style,
}) => {
  const variantClasses = {
    default: 'bg-white dark:bg-systemGray6',
    grouped: 'bg-secondarySystemGroupedBackground',
  };

  return (
    <View
      className={`
        rounded-2xl
        ${variantClasses[variant]}
        ${padding ? 'p-4' : ''}
      `}
      style={[
        {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
