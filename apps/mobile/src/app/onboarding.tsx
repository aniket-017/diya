import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, T } from '@/components/ui';
import { img } from '@/lib/assets';
import { useStore } from '@/lib/store';
import { C, F, MAX_W } from '@/theme';

const PAGES = [
  { image: img.onboard1, title: 'One line a day.', body: 'No blank pages. Type or speak a single line about your day. That’s it.' },
  { image: img.onboard2, title: 'Watch your diya light up.', body: 'Every line lights your diya. Keep it glowing, day after day.' },
  { image: img.onboard3, title: 'Keep it lit, together.', body: 'Pair with your best friend. Your streak grows only when you both write. Your words stay 100% private.' },
];

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = Math.min(width, MAX_W);
  const [page, setPage] = useState(0);
  const [askName, setAskName] = useState(false);
  const [name, setName] = useState('');
  const list = useRef<FlatList>(null);
  const finish = useStore((s) => s.finishOnboarding);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setPage(Math.round(e.nativeEvent.contentOffset.x / w));

  const next = () => {
    if (page < PAGES.length - 1) list.current?.scrollToIndex({ index: page + 1, animated: true });
    else setAskName(true);
  };

  const imgH = Math.min(height * 0.5, w * 1.05);

  if (askName) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
        <View style={[styles.col, { paddingTop: insets.top + 60, maxWidth: MAX_W }]}>
          <Image source={img.content} style={{ width: 150, height: 150, alignSelf: 'center' }} contentFit="contain" />
          <T v="title" style={{ textAlign: 'center', marginTop: 24 }}>
            What should we call you?
          </T>
          <T v="caption" style={{ textAlign: 'center', marginTop: 8 }}>
            Your best friend will see this name. Nothing else.
          </T>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your first name"
            placeholderTextColor={C.dim}
            autoFocus
            maxLength={24}
            returnKeyType="done"
            onSubmitEditing={() => name.trim() && finish(name)}
            style={styles.input}
          />
          <View style={{ flex: 1 }} />
          <Button title="Light my first diya" disabled={!name.trim()} onPress={() => finish(name)} style={{ marginBottom: insets.bottom + 24 }} />
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.root}>
      <View style={{ width: w, flex: 1, alignSelf: 'center' }}>
        <FlatList
          ref={list}
          data={PAGES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScroll}
          onScroll={Platform.OS === 'web' ? onScroll : undefined}
          scrollEventThrottle={32}
          keyExtractor={(p) => p.title}
          getItemLayout={(_, i) => ({ length: w, offset: w * i, index: i })}
          renderItem={({ item, index }) => (
            <View style={{ width: w }}>
              <View style={{ height: imgH + insets.top }}>
                <Image source={item.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={index === 0 ? 'center' : 'top'} />
                <LinearGradient colors={['transparent', C.night]} locations={[0.55, 1]} style={StyleSheet.absoluteFill} />
              </View>
              <View style={styles.col}>
                <T v="display" style={{ textAlign: 'center' }}>
                  {item.title}
                </T>
                <T v="body" style={{ textAlign: 'center', color: C.muted, marginTop: 12, fontSize: 16, lineHeight: 24 }}>
                  {item.body}
                </T>
              </View>
            </View>
          )}
        />
        <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.dots}>
            {PAGES.map((_, i) => (
              <View key={i} style={[styles.dot, i === page && styles.dotOn]} />
            ))}
          </View>
          <Button title={page === PAGES.length - 1 ? 'Get started' : 'Next'} onPress={next} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.night },
  col: { paddingHorizontal: 28, width: '100%', alignSelf: 'center', flex: 1 },
  footer: { paddingHorizontal: 24, gap: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.18)' },
  dotOn: { width: 24, backgroundColor: C.flame },
  input: {
    marginTop: 28,
    height: 60,
    borderRadius: 20,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    color: C.text,
    outlineStyle: 'none' as never,
    fontFamily: F.medium,
    fontSize: 18,
    textAlign: 'center',
  },
});
