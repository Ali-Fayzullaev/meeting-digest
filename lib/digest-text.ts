import type { Digest } from "./schema";

export const NO_TASKS_TEXT = "На встрече задачи не обсуждались";

type Options = {
  // true — под каждой задачей добавляется цитата из встречи (кнопка «Скопировать результат»).
  // false — только резюме и список задач (кнопка «Скопировать как список»).
  includeQuotes?: boolean;
  completed?: boolean[];
};

// Превращает результат в обычный текст для копирования.
export function digestToText(digest: Digest, { includeQuotes = false, completed }: Options = {}): string {
  const lines = ["Резюме встречи", digest.summary, "", "Задачи"];

  if (digest.tasks.length === 0) {
    lines.push(NO_TASKS_TEXT);
  }

  digest.tasks.forEach((task, index) => {
    const details = [
      completed?.[index] && "выполнено",
      task.assignee && `исполнитель: ${task.assignee}`,
      task.deadline && `срок: ${task.deadline}`,
    ].filter(Boolean);

    const suffix = details.length > 0 ? ` (${details.join(", ")})` : "";
    lines.push(`${index + 1}. ${task.title}${suffix}`);

    if (includeQuotes && task.quote) {
      lines.push(`   «${task.quote}»`);
    }
  });

  return lines.join("\n");
}
