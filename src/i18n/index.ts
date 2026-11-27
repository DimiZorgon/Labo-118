import fr from './fr.json';

export type LocaleCode = 'fr';

const locales: Record<LocaleCode, Record<string, unknown>> = {
  fr,
};

let currentLocale: LocaleCode = 'fr';

export function setLocale(locale: LocaleCode): void {
  currentLocale = locale;
}

export function getLocale(): LocaleCode {
  return currentLocale;
}

export function t(key: string, params?: Record<string, string | number>): string {
  const parts = key.split('.');
  let node: unknown = locales[currentLocale];
  for (const part of parts) {
    if (node && typeof node === 'object' && part in node) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  if (typeof node !== 'string') return key;
  if (!params) return node;
  return node.replace(/\{(\w+)\}/g, (_, k: string) =>
    k in params ? String(params[k]) : `{${k}}`
  );
}
