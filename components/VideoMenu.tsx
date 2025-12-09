import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import VideoMenuItem from './VideoMenuItem';

interface MenuItem {
  id: string;
  label: string;
  onPress: () => void;
}

interface Props {
  title: string;
  items: MenuItem[];
  visible: boolean;
}

const VideoMenu: React.FC<Props> = ({ title, items, visible }) => {
  if (!visible) return null;

  return (
    <View style={styles.menu}>
      <Text style={styles.menuTitle}>{title}</Text>
      {items.map((item, index) => (
        <VideoMenuItem
          key={item.id}
          item={item}
          hasTVPreferredFocus={index === 0}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    top: 120,
    right: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 12,
    padding: 20,
    minWidth: 200,
  },
  menuTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
});

export default VideoMenu;
