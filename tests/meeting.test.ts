import { afterEach, describe, expect, it, vi } from "vitest";
import { digestDocument } from "@/lib/digest-pdf";
import { digestToMarkdown } from "@/lib/digest-markdown";
import { digestToText, NO_TASKS_TEXT } from "@/lib/digest-text";
import { HISTORY_LIMIT, loadHistory, saveHistory, type Meeting } from "@/lib/history";

const meeting: Meeting = {
  id: "meeting",
  createdAt: "2026-12-18T10:00:00.000Z",
  source: "Скрытая часть встречи. Аня проверит макет.",
  digest: {
    summary: "Версия готова.",
    tasks: [
      { title: "Проверить макет", quote: "Аня проверит макет.", assignee: "Аня", deadline: "до среды" },
      { title: "Написать текст", quote: null, assignee: null, deadline: null },
    ],
  },
  completed: [true, false],
};

describe("История", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("сохраняет отметки, пропускает повреждённые записи и удаляет пустую историю", () => {
    let value: string | null = null;
    vi.stubGlobal("localStorage", {
      getItem: () => value,
      setItem: (_: string, data: string) => { value = data; },
      removeItem: () => { value = null; },
    });
    expect(saveHistory([meeting])).toBe(true);
    expect(loadHistory()).toEqual([meeting]);
    value = JSON.stringify([{ ...meeting, completed: [] }, null, meeting]);
    expect(loadHistory()).toEqual([meeting]);
    value = JSON.stringify(Array(HISTORY_LIMIT + 1).fill(meeting));
    expect(loadHistory()).toHaveLength(HISTORY_LIMIT);
    expect(saveHistory([])).toBe(true);
    expect(value).toBeNull();
  });

  it("сообщает о недоступном хранилище", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(loadHistory()).toEqual([]);
    expect(saveHistory([meeting])).toBe(false);
  });
});

describe("Экспорт", () => {
  it("отражает прогресс и включает только нужные фрагменты встречи", () => {
    const markdown = digestToMarkdown(meeting);
    expect(markdown).toContain("- [x] Проверить макет");
    expect(markdown).toContain("- [ ] Написать текст");
    expect(markdown).toContain("> «Аня проверит макет.»");
    const pdf = JSON.stringify(digestDocument(meeting).content);
    expect(pdf).toContain("Выполнено");
    expect(pdf).toContain("Открыто");
    for (const text of [markdown, pdf]) {
      expect(text).toContain("до среды");
      expect(text).not.toContain("Скрытая часть");
      expect(text).not.toContain("null");
    }
    expect(digestToText(meeting.digest, meeting).match(/выполнено/g)).toHaveLength(1);
  });

  it("поддерживает встречи без задач", () => {
    const empty = { ...meeting, digest: { summary: "Отчёт", tasks: [] }, completed: [] };
    expect(digestToMarkdown(empty)).toContain(NO_TASKS_TEXT);
    expect(digestDocument(empty).content).toContain(NO_TASKS_TEXT);
  });
});
