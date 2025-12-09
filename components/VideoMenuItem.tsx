import React, { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusableButton from './FocusableButton';

interface Props {
  item: {
    id: string;
    label: string;
    onPress: () => void;
  };
  hasTVPreferredFocus?: boolean;
}

const VideoMenuItem: React.FC<Props> = ({ item, hasTVPreferredFocus }) => {
  const buttonRef = useRef<View>(null);

  return (
    <FocusableButton
      ref={buttonRef}
      style={(args) => [
        styles.menuItem,
        args.focused && styles.focusedMenuItem,
      ]}
      hasTVPreferredFocus={hasTVPreferredFocus}
      onPress={item.onPress}
      nextFocusLeft={buttonRef.current}
      nextFocusRight={buttonRef.current}
    >
      <Text style={styles.menuItemText}>{item.label}</Text>
    </FocusableButton>
  );
};

const styles = StyleSheet.create({
  menuItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  focusedMenuItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    transform: [{ scale: 1.05 }],
  },
  menuItemText: {
    color: '#ffffff',
    fontSize: 16,
  },
});

export default VideoMenuItem;
