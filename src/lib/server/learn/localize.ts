import ar from "./translations/ar.json";
import es from "./translations/es.json";
import it from "./translations/it.json";

export type Locale = "en" | "es" | "it" | "ar";

const translations: Record<Exclude<Locale, "en">, Record<string, string>> = {
  es,
  it,
  ar,
};

export function localizeLearn<T>(value: T, locale: Locale): T {
  if (locale === "en") return value;
  if (typeof value === "string") {
    return (translations[locale][value] ?? value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => localizeLearn(item, locale)) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        localizeLearn(item, locale),
      ]),
    ) as T;
  }
  return value;
}
