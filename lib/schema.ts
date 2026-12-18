import { z } from "zod";
import { DigestError } from "./errors";

// Модель иногда пишет "" вместо null. Считаем пустую строку отсутствием значения.
const optionalText = z
  .string()
  .nullish()
  .transform((value) => value?.trim() || null);

export const TaskSchema = z.object({
  title: z.string().trim().min(1),
  assignee: optionalText,
  deadline: optionalText,
  // Фраза из текста встречи, на которой основана задача. Сервер проверяет её отдельно.
  quote: optionalText,
});

export const DigestSchema = z.object({
  summary: z.string().trim().min(1),
  tasks: z.array(TaskSchema),
});

export type Task = z.infer<typeof TaskSchema>;
export type Digest = z.infer<typeof DigestSchema>;

export const FORMAT_ERROR_MESSAGE =
  "Модель вернула ответ в неожиданном формате. Попробуйте ещё раз.";

// Разбирает текст ответа модели: JSON.parse + проверка zod-схемой.
export function parseDigest(raw: string | null | undefined): Digest {
  if (!raw) {
    throw new DigestError(FORMAT_ERROR_MESSAGE, 502);
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new DigestError(FORMAT_ERROR_MESSAGE, 502);
  }

  const result = DigestSchema.safeParse(json);
  if (!result.success) {
    throw new DigestError(FORMAT_ERROR_MESSAGE, 502);
  }
  return result.data;
}
