import { describe, expect, it } from "vitest";
import { SYSTEM_PROMPT } from "@/lib/prompt";
import { verifyQuote } from "@/lib/quote";
import { DigestSchema, type Digest } from "@/lib/schema";

// Достаём из промпта пары «текст встречи → ответ», чтобы примеры не разошлись со схемой.
const examples = [...SYSTEM_PROMPT.matchAll(/Встреча: «(.+)»\nОтвет:\n(\{.+\})/g)].map(([, meeting, answer]) => ({
  meeting,
  answer: DigestSchema.parse(JSON.parse(answer)),
}));

function exampleAbout(word: string): Digest {
  const example = examples.find(({ meeting }) => meeting.includes(word));
  if (!example) throw new Error(`В промпте нет примера со словом «${word}»`);
  return example.answer;
}

describe("SYSTEM_PROMPT", () => {
  it("содержит слово json и формат ответа (нужно для JSON-режима DeepSeek)", () => {
    expect(SYSTEM_PROMPT).toContain("json");
    expect(SYSTEM_PROMPT).toContain('"tasks"');
  });

  it("содержит четыре примера, и каждый ответ проходит zod-схему", () => {
    expect(examples).toHaveLength(4);
  });

  it("дата демо и дедлайн клиента остаются в резюме без срока у задачи", () => {
    const { summary, tasks } = exampleAbout("Демо");
    expect(summary).toContain("12 мая");
    expect(summary).toContain("20 мая");
    expect(tasks).toMatchObject([{ assignee: "Ира", deadline: null }]);
  });

  it("цитаты в примерах дословно есть в тексте встречи", () => {
    for (const { meeting, answer } of examples) {
      for (const task of answer.tasks) {
        expect(verifyQuote(task.quote, meeting), task.title).toBe(task.quote);
      }
    }
  });

  it("пример: общая дата не становится сроком задачи", () => {
    const { tasks } = exampleAbout("Конференция");
    expect(tasks.find((task) => task.assignee === "Олег")?.deadline).toBeNull();
  });

  it("пример: задача без исполнителя остаётся задачей", () => {
    const { tasks } = exampleAbout("О нас");
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({ assignee: null, deadline: null });
  });

  it("пример: срок относится только к той задаче, о которой сказали", () => {
    const { tasks } = exampleAbout("корзина");
    expect(tasks).toHaveLength(2);
    expect(tasks[0]).toMatchObject({ title: "Доделать меню", assignee: "Дина", deadline: "до среды" });
    expect(tasks[1]).toMatchObject({ title: "Доделать корзину", deadline: null });
  });
});
