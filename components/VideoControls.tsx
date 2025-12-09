import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  HWEvent,
  StyleSheet,
  Text,
  useTVEventHandler,
  View,
} from 'react-native';

import MediaButton from './MediaButton';
import PlayButton from './PlayButton';
import ProgressBar from './ProgressBar';
import VideoMenu from './VideoMenu';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Track = any;

interface VideoControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  title?: string | undefined;
  subtitle?: string | undefined;
  availableAudioTracks: Track[];
  availableSubtitleTracks: Track[];
  onPlayPause: () => void;
  onSubtitleToggle: (subtitleTrack: Track | null) => void;
  onAudioToggle: (audioTrack: Track | null) => void;
  onSeekForward: () => void;
  onSeekBackward: () => void;
  onSkipNext?: (() => void) | undefined;
}

const VideoControls: React.FC<VideoControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  title,
  subtitle,
  availableSubtitleTracks,
  availableAudioTracks,
  onPlayPause,
  onSubtitleToggle,
  onAudioToggle,
  onSeekForward,
  onSeekBackward,
  onSkipNext,
}) => {
  const [controlsVisible, setControlsVisible] = useState(true);
  const [showSubtitleMenu, setShowSubtitleMenu] = useState(false);
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const [focusedElement, setFocusedElement] = useState<string>('playButton');
  const controlsOpacity = useRef(new Animated.Value(0)).current;

  const handleSeekEvents = useCallback(
    (evt: HWEvent) => {
      if (focusedElement === 'progressBar') {
        switch (evt.eventType) {
          case 'left':
            onSeekBackward?.();
            break;
          case 'right':
            onSeekForward?.();
            break;
        }
      }
    },
    [focusedElement, onSeekBackward, onSeekForward],
  );

  useTVEventHandler(handleSeekEvents);

  const hideControls = useCallback(() => {
    Animated.timing(controlsOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setControlsVisible(false);
    });
  }, [controlsOpacity]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (controlsVisible) {
        if (showSubtitleMenu || showAudioMenu) {
          setShowAudioMenu(false);
          setShowSubtitleMenu(false);
          return true;
        }

        hideControls(); // Hide controls
        return true; // <-- prevent leaving screen
      }

      return false; // allow navigation to pop the screen
    });

    return () => sub.remove();
  }, [controlsVisible, hideControls, showAudioMenu, showSubtitleMenu]);

  // Auto-hide controls after 5 seconds of inactivity
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (controlsVisible && !showSubtitleMenu && !showAudioMenu) {
      timeout = setTimeout(() => {
        hideControls();
      }, 5000);
    }
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [
    controlsVisible,
    hideControls,
    focusedElement,
    showSubtitleMenu,
    showAudioMenu,
  ]);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    Animated.timing(controlsOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [controlsOpacity]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const handleSubtitlePress = useCallback(() => {
    setShowSubtitleMenu(!showSubtitleMenu);
    setShowAudioMenu(false);
  }, [showSubtitleMenu]);

  const handleAudioPress = useCallback(() => {
    setShowAudioMenu(!showAudioMenu);
    setShowSubtitleMenu(false);
  }, [showAudioMenu]);

  return (
    <Animated.View
      style={[styles.controlsContainer, { opacity: controlsOpacity }]}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.titleContainer}>
          <Text style={styles.titleText}>{title}</Text>
          {subtitle && <Text style={styles.subtitleText}>{subtitle}</Text>}
        </View>
        <View style={styles.topButtons}>
          {availableSubtitleTracks.length ? (
            <MediaButton
              iconType="closed-caption"
              focused={focusedElement === 'subtitleButton'}
              onPress={handleSubtitlePress}
              onFocus={() => {
                setFocusedElement('subtitleButton');
                showControls();
              }}
            />
          ) : null}
          {availableAudioTracks.length > 1 ? (
            <MediaButton
              iconType="volume-high"
              focused={focusedElement === 'audioButton'}
              onPress={handleAudioPress}
              onFocus={() => {
                setFocusedElement('audioButton');
                showControls();
              }}
            />
          ) : null}
          {onSkipNext ? (
            <MediaButton
              iconType="skip-next"
              focused={focusedElement === 'skipNextButton'}
              onPress={onSkipNext}
              onFocus={() => {
                setFocusedElement('skipNextButton');
                showControls();
              }}
            />
          ) : null}
        </View>
      </View>

      {/* Center Play Button */}
      <PlayButton
        isPlaying={isPlaying}
        focused={focusedElement === 'playButton'}
        onPress={onPlayPause}
        onFocus={() => {
          setFocusedElement('playButton');
          showControls();
        }}
      />

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <Text style={styles.timeText}>{formatTime(currentTime)}</Text>

        {/* Progress Bar */}
        <ProgressBar
          currentTime={currentTime}
          duration={duration}
          focused={focusedElement === 'progressBar'}
          onFocus={() => {
            setFocusedElement('progressBar');
            showControls();
          }}
        />

        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>

      {/* Subtitle Menu */}
      <VideoMenu
        title="Subtitles"
        visible={showSubtitleMenu}
        items={availableSubtitleTracks.map((track) => ({
          id: `subtitle-${track.id}`,
          label: track.name,
          onPress: () => {
            onSubtitleToggle(track);
            setShowSubtitleMenu(false);
          },
        }))}
      />

      {/* Audio Menu */}
      <VideoMenu
        title="Audio"
        visible={showAudioMenu}
        items={availableAudioTracks.map((track) => ({
          id: `audio-${track.id}`,
          label: track.name,
          onPress: () => {
            onAudioToggle(track);
            setShowAudioMenu(false);
          },
        }))}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  controlsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 32,
    paddingHorizontal: 40,
  },
  titleContainer: {
    flex: 1,
  },
  titleText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitleText: {
    color: '#cccccc',
    fontSize: 16,
    fontWeight: '400',
    marginTop: 4,
  },
  topButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 40,
    paddingHorizontal: 40,
    gap: 20,
  },
  timeText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    minWidth: 60,
    textAlign: 'center',
  },
});

export default VideoControls;
