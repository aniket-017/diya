import { useMemo } from 'react';
import {
  canUseRefill,
  dayKey,
  diyaState,
  flameLevel,
  nextMilestone,
  pairStreak,
  soloStreak,
  todayStatus,
} from '@diya/core';

import { useStore } from './store';

/** Everything the screens need about today, computed from the store. */
export function useToday() {
  const entries = useStore((s) => s.entries);
  const pair = useStore((s) => s.pair);
  const today = dayKey();

  return useMemo(() => {
    const mine = new Set(entries.map((e) => e.day));
    const theirs = new Set(pair?.friend.litDays ?? []);
    const refills = new Set(pair?.refills ?? []);
    const streak = pair ? pairStreak(mine, theirs, refills, today) : soloStreak(mine, today);
    const todays = entries.filter((e) => e.day === today);
    return {
      today,
      mine,
      theirs,
      todays,
      hasFriend: !!pair,
      friendName: pair?.friend.name ?? '',
      myState: diyaState(mine, today),
      friendState: diyaState(theirs, today),
      status: todayStatus(mine, theirs, today),
      streak,
      solo: soloStreak(mine, today),
      level: flameLevel(streak),
      next: nextMilestone(streak),
      refill: canUseRefill(mine, theirs, refills, today),
      totalDays: mine.size,
    };
  }, [entries, pair, today]);
}
