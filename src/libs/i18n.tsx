import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import baseEn from '@lang/en/base.yaml';
import configEn from '@lang/en/config.yaml';
import dashboardEn from '@lang/en/dashboard.yaml';
import ircEn from '@lang/en/irc.yaml';
import protocolEn from '@lang/en/protocol.yaml';
import usersEn from '@lang/en/users.yaml';

// the translations
// (tip move them in a JSON file and import them,
// or even better, manage them separated from your code: https://react.i18next.com/guides/multiple-translation-files)
const resources = {
  en: {
    base: baseEn as Record<string, string>,
    config: configEn as Record<string, string>,
    users: usersEn as Record<string, string>,
    dashboard: dashboardEn as Record<string, string>,
    ircEn: ircEn as Record<string, string>,
    protocolEn: protocolEn as Record<string, string>,
    // translation: en as Record<string, string>,
  },
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: localStorage.getItem('irerp_language') || 'en', // language to use, more information here: https://www.i18next.com/overview/configuration-options#languages-namespaces-resources
    // you can use the i18n.changeLanguage function to change the language manually: https://www.i18next.com/overview/api#changelanguage
    // if you're using a language detector, do not define the lng option
    fallbackLng: 'en',

    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export const TRANSLATION_NAMESPACES = [
  'base',
  'config',
  'users',
  'dashboard',
  'ircEn',
  'protocolEn',
];

export default i18n;
