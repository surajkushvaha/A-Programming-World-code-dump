import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEN from './locales/en/translation.json';
i18next.init({
  lng: 'en', // if you're using a language detector, do not define the lng option
  debug: true,
  resources: {
    en: {
      translation: translationEN
    },
  }
});
export function getLanguage() {
  return i18next.language;
}

export function setLanguage(language: string) {
  i18next.changeLanguage(language);
}


export function t(key: string, options?: any) {
  return i18next.t(key, options) as string;
}