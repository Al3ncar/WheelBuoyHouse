import { defaultParticipants } from "../data/data";

const KEY = "wbh:participants:v2";
const LEGACY_KEY = "wbh:participants"; // versão anterior guardava objetos { label, color, text }

const readJson = (key: string): unknown => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined; // storage indisponível ou JSON inválido
  }
};

const toNames = (value: unknown): string[] | null => {
  if (!Array.isArray(value)) return null;
  const names = value
    .map((item) =>
      typeof item === "string"
        ? item
        : typeof item === "object" && item !== null && typeof (item as { label?: unknown }).label === "string"
          ? (item as { label: string }).label
          : null,
    )
    .filter((n): n is string => n !== null && n.trim() !== "");
  return names.length === value.length ? names : null;
};

/** Primeiro acesso ou dado corrompido → lista padrão. Uma lista vazia salva é respeitada. */
export const loadParticipants = (): string[] =>
  toNames(readJson(KEY)) ?? toNames(readJson(LEGACY_KEY)) ?? [...defaultParticipants];

export const saveParticipants = (names: string[]): void => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(names));
  } catch {
    // Storage cheio/indisponível (ex.: modo privado): segue em memória.
  }
};
