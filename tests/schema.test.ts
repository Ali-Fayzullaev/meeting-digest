import { describe, expect, it } from "vitest";
import { DigestError } from "@/lib/errors";
import { DigestSchema, parseDigest } from "@/lib/schema";

const validDigest = {
  summary: "Договорились выпустить первую версию в пятницу.",
  tasks: [
    { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "Аня подготовит макет" },
    { title: "Проверить форму", assignee: "Борис", deadline: null, quote: null },
  ],
};

describe("DigestSchema", () => {
  it("принимает правильный ответ", () => {
    expect(DigestSchema.safeParse(validDigest).success).toBe(true);
  });

  it("принимает пустой список задач", () => {
    expect(DigestSchema.safeParse({ summary: "Обсудили планы.", tasks: [] }).success).toBe(true);
  });

  it("превращает пустую строку в null у исполнителя и срока", () => {
    const result = DigestSchema.parse({
      summary: "Итоги.",
      tasks: [{ title: "Сделать отчёт", assignee: "", deadline: "  " }],
    });
    expect(result.tasks[0]).toEqual({ title: "Сделать отчёт", assignee: null, deadline: null, quote: null });
  });

  it("ставит quote: null, если модель не прислала цитату", () => {
    const result = DigestSchema.parse({
      summary: "Итоги.",
      tasks: [{ title: "Сделать отчёт", assignee: null, deadline: null }],
    });
    expect(result.tasks[0].quote).toBeNull();
  });

  it("отклоняет цитату неверного типа", () => {
    const result = DigestSchema.safeParse({
      summary: "Итоги.",
      tasks: [{ title: "Макет", assignee: null, deadline: null, quote: ["фраза"] }],
    });
    expect(result.success).toBe(false);
  });

  it("отклоняет ответ без summary", () => {
    expect(DigestSchema.safeParse({ tasks: [] }).success).toBe(false);
  });

  it("отклоняет tasks, если это не массив", () => {
    expect(DigestSchema.safeParse({ summary: "Итоги.", tasks: "нет" }).success).toBe(false);
  });

  it("отклоняет задачу без title", () => {
    const result = DigestSchema.safeParse({
      summary: "Итоги.",
      tasks: [{ assignee: "Аня", deadline: null }],
    });
    expect(result.success).toBe(false);
  });

  it("отклоняет исполнителя неверного типа", () => {
    const result = DigestSchema.safeParse({
      summary: "Итоги.",
      tasks: [{ title: "Макет", assignee: 42, deadline: null }],
    });
    expect(result.success).toBe(false);
  });
});

describe("parseDigest", () => {
  it("разбирает правильный JSON", () => {
    expect(parseDigest(JSON.stringify(validDigest))).toEqual(validDigest);
  });

  it.each([
    ["пустой ответ", ""],
    ["null", null],
    ["не JSON", "Вот ваше резюме: ..."],
    ["JSON неверной формы", JSON.stringify({ result: "ok" })],
  ])("бросает DigestError 502: %s", (_name, raw) => {
    expect(() => parseDigest(raw)).toThrow(DigestError);
    try {
      parseDigest(raw);
    } catch (error) {
      expect((error as DigestError).status).toBe(502);
    }
  });
});
