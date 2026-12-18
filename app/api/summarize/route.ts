import { z } from "zod";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import { summarizeTranscript } from "@/lib/deepseek";
import { DigestError } from "@/lib/errors";
import { readJson, retryAfter } from "@/lib/request-limits";

// Запас по времени для Vercel: сам запрос к модели ограничен 30 секундами.
export const maxDuration = 60;

const RequestSchema = z.object({ text: z.string() });

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const wait = retryAfter(request.headers);
  if (wait) {
    return Response.json(
      { error: `Слишком много запросов. Лимит — 10 в минуту. Повторите через ${wait} с.` },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    if (error instanceof DigestError) return errorResponse(error.message, error.status);
    return errorResponse("Не удалось прочитать запрос.", 400);
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("Некорректный запрос: нужно поле text.", 400);
  }

  const text = parsed.data.text.trim();
  if (!text) {
    return errorResponse("Вставьте текст встречи.", 400);
  }
  if (text.length > MAX_TRANSCRIPT_LENGTH) {
    return errorResponse(
      `Текст слишком длинный: максимум ${MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU")} символов.`,
      413,
    );
  }

  try {
    const digest = await summarizeTranscript(text);
    return Response.json(digest);
  } catch (error) {
    if (error instanceof DigestError) {
      return errorResponse(error.message, error.status);
    }
    // В лог пишем только тип ошибки: в тексте могут оказаться служебные данные.
    console.error("Unexpected error in /api/summarize:", error instanceof Error ? error.name : typeof error);
    return errorResponse("Не удалось обработать встречу. Попробуйте ещё раз.", 500);
  }
}
