import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { greeting, parseDay } from '@diya/core';

import { Diya } from '@/components/diya';
import { Button, Card, Pill, Screen, T } from '@/components/ui';
import { diyaImage, img } from '@/lib/assets';
import { useToday } from '@/lib/derived';
import { promptOfDay } from '@/lib/prompts';
import { useStore } from '@/lib/store';
import { C, F, moodMeta } from '@/theme';

export default function Home() {
  const name = useStore((s) => s.name);
  const t = useToday();
  const date = parseDay(t.today).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const litToday = t.myState === 'lit';
  const latest = t.todays[0];

  const status = !t.hasFriend
    ? litToday
      ? { text: 'Lit for today ✨', tone: 'success' as const }
      : { text: 'Your diya is waiting', tone: 'muted' as const }
    : t.status === 'both'
      ? { text: `You & ${t.friendName} are both lit ✨`, tone: 'success' as const }
      : t.status === 'you'
        ? { text: `Waiting for ${t.friendName} to light up`, tone: 'flame' as const }
        : t.status === 'friend'
          ? { text: `${t.friendName} is lit. Your turn! 🪔`, tone: 'flame' as const }
          : { text: 'Neither diya is lit yet tonight', tone: 'muted' as const };

  return (
    <Screen>
      <T v="caption">{date}</T>
      <T v="display" style={{ marginTop: 4 }}>
        {greeting()}, <T v="display" style={{ fontFamily: F.displayItalic, color: C.flame }}>{name}</T>
      </T>

      {/* Hero: the two diyas */}
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <Diya source={diyaImage(t.myState, t.streak)} lit={litToday} size={118} label="You" sub={litToday ? 'Lit' : 'Not yet'} />

          <View style={styles.streak}>
            <T style={styles.streakNum}>{t.streak}</T>
            <T v="caption" style={{ textAlign: 'center', marginTop: -2 }}>
              {t.hasFriend ? 'days\ntogether' : t.streak === 1 ? 'day' : 'days'}
            </T>
          </View>

          {t.hasFriend ? (
            <Diya
              source={diyaImage(t.friendState, t.streak)}
              lit={t.friendState === 'lit'}
              size={118}
              delay={600}
              label={t.friendName}
              sub={t.friendState === 'lit' ? 'Lit' : 'Not yet'}
            />
          ) : (
            <Pressable onPress={() => router.push('/invite')} style={styles.empty} accessibilityRole="button" accessibilityLabel="Invite your best friend">
              <View style={styles.emptyRing}>
                <Ionicons name="add" size={30} color={C.flame} />
              </View>
              <T style={styles.emptyLbl}>Add bestie</T>
              <T v="caption" style={{ fontSize: 12.5 }}>
                Light it together
              </T>
            </Pressable>
          )}
        </View>
        <View style={{ marginTop: 18 }}>
          <Pill tone={status.tone}>{status.text}</Pill>
        </View>
      </View>

      {/* Primary action */}
      {litToday ? (
        <Button kind="soft" title="Add another line" icon={<Ionicons name="add" size={20} color={C.text} />} onPress={() => router.push('/write')} />
      ) : (
        <Button title="Light my diya" icon={<Ionicons name="flame" size={20} color="#2A1606" />} onPress={() => router.push('/write')} />
      )}

      {/* Today's line or tonight's prompt */}
      {latest ? (
        <Card style={{ marginTop: 18 }}>
          <View style={styles.cardHead}>
            <T v="label">Today’s line</T>
            <T v="caption" style={{ color: moodMeta[latest.mood].color }}>
              {moodMeta[latest.mood].label}
            </T>
          </View>
          <T v="serif" style={{ marginTop: 10 }}>
            “{latest.text}”
          </T>
        </Card>
      ) : (
        <Pressable onPress={() => router.push({ pathname: '/write', params: { prompt: promptOfDay() } })}>
          <Card style={{ marginTop: 18 }}>
            <T v="label">Tonight’s prompt</T>
            <T v="serif" style={{ marginTop: 10 }}>
              {promptOfDay()}
            </T>
            <View style={styles.answer}>
              <T style={{ color: C.flame, fontFamily: F.semibold, fontSize: 14 }}>Answer in one line</T>
              <Ionicons name="arrow-forward" size={16} color={C.flame} />
            </View>
          </Card>
        </Pressable>
      )}

      {/* Progress to next milestone */}
      {t.streak > 0 ? (
        <Card style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={styles.mini}>
            <Diya source={t.streak >= 30 ? img.blazing : img.lit} size={44} lit={false} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h2" style={{ fontSize: 15 }}>
              {t.next - t.streak} more {t.next - t.streak === 1 ? 'day' : 'days'} to {t.next}
            </T>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.max(6, (t.streak / t.next) * 100)}%` }]} />
            </View>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 22,
    marginBottom: 22,
    paddingTop: 22,
    paddingBottom: 20,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: C.line,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  streak: { alignItems: 'center', minWidth: 64 },
  streakNum: { fontFamily: F.display, fontSize: 46, lineHeight: 52, color: C.flame, textAlign: 'center' },
  empty: { width: 118, alignItems: 'center' },
  emptyRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,178,44,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 11,
    marginBottom: 11,
    backgroundColor: 'rgba(255,178,44,0.05)',
  },
  emptyLbl: { fontFamily: F.semibold, fontSize: 15, color: C.text, marginTop: 6 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  answer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  mini: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,178,44,0.08)', alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 9, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.flame },
});
