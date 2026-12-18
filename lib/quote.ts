import type { Digest } from "./schema";

// Нижний регистр и одиночные пробелы: «Аня  Подготовит» и «аня подготовит» считаются одинаковыми.
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

// Модель может обернуть цитату в кавычки. Снимаем их перед сравнением.
function stripQuotes(text: string): string {
  return text.trim().replace(/^["'«»„“”]+|["'«»„“”]+$/g, "");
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
