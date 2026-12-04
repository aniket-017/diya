import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { EntryTag, Mood } from '@diya/core';

import { MoodPicker } from '@/components/mood-picker';
import { Backdrop, Button, T } from '@/components/ui';
import { haptic } from '@/lib/device';
import { promptOfDay } from '@/lib/prompts';
import { useStore } from '@/lib/store';
import { C, F, MAX_W } from '@/theme';

const TAGS: { key: EntryTag; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'gratitude', label: 'Grateful', icon: 'heart-outline' },
  { key: 'happy', label: 'Happy moment', icon: 'sunny-outline' },
  { key: 'learning', label: 'Learning', icon: 'school-outline' },
  { key: 'idea', label: 'Idea', icon: 'bulb-outline' },
];

export default function Write() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ prompt?: string }>();
  const [text, setText] = useState('');
  const [mood, setMood] = useState<Mood | null>(null);
  const [tags, setTags] = useState<EntryTag[]>([]);
  const addEntry = useStore((s) => s.addEntry);
  const prompt = params.prompt ?? promptOfDay();
  const canSave = text.trim().length > 0 && mood !== null;

  const save = () => {
    if (!canSave) return;
    haptic.success();
    addEntry({ text, mood: mood!, tags });
    router.replace('/lit');
  };

  return (
    <View style={styles.root}>
      <Backdrop />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={26} color={C.muted} />
            </Pressable>
            <T v="label">Tonight</T>
            <View style={{ width: 26 }} />
          </View>

          <T v="title" style={{ marginTop: 18 }}>
            How was today?
          </T>
          <View style={{ marginTop: 16 }}>
            <MoodPicker value={mood} onChange={setMood} />
          </View>

          <View style={styles.box}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={prompt}
              placeholderTextColor={C.dim}
              multiline
              maxLength={600}
              autoFocus={Platform.OS !== 'web'}
              style={styles.input}
            />
            <View style={styles.boxFoot}>
              <View style={styles.hint}>
                <Ionicons name="mic-outline" size={16} color={C.dim} />
                <T v="caption" style={{ fontSize: 12 }}>
                  Tip: use your keyboard’s mic to speak
                </T>
              </View>
              <T v="caption" style={{ fontSize: 12 }}>
                {text.length}/600
              </T>
            </View>
          </View>

          <View style={styles.tags}>
            {TAGS.map((tg) => {
              const on = tags.includes(tg.key);
              return (
                <Pressable
                  key={tg.key}
                  onPress={() => {
                    haptic.tap();
                    setTags(on ? tags.filter((x) => x !== tg.key) : [...tags, tg.key]);
                  }}
                  style={[styles.tag, on && styles.tagOn]}
                >
                  <Ionicons name={tg.icon} size={14} color={on ? C.flame : C.muted} />
                  <T style={[styles.tagTxt, on && { color: C.flame }]}>{tg.label}</T>
                </Pressable>
              );
            })}
          </View>

          <View style={{ flex: 1, minHeight: 24 }} />
          <View style={styles.privacy}>
            <Ionicons name="lock-closed" size={13} color={C.dim} />
            <T v="caption" style={{ fontSize: 12 }}>
              Only you can read this. Your friend just sees your diya light up.
            </T>
          </View>
          <Button title="Save & light my diya" disabled={!canSave} onPress={save} icon={<Ionicons name="flame" size={20} color="#2A1606" />} />
          {!mood && text.trim() ? (
            <T v="caption" style={{ textAlign: 'center', marginTop: 10 }}>
              Pick a mood to continue
            </T>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.night },
  wrap: { flexGrow: 1, width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 20 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  box: {
    marginTop: 18,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    padding: 18,
  },
  input: { minHeight: 120, outlineStyle: 'none' as never, color: C.text, fontFamily: F.serif, fontSize: 20, lineHeight: 29, textAlignVertical: 'top' },
  boxFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tagOn: { borderColor: 'rgba(255,178,44,0.55)', backgroundColor: 'rgba(255,178,44,0.1)' },
  tagTxt: { fontFamily: F.medium, fontSize: 13, color: C.muted },
  privacy: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
});
