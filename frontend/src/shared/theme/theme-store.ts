import { create } from 'zustand';

type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
}

const storageKey = 'mini-magaza-theme';

function readTheme(): Theme {
  try {
    return window.localStorage.getItem(storageKey) === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: readTheme(),
  toggleTheme: () => {
    const theme = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      set({ theme });
    }
    set({ theme });
  },
}));

window.addEventListener('storage', ({ key, storageArea }) => {
  if (
    storageArea !== window.localStorage ||
    (key !== storageKey && key !== null)
  )
    return;
  const theme = readTheme();
  applyTheme(theme);
  useThemeStore.setState({ theme });
});
