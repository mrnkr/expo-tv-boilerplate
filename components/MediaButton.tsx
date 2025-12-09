import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import FocusableButton from './FocusableButton';

type IconType = 'closed-caption' | 'volume-high' | 'skip-next';

interface MediaButtonProps {
  iconType: IconType;
  focused: boolean;
  onPress: () => void;
  onFocus: () => void;
}

const MediaButton: React.FC<MediaButtonProps> = ({
  iconType,
  focused,
  onPress,
  onFocus,
}) => {
  const iconColor = focused ? '#000000' : '#ffffff';

  return (
    <FocusableButton
      style={[styles.menuButton, focused && styles.focusedButton]}
      onPress={onPress}
      onFocus={onFocus}
    >
      {iconType === 'closed-caption' ? (
        <MaterialIcons name="closed-caption" size={24} color={iconColor} />
      ) : iconType === 'volume-high' ? (
        <Ionicons name="volume-high" size={24} color={iconColor} />
      ) : (
        <Ionicons name="play-skip-forward" size={24} color={iconColor} />
      )}
    </FocusableButton>
  );
};

const styles = StyleSheet.create({
  menuButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 60,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusedButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    transform: [{ scale: 1.1 }],
  },
});

export default MediaButton;
