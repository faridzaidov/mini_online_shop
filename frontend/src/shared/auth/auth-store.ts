import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AuthSession } from './auth-types';

interface AuthState {
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

const authStorageKey = 'mini-magaza-auth';
type PersistedAuth = Pick<AuthState, 'session'>;

const storage = createJSONStorage<PersistedAuth>(() => {
  const sharedStorage = window.localStorage;
  try {
    const previousSession = window.sessionStorage.getItem(authStorageKey);
    if (previousSession !== null) {
      if (sharedStorage.getItem(authStorageKey) === null) {
        sharedStorage.setItem(authStorageKey, previousSession);
      }
      window.sessionStorage.removeItem(authStorageKey);
    }
  } catch {
    // Shared storage can still be available when legacy storage is blocked.
  }
  return sharedStorage;
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    {
      name: authStorageKey,
      storage,
      partialize: ({ session }) => ({ session }),
      merge: (persisted, current) => ({
        ...current,
        session: (persisted as PersistedAuth | undefined)?.session ?? null,
      }),
    },
  ),
);

if (storage) {
  window.addEventListener('storage', ({ key, storageArea }) => {
    if (
      storageArea === window.localStorage &&
      (key === authStorageKey || key === null)
    ) {
      void useAuthStore.persist.rehydrate();
    }
  });
}
