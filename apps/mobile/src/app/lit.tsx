import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MILESTONES } from '@diya/core';

import { Diya } from '@/components/diya';
import { Backdrop, Button, Pill, T } from '@/components/ui';
import { api } from '@/lib/api';
import { img } from '@/lib/assets';
import { useToday } from '@/lib/derived';
import { useStore } from '@/lib/store';
import { C, F, MAX_W } from '@/theme';

export default function Lit() {
  const insets = useSafeAreaInsets();
  const t = useToday();
  const pair = useStore((s) => s.pair);
  const demo = useStore((s) => s.demo);
  const friendLitToday = useStore((s) => s.friendLitToday);
  const [nudged, setNudged] = useState(false);
  const milestone = (MILESTONES as readonly number[]).includes(t.streak);

  const nudge = async () => {
    setNudged(true);
    if (pair) await api.nudge(pair.id).catch(() => {});
    // Demo: the pretend friend answers a few seconds later.
    if (demo) setTimeout(friendLitToday, 2500);
  };

  const share = () =>
    Share.share({
      message: t.hasFriend
        ? `🪔 ${t.friendName} and I have kept our diya lit for ${t.streak} days. Start yours: https://diya.app`
        : `🪔 ${t.streak} days of one-line diary on Diya. https://diya.app`,
    }).catch(() => {});

  const waiting = t.hasFriend && t.status === 'you';
  const both = t.hasFriend && t.status === 'both';

  return (
    <View style={styles.root}>
      <Backdrop />
      <View style={[styles.wrap, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.center}>
          <Diya source={both ? img.jodi : milestone ? img.cheer : img.celebrate} size={both ? 250 : 230} pop />
          <Animated.View entering={FadeInDown.delay(350).duration(500)} style={{ alignItems: 'center' }}>
            <T v="label" style={{ color: C.flame, marginTop: 22 }}>
              {both ? 'Both diyas lit' : 'Your diya is lit'}
            </T>
            <T style={styles.big}>
              {t.streak} {t.streak === 1 ? 'day' : 'days'}
            </T>
            <T v="body" style={{ color: C.muted, textAlign: 'center', maxWidth: 300 }}>
              {both
                ? `You and ${t.friendName} kept the flame alive tonight.`
                : waiting
                  ? `${t.friendName} hasn’t lit up yet. A tiny nudge helps.`
                  : milestone
                    ? 'A milestone! Look at that glow.'
                    : 'One line, one more glowing day.'}
            </T>
            {nudged && waiting ? (
              <View style={{ marginTop: 14 }}>
                <Pill tone="flame">Nudge sent 🪔</Pill>
              </View>
            ) : null}
          </Animated.View>
        </View>

        <Animated.View entering={FadeInDown.delay(600).duration(500)} style={{ gap: 12 }}>
          {waiting && !nudged ? (
            <Button title={`Nudge ${t.friendName}`} icon={<Ionicons name="notifications" size={19} color="#2A1606" />} onPress={nudge} />
          ) : (
            <Button title="Share the glow" icon={<Ionicons name="share-social" size={19} color="#2A1606" />} onPress={share} />
          )}
          {!t.hasFriend ? (
            <Button kind="ghost" title="Invite your best friend" onPress={() => router.replace('/invite')} />
          ) : null}
          <Button kind="soft" title="Done" onPress={() => router.back()} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.night },
  wrap: { flex: 1, width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: F.display, fontSize: 52, lineHeight: 60, color: C.text, marginVertical: 6 },
});
