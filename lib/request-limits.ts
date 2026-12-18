import { isIP } from "node:net";
import { DigestError } from "./errors";

// Даже 20 000 символов, каждый из которых записан как \uXXXX, помещаются в этот лимит.
export const MAX_BODY_BYTES = 128 * 1024;
const WINDOW_MS = 60_000;
const LIMIT = 10;
const MAX_CLIENTS = 10_000;
const requests = new Map<string, number[]>();
let nextCleanup = 0;

function clientIp(headers: Headers): string {
  // На Vercel эти заголовки выставляет платформа. На другом хостинге их должен заменять доверенный прокси.
  const value = headers.get("x-vercel-forwarded-for") ?? headers.get("x-forwarded-for") ?? headers.get("x-real-ip");
  const ip = value?.split(",", 1)[0].trim() ?? "";
  return isIP(ip) ? ip : "unknown";
}

// Скользящее окно. Возвращаем время ожидания в секундах или 0, если запрос разрешён.
export function retryAfter(headers: Headers): number {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  if (now >= nextCleanup) {
    for (const [ip, times] of requests) {
      if (times[times.length - 1] <= cutoff) requests.delete(ip);
    }
    nextCleanup = now + 10_000;
  }

  const ip = clientIp(headers);
  if (!requests.has(ip) && requests.size >= MAX_CLIENTS) return 60;
  const recent = (requests.get(ip) ?? []).filter((time) => time > cutoff);
  if (recent.length >= LIMIT) return Math.ceil((recent[0] - cutoff) / 1000);

  recent.push(now);
  requests.set(ip, recent);
  return 0;
}

export async function readJson(request: Request): Promise<unknown> {
  const tooLarge = new DigestError("Слишком большой запрос. Сократите текст встречи и повторите.", 413);
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) throw tooLarge;

  const reader = request.body?.getReader();
  if (!reader) throw new DigestError("В запросе нет текста встречи.", 400);

  // Проверяем и фактические байты. Content-Length может отсутствовать или быть занижен.
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let json = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw tooLarge;
      }
      json += decoder.decode(value, { stream: true });
    }
    return JSON.parse(json + decoder.decode());
  } catch (error) {
    if (error instanceof DigestError) throw error;
    throw new DigestError("Некорректный запрос. Ожидается JSON.", 400);
  } finally {
    reader.releaseLock();
  }
}
