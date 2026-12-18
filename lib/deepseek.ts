import OpenAI, {
  APIConnectionError,
  APIConnectionTimeoutError,
  APIError,
  AuthenticationError,
  RateLimitError,
} from "openai";
import { DigestError } from "./errors";
import { buildUserMessage, SYSTEM_PROMPT } from "./prompt";
import { verifyQuotes } from "./quote";
import { parseDigest, type Digest } from "./schema";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com";
const DEEPSEEK_MODEL = "deepseek-chat";
const REQUEST_TIMEOUT_MS = 30_000;

// Отправляет расшифровку в DeepSeek и возвращает проверенный zod результат.
// Любая проблема превращается в DigestError с понятным текстом.
export async function summarizeTranscript(transcript: string): Promise<Digest> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new DigestError("На сервере не задан ключ DeepSeek. Сообщите об этом владельцу сайта.", 500);
  }

  const client = new OpenAI({
    apiKey,
    baseURL: DEEPSEEK_BASE_URL,
    timeout: REQUEST_TIMEOUT_MS,
    // Без автоповторов: иначе ожидание растягивается до 60+ секунд.
    // Повторить запрос пользователь может сам кнопкой «Повторить».
    maxRetries: 0,
  });

  let content: string | null | undefined;
  try {
    const completion = await client.chat.completions.create({
      model: DEEPSEEK_MODEL,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserMessage(transcript) },
      ],
    });
    content = completion.choices[0]?.message.content;
  } catch (error) {
    throw toDigestError(error);
  }

  return verifyQuotes(parseDigest(content), transcript);
}

// Переводит ошибки SDK в сообщения для пользователя.
// Порядок важен: таймаут — частный случай ошибки соединения.
function toDigestError(error: unknown): DigestError {
  if (error instanceof APIConnectionTimeoutError) {
    return new DigestError("Модель не ответила вовремя. Попробуйте ещё раз.", 504);
  }
  if (error instanceof APIConnectionError) {
    return new DigestError("Не удалось связаться с DeepSeek. Попробуйте позже.", 502);
  }
  if (error instanceof AuthenticationError) {
    return new DigestError("DeepSeek отклонил API-ключ. Сообщите об этом владельцу сайта.", 502);
  }
  if (error instanceof RateLimitError) {
    return new DigestError("Слишком много запросов к DeepSeek. Подождите немного и повторите.", 429);
  }
  if (error instanceof APIError) {
    return new DigestError("DeepSeek не смог обработать встречу. Попробуйте ещё раз позже.", 502);
  }
  return new DigestError("Не удалось обработать встречу. Попробуйте ещё раз.", 500);
}
