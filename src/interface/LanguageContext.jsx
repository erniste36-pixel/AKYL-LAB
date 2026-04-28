import { createContext, useContext, useMemo, useState } from 'react';

const LanguageContext = createContext(null);

const messages = {
  ru: {
    navHome: 'Главная',
    navSimulations: 'Симуляции',
    navSections: 'Разделы',
    navPhysics: 'Физика',
    navChemistry: 'Химия',
    navBiology: 'Биология',
    navTheme: 'Тема фона',
    navSignIn: 'Войти в систему',
    navStudent: 'Студент',
    navGuest: 'Гость',
    heroEyebrow: 'Интерактивная платформа',
    heroTitleA: 'Наука, которую',
    heroTitleB: 'можно потрогать',
    heroSubtitle: 'Akyllab — это 40+ живых STEM-симуляций прямо в браузере.',
    heroEnter: 'Войти в лабораторию',
    heroCreateAccount: 'Создать аккаунт',
    simsTitle: 'Лаборатории',
    simsMeta: 'симуляций · Выберите модуль и откройте его',
  },
  kg: {
    navHome: 'Башкы бет',
    navSimulations: 'Симуляциялар',
    navSections: 'Бөлүмдөр',
    navPhysics: 'Физика',
    navChemistry: 'Химия',
    navBiology: 'Биология',
    navTheme: 'Фон темасы',
    navSignIn: 'Системага кирүү',
    navStudent: 'Студент',
    navGuest: 'Конок',
    heroEyebrow: 'Интерактивдүү платформа',
    heroTitleA: 'Кармап көрө ала турган',
    heroTitleB: 'илим',
    heroSubtitle: 'Akyllab — браузердеги 40+ жандуу STEM-симуляция.',
    heroEnter: 'Лабораторияга кирүү',
    heroCreateAccount: 'Аккаунт түзүү',
    simsTitle: 'Лабораториялар',
    simsMeta: 'симуляция · Модулду тандап ачып көрүңүз',
  },
  en: {
    navHome: 'Home',
    navSimulations: 'Simulations',
    navSections: 'Sections',
    navPhysics: 'Physics',
    navChemistry: 'Chemistry',
    navBiology: 'Biology',
    navTheme: 'Background theme',
    navSignIn: 'Sign in',
    navStudent: 'Student',
    navGuest: 'Guest',
    heroEyebrow: 'Interactive platform',
    heroTitleA: 'Science you can',
    heroTitleB: 'touch',
    heroSubtitle: 'Akyllab brings 40+ live STEM simulations directly to your browser.',
    heroEnter: 'Open laboratory',
    heroCreateAccount: 'Create account',
    simsTitle: 'Laboratories',
    simsMeta: 'simulations · Choose a module and launch it',
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('akyllab-lang') || 'ru');
  const value = useMemo(
    () => ({
      language,
      setLanguage: (lang) => {
        setLanguage(lang);
        localStorage.setItem('akyllab-lang', lang);
      },
      t: (key) => messages[language]?.[key] || messages.ru[key] || key,
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
