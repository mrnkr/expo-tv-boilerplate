import { ForwardedRef, forwardRef, useCallback, useRef } from 'react';
import {
  Animated,
  GestureResponderEvent,
  NativeSyntheticEvent,
  Pressable,
  PressableProps,
  TargetedEvent,
  View,
} from 'react-native';

const FocusableButton = (
  {
    children,
    onPress,
    onFocus,
    style,
    hasTVPreferredFocus,
    ...props
  }: PressableProps,
  ref: ForwardedRef<View>,
) => {
  const anim = useRef(new Animated.Value(0)).current;

  const handleFocus = useCallback(
    (event: NativeSyntheticEvent<TargetedEvent>) => {
      onFocus?.(event);
      Animated.timing(anim, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }).start();
    },
    [anim, onFocus],
  );

  const handleBlur = useCallback(() => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 100,
      useNativeDriver: true,
    }).start();
  }, [anim]);

  const handlePress = useCallback(
    (e: GestureResponderEvent) => {
      onPress?.(e);
    },
    [onPress],
  );

  return (
    <Pressable
      ref={ref}
      onPress={handlePress}
      onFocus={handleFocus}
      onBlur={handleBlur}
      hasTVPreferredFocus={hasTVPreferredFocus}
      focusable
      android_ripple={undefined} // avoid ripple on TV
      style={(args) => [
        typeof style === 'function' ? style(args) : style,
        // small visual feedback for pressed (optional)
        args.pressed ? { opacity: 0.92 } : {},
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        typeof children === 'string' ? children : 'media item'
      }
      {...props}
    >
      {children}
    </Pressable>
  );
};

export default forwardRef(FocusableButton);
