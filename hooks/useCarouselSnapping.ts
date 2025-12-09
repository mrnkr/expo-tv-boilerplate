import { RefObject, useCallback, useRef } from 'react';
import { Animated, Easing, FlatList, NativeModules } from 'react-native';

const { TVEventEnhancer } = NativeModules;

export const useCarouselSnapping = (
  listRef: RefObject<FlatList | null>,
  itemWidth: number,
) => {
  const animatedOffset = useRef(new Animated.Value(0)).current;
  const isSnapping = useRef(false);
  const lastSnapTime = useRef(0);

  const itemSpacing = 30;
  const listPaddingLeft = 60;

  // ----------------------------------------
  // DPAD INPUT CONTROL
  // ----------------------------------------
  const disableDPAD = useCallback(() => {
    if (TVEventEnhancer?.disableTVEventHandler)
      TVEventEnhancer.disableTVEventHandler();
  }, []);

  const enableDPAD = useCallback(() => {
    if (TVEventEnhancer?.enableTVEventHandler)
      TVEventEnhancer.enableTVEventHandler();
  }, []);

  // Fallback (Android) — uses focus guard
  const blockDPAD = useCallback(() => {
    isSnapping.current = true;
  }, []);
  const allowDPAD = useCallback(() => {
    isSnapping.current = false;
  }, []);

  // ----------------------------------------
  // OVERSHOOT + VELOCITY
  // ----------------------------------------
  const scrollToWithPhysics = useCallback(
    (target: number) => {
      const now = Date.now();
      const delta = now - lastSnapTime.current;

      // The faster the user presses, the higher the velocity
      // This increases the overshoot + speed
      const velocityBoost = delta < 200 ? 1.8 : delta < 350 ? 1.3 : 1.0;

      lastSnapTime.current = now;

      const duration = 300 * velocityBoost;
      const overshoot = 1.1 * velocityBoost; // stronger overshoot when user presses fast

      // Disable DPAD during snap
      disableDPAD();
      blockDPAD();

      Animated.timing(animatedOffset, {
        toValue: target,
        duration,
        easing: Easing.out(Easing.back(overshoot)),
        useNativeDriver: false,
      }).start(() => {
        // Snap finished
        enableDPAD();
        allowDPAD();
      });

      const id = animatedOffset.addListener(({ value }) => {
        listRef.current?.scrollToOffset({
          offset: value,
          animated: false,
        });
      });

      Animated.timing(animatedOffset, {
        toValue: target,
        duration,
        easing: Easing.out(Easing.back(overshoot)),
        useNativeDriver: false,
      }).start(() => {
        animatedOffset.removeListener(id);
      });
    },
    [allowDPAD, animatedOffset, blockDPAD, disableDPAD, enableDPAD, listRef],
  );

  // ----------------------------------------
  // HANDLE FOCUS
  // ----------------------------------------
  const onItemFocus = useCallback(
    (index: number) => {
      if (isSnapping.current) return; // Block new snaps during current snap

      const baseOffset =
        index * (itemWidth + itemSpacing) - 400 + listPaddingLeft;

      const clamped = Math.max(0, baseOffset);

      scrollToWithPhysics(clamped);
    },
    [itemWidth, scrollToWithPhysics],
  );

  return onItemFocus;
};
