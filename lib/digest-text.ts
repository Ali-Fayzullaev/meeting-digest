import type { Digest } from "./schema";

export const NO_TASKS_TEXT = "На встрече задачи не обсуждались";

// Превращает результат в обычный текст для кнопки «Скопировать результат».
export function digestToText(digest: Digest): string {
  const lines = ["Резюме встречи", digest.summary, "", "Задачи"];

  if (digest.tasks.length === 0) {
    lines.push(NO_TASKS_TEXT);
  }

  digest.tasks.forEach((task, index) => {
    const details = [
      task.assignee && `исполнитель: ${task.assignee}`,
      task.deadline && `срок: ${task.deadline}`,
    ].filter(Boolean);

    const suffix = details.length > 0 ? ` (${details.join(", ")})` : "";
    lines.push(`${index + 1}. ${task.title}${suffix}`);
  });

  return lines.join("\n");
}
