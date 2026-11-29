import { createContext } from "react";

export type LanguageContextValue = {
  language: string;
  changeLanguage: (language: string) => void;
  trans: Record<string, string>;
};

export const LanguageContext = createContext({} as LanguageContextValue);
