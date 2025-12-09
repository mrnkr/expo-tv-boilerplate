import React, { useCallback, useRef } from 'react';
import {
  Animated,
  GestureResponderEvent,
  Image,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  TargetedEvent,
  Text,
  View,
  ViewStyle,
} from 'react-native';

interface Props {
  /**
   * Called when the user presses the tile (OK / Enter).
   */
  onPress?: (e: GestureResponderEvent) => void;

  onFocus?: (e: NativeSyntheticEvent<TargetedEvent>) => void;

  /**
   * Optional image to render as the content.
   * If not provided, children will be rendered instead.
   */
  poster?: string | undefined;

  /**
   * content to show inside the card (title, etc.)
   */
  children?: React.ReactNode;

  /**
   * Base card size. Scale animation is applied around this.
   */
  width?: number;
  height?: number;

  /**
   * How much to scale when focused (1.06 = +6%).
   */
  focusedScale?: number;

  /**
   * Color of the focus ring.
   */
  focusColor?: string;

  /**
   * Extra style for the card container.
   */
  style?: ViewStyle;

  /**
   * For tvOS: whether this tile should be initially focused.
   */
  hasTVPreferredFocus?: boolean;

  /**
   * Title to display below the poster.
   */
  title?: string | undefined;

  /**
   * Episode number to display below the title.
   */
  episode?: string | undefined;

  /**
   * Duration in milliseconds to display as a tag on the poster.
   */
  duration?: number | undefined;

  watched?: boolean | undefined;
  viewOffset?: number | undefined;
}

const FocusableCard: React.FC<Props> = ({
  onPress,
  onFocus,
  poster,
  children,
  width = 260,
  height = 150,
  focusedScale = 1.02,
  focusColor = '#00e6a8',
  style,
  hasTVPreferredFocus = false,
  title,
  episode,
  duration,
  watched,
  viewOffset,
}) => {
  const anim = useRef(new Animated.Value(0)).current;

  const handleFocus = useCallback(
    (e: NativeSyntheticEvent<TargetedEvent>) => {
      onFocus?.(e);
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

  // Derived animated styles
  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, focusedScale],
  });

  const ringOpacity = anim; // 0..1

  const elevationStyle = Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOpacity: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.08, 0.25],
      }),
      shadowRadius: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [2, 8],
      }),
      shadowOffset: { width: 0, height: 2 },
    },
    android: {
      elevation: anim.interpolate
        ? anim.interpolate({ inputRange: [0, 1], outputRange: [2, 8] })
        : 2,
    },
    default: {},
  });

  return (
    <Pressable
      onPress={handlePress}
      onFocus={handleFocus}
      onBlur={handleBlur}
      hasTVPreferredFocus={hasTVPreferredFocus}
      focusable
      android_ripple={undefined} // avoid ripple on TV
      style={({ pressed }) => [
        style,
        // small visual feedback for pressed (optional)
        pressed ? { opacity: 0.92 } : {},
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        typeof children === 'string' ? children : 'media item'
      }
    >
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{ scale }],
          },
          elevationStyle,
        ]}
      >
        {/* Content: poster image (if provided) or children */}
        <View style={{ position: 'relative' }}>
          {/* Focus ring (fades in) - positioned around content */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.focusRing,
              {
                left: -3,
                top: -3,
                borderColor: focusColor,
                opacity: ringOpacity,
                width: width + 6,
                height: height + 6,
                borderRadius: 9,
              },
            ]}
          />

          {poster ? (
            <View style={{ position: 'relative' }}>
              <Image
                source={{ uri: poster }}
                style={[styles.poster, { width, height, borderRadius: 6 }]}
                resizeMode="cover"
              />
              {duration && (
                <View style={styles.durationTag}>
                  {watched && !viewOffset ? (
                    <Text style={styles.durationText}>Watched</Text>
                  ) : !viewOffset ? (
                    <Text style={styles.durationText}>
                      {Math.floor(duration / 60000)}m
                    </Text>
                  ) : (
                    <Text style={styles.durationText}>
                      {Math.floor((duration - viewOffset) / 60000)}m left
                    </Text>
                  )}
                </View>
              )}
            </View>
          ) : (
            <View
              style={[styles.placeholder, { width, height, borderRadius: 6 }]}
            >
              {children}
            </View>
          )}
        </View>

        {/* Inner subtle outline to add depth (non-animated) */}
        <View
          style={[
            styles.innerOutline,
            {
              width: width - 12,
              height: height - 12,
              borderRadius: 6,
              position: 'absolute',
              left: 6,
              top: 6,
            },
          ]}
        />

        {/* Title and Episode below poster */}
        {(title || episode) && (
          <View style={styles.textContainer}>
            {title && (
              <Text style={[styles.title, { width: width }]} numberOfLines={2}>
                {title}
              </Text>
            )}
            {episode && (
              <Text
                style={[styles.episode, { width: width }]}
                numberOfLines={1}
              >
                {episode}
              </Text>
            )}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  focusRing: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderWidth: 2.8,
    // borderColor provided dynamically
    backgroundColor: 'transparent',
  },

  poster: {
    overflow: 'hidden',
  },

  placeholder: {
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerOutline: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },

  textContainer: {
    marginTop: 8,
    alignItems: 'flex-start',
  },

  title: {
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'left',
    lineHeight: 18,
  },

  episode: {
    fontSize: 12,
    fontWeight: '400',
    color: '#999999',
    textAlign: 'left',
    marginTop: 2,
    lineHeight: 16,
  },

  durationTag: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },

  durationText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '500',
  },
});

export default FocusableCard;
