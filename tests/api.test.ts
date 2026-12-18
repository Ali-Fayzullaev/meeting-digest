import { APIConnectionTimeoutError, AuthenticationError } from "openai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/summarize/route";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";

// Мок DeepSeek: подменяем только класс клиента из пакета openai,
// классы ошибок остаются настоящими. В сеть тесты не ходят.
const createCompletion = vi.fn();

vi.mock("openai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("openai")>();
  class FakeOpenAI {
    chat = { completions: { create: createCompletion } };
  }
  return { ...actual, default: FakeOpenAI };
});

function postText(text: unknown) {
  return POST(
    new Request("http://localhost/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }),
  );
}

function modelReturns(content: string) {
  createCompletion.mockResolvedValue({ choices: [{ message: { content } }] });
}

beforeEach(() => {
  vi.stubEnv("DEEPSEEK_API_KEY", "test-key");
  createCompletion.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/summarize: проверка ввода", () => {
  it.each([
    ["пустой текст", ""],
    ["только пробелы", "   \n\t  "],
  ])("%s → 400 без запроса к модели", async (_name, text) => {
    const response = await postText(text);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Вставьте текст встречи." });
    expect(createCompletion).not.toHaveBeenCalled();
  });

  it("нет поля text → 400", async () => {
    const response = await postText(undefined);
    expect(response.status).toBe(400);
    expect(createCompletion).not.toHaveBeenCalled();
  });

  it("слишком длинный текст → 413", async () => {
    const response = await postText("а".repeat(MAX_TRANSCRIPT_LENGTH + 1));
    expect(response.status).toBe(413);
    expect(createCompletion).not.toHaveBeenCalled();
  });
});

describe("POST /api/summarize: ответ модели", () => {
  it("возвращает резюме и задачи", async () => {
    const digest = {
      summary: "Договорились выпустить первую версию в пятницу.",
      tasks: [{ title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "Аня подготовит макет" }],
    };
    modelReturns(JSON.stringify(digest));

    const response = await postText("Аня подготовит макет.");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(digest);
  });

  it("убирает цитату, которой нет в тексте встречи", async () => {
    modelReturns(
      JSON.stringify({
        summary: "Итоги.",
        tasks: [
          { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "АНЯ  подготовит макет" },
          { title: "Проверить форму", assignee: "Борис", deadline: null, quote: "Борис проверит форму к пятнице" },
        ],
      }),
    );

    const response = await postText("Аня подготовит макет. Борис проверит форму.");
    const { tasks } = await response.json();

    expect(tasks[0].quote).toBe("АНЯ  подготовит макет");
    expect(tasks[1].quote).toBeNull();
  });

  it("включает JSON-режим и передаёт текст встречи", async () => {
    modelReturns(JSON.stringify({ summary: "Итоги.", tasks: [] }));

    await postText("  Текст встречи  ");

    const params = createCompletion.mock.calls[0][0];
    expect(params.model).toBe("deepseek-chat");
    expect(params.response_format).toEqual({ type: "json_object" });
    expect(params.messages[1].content).toContain("Текст встречи");
  });

  it("ответ неверного формата → 502 с понятной ошибкой", async () => {
    modelReturns(JSON.stringify({ text: "что-то другое" }));

    const response = await postText("Текст встречи");

    expect(response.status).toBe(502);
    expect((await response.json()).error).toMatch(/неожиданном формате/);
  });

  it("ответ не JSON → 502", async () => {
    modelReturns("Конечно! Вот резюме встречи...");

    const response = await postText("Текст встречи");

    expect(response.status).toBe(502);
  });
});

describe("POST /api/summarize: ошибки DeepSeek", () => {
  it("неверный ключ → 502 с понятной ошибкой", async () => {
    createCompletion.mockRejectedValue(
      new AuthenticationError(401, { message: "invalid key" }, "invalid key", new Headers()),
    );

    const response = await postText("Текст встречи");

    expect(response.status).toBe(502);
    expect((await response.json()).error).toMatch(/API-ключ/);
  });

  it("таймаут → 504", async () => {
    createCompletion.mockRejectedValue(new APIConnectionTimeoutError());

    const response = await postText("Текст встречи");

    expect(response.status).toBe(504);
    expect((await response.json()).error).toMatch(/не ответила вовремя/);
  });

  it("неожиданная ошибка → 500 с понятной ошибкой", async () => {
    createCompletion.mockRejectedValue(new Error("boom"));

    const response = await postText("Текст встречи");

    expect(response.status).toBe(500);
    expect((await response.json()).error).toBeTruthy();
  });

  it("нет ключа на сервере → 500 без запроса к модели", async () => {
    vi.stubEnv("DEEPSEEK_API_KEY", "");

    const response = await postText("Текст встречи");

    expect(response.status).toBe(500);
    expect(createCompletion).not.toHaveBeenCalled();
  });
});
