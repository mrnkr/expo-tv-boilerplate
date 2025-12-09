import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusableButton from './FocusableButton';

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  focused: boolean;
  onFocus: () => void;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  currentTime,
  duration,
  focused,
  onFocus,
}) => {
  const progressBarRef = useRef<View>(null);

  return (
    <FocusableButton
      ref={progressBarRef}
      style={[
        styles.progressContainer,
        focused && styles.focusedProgressContainer,
      ]}
      onFocus={onFocus}
      nextFocusLeft={progressBarRef.current}
      nextFocusRight={progressBarRef.current}
    >
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${duration ? (currentTime / duration) * 100 : 0}%`,
            },
          ]}
        />
        {focused && <View style={styles.progressIndicator} />}
      </View>
      {focused && (
        <View style={styles.seekInstructions}>
          <Text style={styles.seekText}>← 10s | 10s →</Text>
        </View>
      )}
    </FocusableButton>
  );
};

const styles = StyleSheet.create({
  progressContainer: {
    flex: 1,
    paddingVertical: 8,
  },
  focusedProgressContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 4,
  },
  progressIndicator: {
    position: 'absolute',
    top: -4,
    right: 0,
    width: 16,
    height: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    transform: [{ translateX: 8 }],
  },
  seekInstructions: {
    position: 'absolute',
    top: -30,
    left: '50%',
    transform: [{ translateX: -50 }],
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  seekText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default ProgressBar;
