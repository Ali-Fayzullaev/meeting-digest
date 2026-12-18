import type { Digest } from "./schema";

// Чуть больше, чем maxDuration на сервере, чтобы сервер успел вернуть свою ошибку.
const CLIENT_TIMEOUT_MS = 65_000;

// Запрос с клиента к нашему серверу. При ошибке бросает Error с понятным текстом.
export async function requestDigest(text: string): Promise<Digest> {
  let response: Response;
  try {
    response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error("Сервер не ответил вовремя. Попробуйте ещё раз.");
    }
    throw new Error("Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.");
  }

  // Тело может быть не JSON, например страница ошибки хостинга.
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(readErrorMessage(data) ?? `Ошибка сервера (код ${response.status}). Попробуйте ещё раз.`);
  }
  if (!data) {
    throw new Error("Сервер вернул пустой ответ. Попробуйте ещё раз.");
  }
  // Сервер уже проверил ответ модели через zod.
  return data as Digest;
}

function readErrorMessage(data: unknown): string | null {
  if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
    return data.error;
  }
  return null;
}
