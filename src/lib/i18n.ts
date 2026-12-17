export const locales = ["en", "fr", "gu", "hi"] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const localeNames: Record<Locale, string> = { en: "English", fr: "Français", gu: "ગુજરાતી", hi: "हिन्दी" };
export const localeShort: Record<Locale, string> = { en: "EN", fr: "FR", gu: "ગુ", hi: "हि" };
export const ogLocale: Record<Locale, string> = { en: "en_GB", fr: "fr_FR", gu: "gu_IN", hi: "hi_IN" };
