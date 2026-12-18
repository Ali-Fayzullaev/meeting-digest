"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { requestDigest } from "@/lib/api-client";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import { loadDraft, saveDraft } from "@/lib/draft-storage";
import { HISTORY_KEY, HISTORY_LIMIT, loadHistory, saveHistory, type Meeting } from "@/lib/history";
import { DigestResult } from "./DigestResult";
import { Header } from "./Header";
import { HistoryDrawer } from "./HistoryDrawer";
import { ChevronIcon, FileIcon, PlusIcon } from "./icons";
import { EmptyState, ErrorState, ResultSkeleton } from "./ResultStates";
import { TranscriptForm } from "./TranscriptForm";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; id: string; archived: boolean }
  | { kind: "error"; message: string };

export function MeetingDigest({ waves, children }: { waves: ReactNode; children: ReactNode }) {
  const [text, setText] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [history, setHistory] = useState<Meeting[]>([]);
  const [storageError, setStorageError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const isLoading = status.kind === "loading";
  const current = status.kind === "success" ? history.find((item) => item.id === status.id) : undefined;
  const archived = status.kind === "success" && status.archived;

  const editorText = archived && current ? current.source : text;

  useEffect(() => {
    // Восстанавливаем локальные данные только после гидратации.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(loadDraft());
    setHistory(loadHistory());

    function syncHistory(event: StorageEvent) {
      if (event.key !== HISTORY_KEY && event.key !== null) return;
      const entries = loadHistory();
      setHistory(entries);
      setStatus((prev) => prev.kind === "success" && !entries.some((item) => item.id === prev.id)
        ? { kind: "idle" }
        : prev);
    }
    window.addEventListener("storage", syncHistory);
    return () => window.removeEventListener("storage", syncHistory);
  }, []);

  useEffect(() => {
    if (status.kind === "idle") return;
    const target = status.kind === "success" ? area.current : area.current?.querySelector("[data-feedback]");
    target?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: status.kind === "success" ? "start" : "nearest",
    });
  }, [status]);

  function updateHistory(items: Meeting[]) {
    setHistory(items);
    setStorageError(!saveHistory(items));
  }

  function toggleTask(index: number) {
    updateHistory(history.map((item) => item.id === current?.id
      ? { ...item, completed: item.completed.map((done, i) => i === index ? !done : done) }
      : item));
  }

  function handleTextChange(value: string) {
    setText(value);
    setInputError(null);
    if (!value || status.kind === "error") setStatus({ kind: "idle" });
    else if (status.kind === "success" && status.archived) setStatus({ ...status, archived: false });
    saveDraft(value);
  }

  async function handleSubmit() {
    if (isLoading) return;
    if (!editorText.trim()) {
      setInputError("Вставьте текст встречи");
      return;
    }
    if (editorText.length > MAX_TRANSCRIPT_LENGTH) {
      setInputError("Текст слишком длинный, сократите его");
      return;
    }

    if (archived) handleTextChange(editorText);
    setStatus({ kind: "loading" });
    try {
      const digest = await requestDigest(editorText);
      const createdAt = new Date().toISOString();
      const item = { id: createdAt, createdAt, source: editorText, digest, completed: digest.tasks.map(() => false) };
      const previous = storageError ? history : loadHistory();
      updateHistory([item, ...previous].slice(0, HISTORY_LIMIT));
      setExpanded(false);
      setStatus({ kind: "success", id: item.id, archived: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Что-то пошло не так. Попробуйте ещё раз.";
      setStatus({ kind: "error", message });
    }
  }

  return (
    <>
      <Header>
        <HistoryDrawer
          meetings={history}
          disabled={isLoading}
          currentId={current?.id}
          onSelect={(id) => {
            setExpanded(false);
            setInputError(null);
            setStatus({ kind: "success", id, archived: true });
          }}
          onDelete={(id) => {
            updateHistory(history.filter((entry) => entry.id !== id));
            if (current?.id === id) setStatus({ kind: "idle" });
          }}
        />
      </Header>
      <main className="mx-auto w-full max-w-[868px] px-4 pb-12 sm:px-6">
        {children}
        <div className="relative isolate scroll-mt-6" ref={area} data-loading={isLoading}>
          {waves}
          {current && (
            <div className="source-bar mb-4 flex items-center justify-between gap-2 rounded-2xl border border-line bg-panel px-3 py-2 sm:px-5">
              <button type="button" className="header-action" aria-expanded={expanded}
                aria-controls="source" onClick={() => setExpanded(!expanded)}>
                <FileIcon className="size-4 text-accent max-[380px]:hidden" />
                {expanded ? "Свернуть" : "Изменить текст"}
                <ChevronIcon className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
              </button>
              <button type="button" className="header-action" onClick={() => {
                setExpanded(false);
                handleTextChange("");
              }}>
                <PlusIcon className="size-4 max-[380px]:hidden" />
                Новая встреча
              </button>
            </div>
          )}
          <div id="source" hidden={!!current && !expanded}>
            <TranscriptForm text={editorText} expanded={expanded} inputError={inputError} isLoading={isLoading}
              onTextChange={handleTextChange} onSubmit={handleSubmit} />
          </div>
          {storageError && (
            <p role="alert" className="mt-4 text-sm text-danger">
              Не удалось обновить историю в браузере. Изменения видны только на этой вкладке до перезагрузки.
            </p>
          )}
          <div data-feedback className={current ? "mt-4" : "mt-7 scroll-mb-5"} aria-live="polite">
            {status.kind === "idle" && <EmptyState />}
            {isLoading && <ResultSkeleton />}
            {status.kind === "error" && <ErrorState message={status.message} onRetry={handleSubmit} />}
            {current && (
              <>
                {!archived && current.source !== text && (
                  <p className="mb-4 rounded-xl bg-tint px-4 py-3 text-sm text-strong">
                    Итоги относятся к предыдущему тексту. Нажмите «Обработать», чтобы обновить их.
                  </p>
                )}
                <DigestResult key={current.id} meeting={current} onToggle={toggleTask} />
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
