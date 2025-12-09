import { useRouter } from 'expo-router';
import { useRef } from 'react';
import {
  FlatList,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useCarouselSnapping } from '../hooks/useCarouselSnapping';
import FocusableCard from './FocusableCard';

interface Props {
  title?: string;
  items: string[];
  onFocus?: () => void;
  onLayout?: (e: LayoutChangeEvent) => void;
}

const CarouselRow: React.FC<Props> = ({ title, items, onFocus, onLayout }) => {
  const listRef = useRef<FlatList>(null);
  const router = useRouter();

  const handleItemFocus = useCarouselSnapping(listRef, 300);

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.container} onLayout={onLayout}>
      {title && <Text style={styles.title}>{title}</Text>}

      <FlatList
        ref={listRef}
        data={items}
        horizontal
        keyExtractor={(item) => item.ratingKey}
        renderItem={({ item, index }) => (
          <View style={styles.cardWrapper}>
            <FocusableCard
              poster={item.images?.['thumb']}
              width={300}
              height={450}
              viewOffset={item.viewOffset}
              focusedScale={1.05}
              focusColor="#ffffff"
              onFocus={() => {
                onFocus?.();
                handleItemFocus(index);
              }}
              onPress={() => {
                if (item.type === 'show') {
                  router.navigate({
                    pathname: '/show/[showKey]',
                    params: { showKey: item.ratingKey },
                  });
                } else {
                  router.navigate({
                    pathname: '/play/[key]',
                    params: {
                      key: item.ratingKey,
                      viewOffset: item.viewOffset
                        ? `${item.viewOffset}`
                        : undefined,
                    },
                  });
                }
              }}
            />
          </View>
        )}
        contentContainerStyle={styles.listPadding}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    marginLeft: 70,
    marginBottom: 24,
    fontWeight: '600', // Apple-style semi-bold
  },
  listPadding: {
    paddingLeft: 60,
    paddingRight: 20,
  },
  cardWrapper: {
    paddingVertical: 8,
    marginRight: 30,
  },
});

export default CarouselRow;
