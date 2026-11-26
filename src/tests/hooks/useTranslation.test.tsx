import useTranslation from '@hooks/useTranslation';
import i18n from '@libs/i18n';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

// In vitest the .yaml translation files resolve to path strings, so the app's
// real bundles are not usable here. Replace a bundle outright instead of
// merging into it.
function setBundle(lng: string, ns: string, resources: Record<string, string>) {
  i18n.removeResourceBundle(lng, ns);
  i18n.addResourceBundle(lng, ns, resources);
}

afterEach(async () => {
  await act(async () => {
    await i18n.changeLanguage('en');
  });
});

describe('useTranslation', () => {
  // `t` is used in hook dependency arrays across the app. A new function on
  // every render would make those memos recompute every time (and loop an
  // effect), so it has to stay the same until the language changes.
  it('returns the same t across re-renders', () => {
    const { result, rerender } = renderHook(() => useTranslation());
    const first = result.current.t;

    rerender();
    rerender();

    expect(result.current.t).toBe(first);
  });

  it('returns a new t, with the new strings, after a language switch', async () => {
    setBundle('en', 'base', { greeting: 'Hello' });
    setBundle('np', 'base', { greeting: 'नमस्ते' });
    const { result } = renderHook(() => useTranslation());
    const before = result.current.t;
    expect(before('greeting')).toBe('Hello');

    await act(async () => {
      await i18n.changeLanguage('np');
    });

    expect(result.current.t).not.toBe(before);
    expect(result.current.t('greeting')).toBe('नमस्ते');
  });

  it('looks keys up across all app namespaces without a prefix', () => {
    setBundle('en', 'config', { only_in_config: 'From config' });
    const { result } = renderHook(() => useTranslation());

    expect(result.current.t('only_in_config')).toBe('From config');
  });

  it('lets a call pass interpolation options', () => {
    setBundle('en', 'base', { welcome: 'Welcome, {{name}}' });
    const { result } = renderHook(() => useTranslation());

    expect(result.current.t('welcome', { name: 'Asha' })).toBe('Welcome, Asha');
  });
});
