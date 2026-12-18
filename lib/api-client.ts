import { DigestSchema, type Digest } from "./schema";

const CLIENT_TIMEOUT_MS = 65_000;

export async function requestDigest(text: string): Promise<Digest> {
  let response: Response;
  let body: string;
  try {
    response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    body = await response.text();
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error("Сервер не ответил вовремя. Попробуйте ещё раз.");
    }
    throw new Error("Нет связи с сервером. Проверьте подключение к интернету и попробуйте ещё раз.");
  }

  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    // Прокси может вернуть HTML или пустую страницу вместо JSON.
    data = null;
  }

  if (!response.ok) {
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string" && data.error.trim()) {
      throw new Error(data.error);
    }
    if (response.status === 504) throw new Error("Сервер не ответил вовремя. Попробуйте ещё раз.");
    if (response.status === 413) throw new Error("Запрос слишком большой. Сократите текст встречи.");
    if (response.status === 429) throw new Error("Слишком много запросов. Повторите через минуту.");
    throw new Error("Сервис временно недоступен. Попробуйте ещё раз позже.");
  }

  const result = DigestSchema.safeParse(data);
  if (!result.success) throw new Error("Сервер вернул ответ в неожиданном формате. Попробуйте ещё раз.");
  return result.data;
}
