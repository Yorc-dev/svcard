import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ky from './ky.json';
import ru from './ru.json';

export const defaultNS = 'translation';
export const resources = {
  en: { translation: en },
  ky: { translation: ky },
  ru: { translation: ru }
} as const;

i18next.use(initReactI18next).init({
  debug: true,
  lng: 'ky',
  fallbackLng: 'ky',
  defaultNS,
  resources,
  react: {
    useSuspense: true
  }
}).then(r => r);

export default i18next;
