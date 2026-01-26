import React from 'react';
import { Pressable, PressableProps, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { haptics } from '../utils/haptics';

interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: ViewStyle;
  className?: string;
  hapticType?: 'light' | 'medium' | 'selection' | 'none';
  scaleValue?: number;
}

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

/**
 * A pressable component with iOS-style spring animation and haptic feedback
 */
export const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  children,
  style,
  className,
  hapticType = 'light',
  scaleValue = 0.98,
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = (e: any) => {
    scale.value = withSpring(scaleValue, { damping: 15, stiffness: 400 });
    onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    onPressOut?.(e);
  };

  const handlePress = (e: any) => {
    if (hapticType !== 'none') {
      haptics[hapticType]();
    }
    onPress?.(e);
  };

  return (
    <AnimatedPressableBase
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      className={className}
      style={[style, animatedStyle]}
      {...props}
    >
      {children}
    </AnimatedPressableBase>
  );
};
