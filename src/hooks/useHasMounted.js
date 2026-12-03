import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Mengembalikan `true` setelah komponen ter-hydrate di klien tanpa memicu extra render.
 */
export function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
