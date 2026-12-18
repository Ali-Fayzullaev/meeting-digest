import type { Digest } from "./schema";

// Нижний регистр и одиночные пробелы: «Аня  Подготовит» и «аня подготовит» считаются одинаковыми.
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

const QUOTE_CHARS = `"'«»„“”`;

// Модель может обернуть цитату в кавычки. Снимаем их, только если они стоят с обеих сторон:
// у цитаты «страница "О нас"» последняя кавычка — часть текста, её трогать нельзя.
function stripQuotes(text: string): string {
  const trimmed = text.trim();
  const isWrapped = trimmed.length >= 2 && QUOTE_CHARS.includes(trimmed[0]) && QUOTE_CHARS.includes(trimmed.at(-1)!);
  return isWrapped ? trimmed.slice(1, -1) : trimmed;
}

// Возвращает цитату, если она действительно есть в тексте встречи, иначе null.
export function verifyQuote(quote: string | null, transcript: string): string | null {
  if (!quote) return null;

  const cleanQuote = stripQuotes(quote).trim();
  const needle = normalize(cleanQuote);
  if (!needle) return null;

  return normalize(transcript).includes(needle) ? cleanQuote : null;
}

// Проверяет цитаты у всех задач: выдуманные моделью заменяются на null.
export function verifyQuotes(digest: Digest, transcript: string): Digest {
  return {
    ...digest,
    tasks: digest.tasks.map((task) => ({ ...task, quote: verifyQuote(task.quote, transcript) })),
  };
}
