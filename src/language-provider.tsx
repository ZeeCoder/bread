import { useState, useMemo, useCallback, type ReactNode } from "react";
import { LanguageContext, type LanguageContextValue } from "@/language-context";
import translations from "@/translations";

const STORAGE_KEY = "language";

const getInitialLanguage = (): string => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored && stored in translations) {
      return stored;
    }
  } catch (error) {
    console.error(`Failed to read stored language: ${error}.`);
  }

  return navigator.language.includes("en") ? "en" : "hu";
};

type Props = {
  children: ReactNode;
};

const LanguageProvider = ({ children }: Props) => {
  const [language, setLanguage] = useState(getInitialLanguage);
  const trans = translations[language];

  const changeLanguage = useCallback((lang: string): void => {
    setLanguage(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      console.error(`Failed to save language selection: ${error}.`);
    }
  }, []);

  const context = useMemo<LanguageContextValue>(
    () => ({ trans, language, changeLanguage }),
    [language, trans, changeLanguage],
  );

  return <LanguageContext value={context}>{children}</LanguageContext>;
};

export default LanguageProvider;
