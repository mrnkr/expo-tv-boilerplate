import { RefObject, useCallback, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  NativeModules,
  ScrollView,
} from 'react-native';

const { TVEventEnhancer } = NativeModules;

type ReturnValue = [
  (index: number, height: number) => void,
  (index: number) => void,
];

export const useVerticalSnapping = (
  scrollRef: RefObject<ScrollView | null>,
): ReturnValue => {
  const animatedOffset = useRef(new Animated.Value(0)).current;
  const isSnapping = useRef(false);
  const lastSnapTime = useRef(0);
  const rowHeights = useRef<Record<number, number>>({}); // row height including title

  const screenHeight = Dimensions.get('window').height;
  const rowSpacing = 32; // space between rows
  const initialPadding = 60; // top padding

  // ----------------------------------------
  // DPAD LOCKING
  // ----------------------------------------
  const disableDPAD = useCallback(() => {
    TVEventEnhancer?.disableTVEventHandler?.();
    isSnapping.current = true;
  }, []);
  const enableDPAD = useCallback(() => {
    TVEventEnhancer?.enableTVEventHandler?.();
    isSnapping.current = false;
  }, []);

  // ----------------------------------------
  // VERTICAL PHYSICS-BASED SNAP
  // ----------------------------------------
  const computeOffset = useCallback(
    (rowIndex: number) => {
      let offset = initialPadding;

      for (let i = 0; i < rowIndex; i++) {
        offset += rowHeights.current[i] ?? 0;
        offset += rowSpacing;
      }

      offset += (rowHeights.current[rowIndex] ?? 0) / 2;
      offset -= screenHeight / 2;

      return Math.max(0, offset);
    },
    [screenHeight],
  );

  const snapToRow = useCallback(
    (target: number) => {
      // velocity detection
      const now = Date.now();
      const delta = now - lastSnapTime.current;
      lastSnapTime.current = now;

      const velocityBoost = delta < 200 ? 1.8 : delta < 350 ? 1.3 : 1.0;

      const overshootAmount = 1.1 * velocityBoost;
      const duration = 300 * velocityBoost;

      disableDPAD();

      Animated.timing(animatedOffset, {
        toValue: target,
        duration,
        easing: Easing.out(Easing.back(overshootAmount)),
        useNativeDriver: false,
      }).start(() => {
        enableDPAD();
      });

      const id = animatedOffset.addListener(({ value }) => {
        scrollRef.current?.scrollTo({
          y: value,
          animated: false,
        });
      });

      // cleanup
      Animated.timing(animatedOffset, {
        toValue: target,
        duration,
        easing: Easing.out(Easing.back(overshootAmount)),
        useNativeDriver: false,
      }).start(() => {
        animatedOffset.removeListener(id);
      });
    },
    [animatedOffset, disableDPAD, enableDPAD, scrollRef],
  );

  const onRowLayout = useCallback((index: number, height: number) => {
    rowHeights.current[index] = height;
  }, []);

  // ----------------------------------------
  // Called when a row receives focus from a child card
  // ----------------------------------------
  const onRowFocus = useCallback(
    (rowIndex: number) => {
      if (isSnapping.current) return;
      const target = computeOffset(rowIndex);
      snapToRow(target);
    },
    [computeOffset, snapToRow],
  );

  return [onRowLayout, onRowFocus];
};
