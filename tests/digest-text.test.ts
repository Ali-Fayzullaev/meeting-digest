import { describe, expect, it } from "vitest";
import { digestToText } from "@/lib/digest-text";

describe("digestToText", () => {
  it("показывает исполнителя и срок только если они есть", () => {
    const text = digestToText({
      summary: "Договорились выпустить первую версию в пятницу.",
      tasks: [
        { title: "Подготовить макет", assignee: "Аня", deadline: null },
        { title: "Разослать приглашения", assignee: "Лена", deadline: "до понедельника" },
        { title: "Обновить документацию", assignee: null, deadline: null },
      ],
    });

    expect(text).toBe(
      [
        "Резюме встречи",
        "Договорились выпустить первую версию в пятницу.",
        "",
        "Задачи",
        "1. Подготовить макет (исполнитель: Аня)",
        "2. Разослать приглашения (исполнитель: Лена, срок: до понедельника)",
        "3. Обновить документацию",
      ].join("\n"),
    );
  });

  it("пишет, что задач не было", () => {
    const text = digestToText({ summary: "Обсудили итоги квартала.", tasks: [] });
    expect(text).toContain("На встрече задачи не обсуждались");
  });
});
