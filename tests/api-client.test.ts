import { afterEach, describe, expect, it, vi } from "vitest";
import { requestDigest } from "@/lib/api-client";

describe("Сообщения об ошибках в браузере", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [new TypeError("Failed to fetch"), /интернет/],
    [new DOMException("Timeout", "TimeoutError"), /вовремя/],
  ])("обрабатывает сбой сети %s", async (error, message) => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(error));
    await expect(requestDigest("Текст")).rejects.toThrow(message);
  });

  it.each([
    [200, '{"tasks":[]}', /формате/],
    [200, "<html></html>", /формате/],
    [502, '{"error":"DeepSeek отклонил API-ключ."}', /отклонил API-ключ/],
    [504, "Timeout", /вовремя/],
    [429, "Too many requests", /много запросов/],
  ])("проверяет HTTP %s и тело %s", async (status, body, message) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body, { status })));
    await expect(requestDigest("Текст")).rejects.toThrow(message);
  });
});
