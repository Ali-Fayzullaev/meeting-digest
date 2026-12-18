import { describe, expect, it } from "vitest";
import { digestToText } from "@/lib/digest-text";

const digest = {
  summary: "Договорились выпустить первую версию в пятницу.",
  tasks: [
    { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "Аня подготовит макет" },
    { title: "Разослать приглашения", assignee: "Лена", deadline: "до понедельника", quote: null },
    { title: "Обновить документацию", assignee: null, deadline: null, quote: null },
  ],
};

describe("digestToText", () => {
  it("как список: исполнитель и срок только если они есть, без цитат", () => {
    expect(digestToText(digest)).toBe(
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

  it("с цитатами: добавляет цитату под задачей, если она есть", () => {
    const lines = digestToText(digest, { includeQuotes: true }).split("\n");
    expect(lines).toContain("   «Аня подготовит макет»");
    expect(lines.filter((line) => line.includes("«"))).toHaveLength(1);
  });

  it("пишет, что задач не было", () => {
    const text = digestToText({ summary: "Обсудили итоги квартала.", tasks: [] });
    expect(text).toContain("На встрече задачи не обсуждались");
  });
});
