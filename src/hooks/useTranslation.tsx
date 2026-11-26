import { TRANSLATION_NAMESPACES } from '@libs/i18n';
import { useCallback } from 'react';
import {
  useTranslation as useTranslationBase,
  UseTranslationOptions,
} from 'react-i18next';

export default function useTranslation(
  options?: UseTranslationOptions<string>,
) {
  const { t, ...rest } = useTranslationBase(TRANSLATION_NAMESPACES, options);
  // Stable between renders and changing only with the language (react-i18next
  // keeps `t` stable until then), so it is safe in hook dependency arrays: a
  // useMemo over `t` refreshes its labels on a language switch, and does not
  // recompute on every render.
  const newT = useCallback(
    (key: string, options?: Record<string, unknown>) =>
      t(key, { ns: TRANSLATION_NAMESPACES, ...options }),
    [t],
  );
  return { t: newT, ...rest };
}
