import i18n, { TRANSLATION_NAMESPACES } from '@libs/i18n';

export function t(...args: Parameters<typeof i18n.t>) {
  const options = args[1] as { ns?: string };
  return i18n.t(args[0], { ...options, ns: TRANSLATION_NAMESPACES });
}
