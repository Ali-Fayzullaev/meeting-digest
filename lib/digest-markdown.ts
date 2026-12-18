import { NO_TASKS_TEXT } from "./digest-text";
import { meetingDate, type Meeting } from "./history";

// Экранируем разметку в тексте встречи, сохраняя синтаксис списка задач.
function escapeMarkdown(value: string) {
  return value
    .replace(/\s*\n\s*/g, " ")
    .replace(/([\\`*_[\]<>#|~])/g, "\\$1")
    .replace(/^(\s*)([-+=]|\d+[.)])(?=\s)/, "$1\\$2");
}

export function digestToMarkdown(meeting: Meeting): string {
  const { digest, completed } = meeting;
  const lines = [
    "# Резюме встречи", "", meetingDate(meeting), "",
    ...digest.summary.split(/\r?\n/).map(escapeMarkdown), "", "## Задачи", "",
  ];
  if (!digest.tasks.length) lines.push(NO_TASKS_TEXT);

  digest.tasks.forEach((task, index) => {
    lines.push(`- [${completed[index] ? "x" : " "}] ${escapeMarkdown(task.title)}`);
    if (task.assignee) lines.push(`  - Исполнитель — ${escapeMarkdown(task.assignee)}`);
    if (task.deadline) lines.push(`  - Срок — ${escapeMarkdown(task.deadline)}`);
    if (task.quote) lines.push("", `  > «${escapeMarkdown(task.quote)}»`);
    lines.push("");
  });

  return lines.join("\n");
}
