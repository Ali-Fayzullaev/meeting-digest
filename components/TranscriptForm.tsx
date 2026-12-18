"use client";

import type { FormEvent, KeyboardEvent } from "react";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import { EXAMPLES } from "@/lib/examples";
import { primaryButton } from "./button-styles";
import { SpinnerIcon } from "./icons";

type Props = {
  text: string;
  inputError: string | null;
  isLoading: boolean;
  onTextChange: (text: string) => void;
  onInsertExample: (text: string) => void;
  onSubmit: () => void;
};

const formatNumber = (value: number) => value.toLocaleString("ru-RU");

export function TranscriptForm({ text, inputError, isLoading, onTextChange, onInsertExample, onSubmit }: Props) {
  const isTooLong = text.length > MAX_TRANSCRIPT_LENGTH;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  // Ctrl+Enter (или Cmd+Enter на Mac) отправляет форму.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label htmlFor="transcript" className="text-sm font-semibold text-stone-800">
          Текст встречи
        </label>
        <div role="group" aria-label="Вставить пример" className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-stone-500">Пример:</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => onInsertExample(example.text)}
              disabled={isLoading}
              className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 ring-1 ring-teal-200 transition-colors hover:bg-teal-100 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        id="transcript"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        onKeyDown={handleKeyDown}
        readOnly={isLoading}
        rows={10}
        placeholder="Вставьте сюда расшифровку или заметки со встречи…"
        aria-invalid={inputError ? true : undefined}
        aria-describedby="transcript-meta"
        className={`mt-3 block w-full resize-y rounded-xl border bg-stone-50/60 px-4 py-3 text-[15px] leading-relaxed text-stone-800 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 ${
          inputError
            ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
            : "border-stone-200 focus:border-teal-500 focus:ring-teal-100"
        }`}
      />

      <div id="transcript-meta" className="mt-2 flex min-h-5 items-start justify-between gap-4 text-sm">
        <p role="alert" className="text-rose-700">
          {inputError}
        </p>
        <p className={`shrink-0 tabular-nums ${isTooLong ? "font-medium text-rose-700" : "text-stone-500"}`}>
          {formatNumber(text.length)} / {formatNumber(MAX_TRANSCRIPT_LENGTH)}
        </p>
      </div>

      <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="hidden text-xs text-stone-500 sm:block">
          <kbd className="rounded border border-stone-300 bg-stone-50 px-1.5 py-0.5 font-sans">Ctrl</kbd> +{" "}
          <kbd className="rounded border border-stone-300 bg-stone-50 px-1.5 py-0.5 font-sans">Enter</kbd> — обработать
        </p>
        <button type="submit" disabled={isLoading} className={`${primaryButton} w-full sm:w-auto sm:min-w-40`}>
          {isLoading ? (
            <>
              <SpinnerIcon className="size-4" />
              Обрабатываем…
            </>
          ) : (
            "Обработать"
          )}
        </button>
      </div>
    </form>
  );
}
