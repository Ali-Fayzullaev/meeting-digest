"use client";

import { useEffect, useState } from "react";
import { requestDigest } from "@/lib/api-client";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import { loadDraft, saveDraft } from "@/lib/draft-storage";
import type { Digest } from "@/lib/schema";
import { DigestResult } from "./DigestResult";
import { EmptyState, ErrorState, ResultSkeleton } from "./ResultStates";
import { TranscriptForm } from "./TranscriptForm";

// Одно состояние вместо нескольких флагов: интерфейс всегда в одном из четырёх видов.
type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; digest: Digest }
  | { kind: "error"; message: string };

export function MeetingDigest() {
  const [text, setText] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const isLoading = status.kind === "loading";

  // Восстанавливаем черновик после загрузки страницы. Читать localStorage можно только
  // в браузере, поэтому делаем это в эффекте, а не в начальном значении useState.
  useEffect(() => {
    const draft = loadDraft();
    // Правило против setState в эффекте здесь не подходит: это однократная синхронизация
    // с внешним хранилищем, и без эффекта серверный HTML не совпал бы с клиентским.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (draft) setText(draft);
  }, []);

  function handleTextChange(value: string) {
    setText(value);
    setInputError(null);
    saveDraft(value);
  }

  async function handleSubmit() {
    if (isLoading) return;

    // Проверяем на клиенте, чтобы не отправлять заведомо неверный запрос.
    if (!text.trim()) {
      setInputError("Вставьте текст встречи");
      return;
    }
    if (text.length > MAX_TRANSCRIPT_LENGTH) {
      setInputError("Текст слишком длинный, сократите его");
      return;
    }

    setStatus({ kind: "loading" });
    try {
      const digest = await requestDigest(text);
      setStatus({ kind: "success", digest });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Что-то пошло не так. Попробуйте ещё раз.";
      setStatus({ kind: "error", message });
    }
  }

  return (
    <div className="space-y-6">
      <TranscriptForm
        text={text}
        inputError={inputError}
        isLoading={isLoading}
        onTextChange={handleTextChange}
        onInsertExample={handleTextChange}
        onSubmit={handleSubmit}
      />

      <div aria-live="polite" aria-busy={isLoading}>
        {status.kind === "idle" && <EmptyState />}
        {status.kind === "loading" && <ResultSkeleton />}
        {status.kind === "error" && <ErrorState message={status.message} onRetry={handleSubmit} />}
        {status.kind === "success" && <DigestResult digest={status.digest} />}
      </div>
    </div>
  );
}
