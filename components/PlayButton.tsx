import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import FocusableButton from './FocusableButton';

interface PlayButtonProps {
  isPlaying: boolean;
  focused: boolean;
  onPress: () => void;
  onFocus: () => void;
}

const PlayButton: React.FC<PlayButtonProps> = ({
  isPlaying,
  focused,
  onPress,
  onFocus,
}) => {
  const playBtnRef = useRef<View>(null);

  return (
    <View style={styles.centerControls}>
      <FocusableButton
        ref={playBtnRef}
        style={[styles.playButton, focused && styles.focusedPlayButton]}
        onPress={onPress}
        onFocus={onFocus}
        nextFocusLeft={playBtnRef.current}
        nextFocusRight={playBtnRef.current}
      >
        {isPlaying ? (
          <Ionicons name="pause" size={48} color="#000000" />
        ) : (
          <Ionicons name="play" size={48} color="#000000" />
        )}
      </FocusableButton>
    </View>
  );
};

const styles = StyleSheet.create({
  centerControls: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 50,
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusedPlayButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    transform: [{ scale: 1.1 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
});

export default PlayButton;
