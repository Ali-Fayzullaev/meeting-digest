import { APIConnectionTimeoutError, AuthenticationError } from "openai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/summarize/route";
import { MAX_BODY_BYTES } from "@/lib/request-limits";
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

function postText(text: unknown, ip = "192.0.2.1") {
  return POST(
    new Request("http://localhost/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ text }),
    }),
  );
}

function modelReturns(content: string) {
  createCompletion.mockResolvedValue({ choices: [{ message: { content } }] });
}

// Каждый сценарий начинается после истечения предыдущего окна лимита.
let time = Date.now();
beforeEach(() => {
  time += 120_000;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(time);
  vi.stubEnv("DEEPSEEK_API_KEY", "test-key");
  createCompletion.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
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

describe("Защита API", () => {
  it("отклоняет слишком большой Content-Length до чтения тела", async () => {
    const request = new Request("http://localhost/api/summarize", {
      method: "POST", headers: { "Content-Length": String(MAX_BODY_BYTES + 1) }, body: "{}",
    });
    expect((await POST(request)).status).toBe(413);
    expect(request.bodyUsed).toBe(false);
    expect(createCompletion).not.toHaveBeenCalled();
  });

  it.each([null, "10"])("считает фактические байты при Content-Length %s", async (length) => {
    const headers = new Headers();
    if (length) headers.set("content-length", length);
    const request = new Request("http://localhost/api/summarize", {
      method: "POST",
      headers,
      body: new Blob(['{"text":"да","extra":"', "я".repeat(MAX_BODY_BYTES / 2), '"}']).stream(),
      duplex: "half",
    } as RequestInit);
    expect((await POST(request)).status).toBe(413);
    expect(createCompletion).not.toHaveBeenCalled();
  });

  it("позволяет 10 запросов за любые 60 секунд отдельно для каждого IP", async () => {
    modelReturns(JSON.stringify({ summary: "Итоги", tasks: [] }));
    await postText("Первый");
    vi.setSystemTime(time + 30_000);
    for (let i = 0; i < 9; i++) expect((await postText("Да")).status).toBe(200);

    const blocked = await postText("Одиннадцатый");
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("30");
    expect((await blocked.json()).error).toContain("10 в минуту");
    expect(createCompletion).toHaveBeenCalledTimes(10);
    expect((await postText("Другой адрес", "2001:db8::1")).status).toBe(200);

    vi.setSystemTime(time + 60_000);
    expect((await postText("Один слот освободился")).status).toBe(200);
    expect((await postText("Вновь превышен лимит")).status).toBe(429);
  });

  it("лимит действует и без заголовков, включая некорректные запросы", async () => {
    const send = () => POST(new Request("http://localhost/api/summarize", { method: "POST", body: "{" }));
    for (let i = 0; i < 10; i++) expect((await send()).status).toBe(400);
    expect((await send()).status).toBe(429);
    expect(createCompletion).not.toHaveBeenCalled();
  });
});
