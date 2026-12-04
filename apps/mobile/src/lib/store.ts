import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays, dayKey, type DayKey, type Entry, type EntryTag, type Mood, type Pair } from '@diya/core';

import { api } from './api';

/**
 * Local-first app state.
 * - Diary text lives only on this device (next step before store release: move entries to an
 *   encrypted SQLite DB, see docs/ARCHITECTURE.md).
 * - Only "I lit my diya on day X" is synced to the server so the friend's streak can work.
 */

export interface Reminder {
  hour: number;
  minute: number;
}

interface State {
  name: string;
  onboarded: boolean;
  lockEnabled: boolean;
  reminder: Reminder | null;
  entries: Entry[];
  pair: Pair | null;
  inviteCode: string | null;
  demo: boolean;

  finishOnboarding: (name: string) => void;
  setName: (name: string) => void;
  setLock: (on: boolean) => void;
  setReminder: (r: Reminder | null) => void;
  addEntry: (input: { text: string; mood: Mood; tags: EntryTag[]; day?: DayKey }) => Entry;
  deleteEntry: (id: string) => void;
  setPair: (p: Pair | null) => void;
  setInviteCode: (c: string | null) => void;
  friendLitToday: () => void;
  useRefill: (day: DayKey) => void;
  startDemo: () => void;
  reset: () => void;
}

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const initial = {
  name: '',
  onboarded: false,
  lockEnabled: false,
  reminder: { hour: 21, minute: 30 } as Reminder | null,
  entries: [] as Entry[],
  pair: null as Pair | null,
  inviteCode: null as string | null,
  demo: false,
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      finishOnboarding: (name) => set({ name: name.trim() || 'Friend', onboarded: true }),
      setName: (name) => set({ name }),
      setLock: (lockEnabled) => set({ lockEnabled }),
      setReminder: (reminder) => set({ reminder }),

      addEntry: ({ text, mood, tags, day }) => {
        const now = Date.now();
        const e: Entry = { id: uid(), day: day ?? dayKey(), text: text.trim(), mood, tags, createdAt: now, updatedAt: now };
        set({ entries: [e, ...get().entries] });
        api.markLit(e.day, mood).catch(() => {});
        return e;
      },
      deleteEntry: (id) => set({ entries: get().entries.filter((e) => e.id !== id) }),
      setPair: (pair) => set({ pair }),
      setInviteCode: (inviteCode) => set({ inviteCode }),

      friendLitToday: () => {
        const p = get().pair;
        if (!p) return;
        const t = dayKey();
        if (p.friend.litDays.includes(t)) return;
        set({ pair: { ...p, friend: { ...p.friend, litDays: [...p.friend.litDays, t] } } });
      },
      useRefill: (day) => {
        const p = get().pair;
        if (!p) return;
        set({ pair: { ...p, refills: [...p.refills, day] } });
      },

      /** Demo mode: a pretend best friend + 12 days of history, so the whole flow can be tried alone. */
      startDemo: () => {
        const t = dayKey();
        const lines = [
          'Finally finished the book I started in October.',
          'Chai with Mom on the terrace. Simple and perfect.',
          'Work was heavy but I stayed calm in the meeting.',
          'Learned that asking for help is not weakness.',
          'Walked 6,000 steps. Felt light after.',
          'Rainy evening, old songs, no phone for an hour.',
          'Got a small thank-you from a colleague today.',
          'Tired. Still showed up. That counts.',
          'Cooked dal for the first time. Not bad!',
          'Called an old friend. Laughed a lot.',
          'Planned my week on Sunday night, felt in control.',
          'Grateful for a quiet morning.',
        ];
        const moods: Mood[] = [4, 5, 3, 4, 4, 3, 5, 2, 4, 5, 4, 3];
        const mine: Entry[] = lines.map((text, i) => {
          const day = addDays(t, -(i + 1));
          const ts = Date.now() - (i + 1) * 86400000;
          return { id: uid(), day, text, mood: moods[i], tags: [], createdAt: ts, updatedAt: ts };
        });
        const friendDays = Array.from({ length: 12 }, (_, i) => addDays(t, -(i + 1)));
        set({
          demo: true,
          entries: [...get().entries.filter((e) => e.day === t), ...mine],
          pair: { id: 'demo', friend: { id: 'neha', name: 'Neha', litDays: friendDays }, refills: [], createdAt: Date.now() },
        });
      },
      reset: () => set({ ...initial }),
    }),
    {
      name: 'diya-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        name: s.name,
        onboarded: s.onboarded,
        lockEnabled: s.lockEnabled,
        reminder: s.reminder,
        entries: s.entries,
        pair: s.pair,
        inviteCode: s.inviteCode,
        demo: s.demo,
      }),
    },
  ),
);

/** Wait for persisted state to load (used by the root layout). */
export function useHydrated() {
  const [h, setH] = useState(useStore.persist.hasHydrated());
  useEffect(() => {
    const un = useStore.persist.onFinishHydration(() => setH(true));
    setH(useStore.persist.hasHydrated());
    return un;
  }, []);
  return h;
}
