
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import en from "./en.json";
import ja from "./ja.json";
import es from "./es.json";

// Define available languages
type Language = "en" | "ja" | "es";

// Define the structure of our translations
// We use a recursive type to handle nested objects in JSON
type Translations = Record<string, any>;

const translations: Record<Language, Translations> = {
  en,
  ja,
  es,
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  // 1. Initialize state from localStorage, default to 'en'
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("app-language");
    return (saved === "en" || saved === "ja" || saved === "es") ? (saved as Language) : "en";
  });

  // 2. Persist language changes to localStorage
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app-language", lang);
  };

  // 3. Translation function with nested key support (e.g., "auth.loginTitle")
  const t = (key: string): string => {
    const keys = key.split(".");
    let value: any = translations[language];

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        // Fallback to English if key is missing in current language
        if (language !== "en") {
          let fallbackValue: any = translations["en"];
          for (const fallbackK of keys) {
             if (fallbackValue && typeof fallbackValue === "object" && fallbackK in fallbackValue) {
               fallbackValue = fallbackValue[fallbackK];
             } else {
               return key; // Key not found in English either
             }
          }
          return typeof fallbackValue === "string" ? fallbackValue : key;
        }
        return key; // Key not found
      }
    }

    return typeof value === "string" ? value : key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
