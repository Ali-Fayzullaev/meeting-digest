import { describe, expect, it } from "vitest";
import { verifyQuote, verifyQuotes } from "@/lib/quote";

const transcript = "Договорились выпустить первую версию в пятницу. Аня подготовит   макет,\nБорис проверит форму.";

describe("verifyQuote", () => {
  it("оставляет цитату, которая есть в тексте", () => {
    expect(verifyQuote("Борис проверит форму", transcript)).toBe("Борис проверит форму");
  });

  it("не учитывает регистр и лишние пробелы", () => {
    expect(verifyQuote("АНЯ подготовит макет", transcript)).toBe("АНЯ подготовит макет");
    expect(verifyQuote("макет, Борис проверит", transcript)).toBe("макет, Борис проверит");
  });

  it("снимает кавычки вокруг цитаты", () => {
    expect(verifyQuote("«Аня подготовит макет»", transcript)).toBe("Аня подготовит макет");
  });

  it("не трогает кавычки внутри цитаты", () => {
    const text = 'Ещё надо обновить тексты на странице "О нас".';
    expect(verifyQuote('надо обновить тексты на странице "О нас"', text)).toBe('надо обновить тексты на странице "О нас"');
  });

  it("возвращает null для выдуманной цитаты", () => {
    expect(verifyQuote("Аня подготовит макет к пятнице", transcript)).toBeNull();
  });

  it("возвращает null для пустой цитаты", () => {
    expect(verifyQuote(null, transcript)).toBeNull();
    expect(verifyQuote("  «»  ", transcript)).toBeNull();
  });
});

describe("verifyQuotes", () => {
  it("проверяет каждую задачу и не трогает остальные поля", () => {
    const digest = {
      summary: "Итоги.",
      tasks: [
        { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "аня подготовит макет" },
        { title: "Проверить форму", assignee: "Борис", deadline: null, quote: "Борис проверит форму до пятницы" },
      ],
    };

    expect(verifyQuotes(digest, transcript)).toEqual({
      summary: "Итоги.",
      tasks: [
        { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "аня подготовит макет" },
        { title: "Проверить форму", assignee: "Борис", deadline: null, quote: null },
      ],
    });
  });
});
