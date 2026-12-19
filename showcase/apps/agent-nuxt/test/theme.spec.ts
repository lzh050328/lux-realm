import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useThemeStore } from '~/stores/theme';
import { THEME_STORAGE_KEY } from '#shared/chat';

beforeEach(() => {
  setActivePinia(createPinia());
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('theme store', () => {
  it('defaults to light and applies the light attribute on hydrate', () => {
    const store = useThemeStore();
    expect(store.theme).toBe('light');
    expect(store.isLight).toBe(true);
    store.hydrate();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('toggles between light and dark, updating the document and storage', () => {
    const store = useThemeStore();
    store.hydrate();

    store.toggle();
    expect(store.theme).toBe('dark');
    expect(store.isLight).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    store.toggle();
    expect(store.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('restores a persisted preference and ignores invalid stored values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    setActivePinia(createPinia());
    const restored = useThemeStore();
    restored.hydrate();
    expect(restored.theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
    setActivePinia(createPinia());
    const fallback = useThemeStore();
    fallback.hydrate();
    expect(fallback.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
