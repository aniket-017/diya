import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import { Card, Screen, T } from '@/components/ui';
import { img } from '@/lib/assets';
import { cancelReminder, scheduleReminder } from '@/lib/device';
import { useToday } from '@/lib/derived';
import { useStore } from '@/lib/store';
import { C, F } from '@/theme';

const TIMES = [
  { hour: 20, minute: 30 },
  { hour: 21, minute: 30 },
  { hour: 22, minute: 30 },
  { hour: 23, minute: 0 },
];
const fmt = (h: number, m: number) => new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export default function Me() {
  const s = useStore();
  const t = useToday();

  const cycleTime = async () => {
    const i = TIMES.findIndex((x) => x.hour === s.reminder?.hour && x.minute === s.reminder?.minute);
    const nx = TIMES[(i + 1) % TIMES.length];
    s.setReminder(nx);
    await scheduleReminder(nx.hour, nx.minute, s.name);
  };

  const confirmReset = () => {
    const go = () => s.reset();
    if (Platform.OS === 'web') go();
    else
      Alert.alert('Erase everything?', 'This deletes all your lines on this phone. It can’t be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Erase', style: 'destructive', onPress: go },
      ]);
  };

  return (
    <Screen>
      <View style={styles.profile}>
        <Image source={img.content} style={{ width: 76, height: 76 }} contentFit="contain" />
        <View style={{ flex: 1 }}>
          <T v="title">{s.name}</T>
          <T v="caption">
            {t.totalDays} days lit · best friend: {s.pair?.friend.name ?? 'not added'}
          </T>
        </View>
      </View>

      <T v="label" style={styles.section}>
        Habit
      </T>
      <Card style={styles.group}>
        <Row icon="notifications-outline" title="Daily reminder" sub={s.reminder ? fmt(s.reminder.hour, s.reminder.minute) : 'Off'}>
          <Switch
            value={!!s.reminder}
            onValueChange={async (on) => {
              if (on) {
                s.setReminder(TIMES[1]);
                await scheduleReminder(TIMES[1].hour, TIMES[1].minute, s.name);
              } else {
                s.setReminder(null);
                await cancelReminder();
              }
            }}
            trackColor={{ true: C.flame, false: 'rgba(255,255,255,0.15)' }}
            thumbColor="#fff"
          />
        </Row>
        {s.reminder ? <Row icon="time-outline" title="Change time" sub="Tap to cycle" onPress={cycleTime} chevron /> : null}
      </Card>

      <T v="label" style={styles.section}>
        Privacy
      </T>
      <Card style={styles.group}>
        <Row icon="finger-print" title="App lock" sub="Fingerprint / Face / PIN">
          <Switch
            value={s.lockEnabled}
            onValueChange={s.setLock}
            trackColor={{ true: C.flame, false: 'rgba(255,255,255,0.15)' }}
            thumbColor="#fff"
          />
        </Row>
        <Row icon="shield-checkmark-outline" title="Your words stay on this phone" sub="Friends only see when you light your diya" />
      </Card>

      <T v="label" style={styles.section}>
        Friend
      </T>
      <Card style={styles.group}>
        <Row icon="heart-outline" title={s.pair ? `Paired with ${s.pair.friend.name}` : 'Invite your best friend'} onPress={() => router.push(s.pair ? '/jodi' : '/invite')} chevron />
      </Card>

      <T v="label" style={styles.section}>
        Coming soon
      </T>
      <Card style={styles.group}>
        <Row icon="book-outline" title="Life Book" sub="Gratitude, learnings, ideas & goals, auto-sorted" />
        <Row icon="mail-outline" title="Letters from past you" sub="A line from a week, a month, a year ago" />
      </Card>

      <Pressable onPress={confirmReset} style={{ alignSelf: 'center', marginTop: 28, padding: 8 }}>
        <T v="caption" style={{ color: '#FF9C8A' }}>
          Erase all data on this device
        </T>
      </Pressable>
      <T v="caption" style={{ textAlign: 'center', color: C.dim, marginTop: 6 }}>
        Diya v0.1 · Keep the diya lit. Together.
      </T>
    </Screen>
  );
}

function Row({
  icon,
  title,
  sub,
  children,
  onPress,
  chevron,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub?: string;
  children?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const body = (
    <View style={styles.row}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={19} color={C.flame} />
      </View>
      <View style={{ flex: 1 }}>
        <T style={{ fontFamily: F.medium, fontSize: 15, color: C.text }}>{title}</T>
        {sub ? (
          <T v="caption" style={{ fontSize: 12.5, marginTop: 1 }}>
            {sub}
          </T>
        ) : null}
      </View>
      {children}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={C.dim} /> : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  section: { marginTop: 26, marginBottom: 10 },
  group: { padding: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,178,44,0.1)', alignItems: 'center', justifyContent: 'center' },
});
