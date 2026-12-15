'use client';

import { useEffect, useRef, useState } from 'react';

function ymd(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Today's date as YYYY-MM-DD (local time) that stays current.
 *
 * Phones keep tabs alive in the background, so a page opened last night can
 * be resumed this morning without re-rendering from scratch. A `today`
 * computed once at mount would still say yesterday — which hid "Mark all
 * done" and blocked marking today's lessons (today looked like the future).
 *
 * Rechecks when the tab becomes visible / focused, and once a minute while
 * it stays open. `onNewDay(prev, next)` fires when the date rolls over.
 */
export function useTodayStr(onNewDay?: (prev: string, next: string) => void): string {
  const [today, setToday] = useState(() => ymd(new Date()));
  const todayRef = useRef(today);
  const onNewDayRef = useRef(onNewDay);

  useEffect(() => {
    onNewDayRef.current = onNewDay;
  });

  useEffect(() => {
    const check = () => {
      const next = ymd(new Date());
      const prev = todayRef.current;
      if (next === prev) return;
      todayRef.current = next;
      setToday(next);
      onNewDayRef.current?.(prev, next);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', check);
    const id = window.setInterval(check, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', check);
      window.clearInterval(id);
    };
  }, []);

  return today;
}
