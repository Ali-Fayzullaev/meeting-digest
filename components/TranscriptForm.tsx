"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import { EXAMPLES } from "@/lib/examples";
import { primaryButton, secondaryButton } from "./button-styles";
import { ChevronIcon, ClipboardIcon, CloseIcon, FileIcon, SparklesIcon, SpinnerIcon } from "./icons";

type Props = {
  text: string;
  inputError: string | null;
  isLoading: boolean;
  expanded?: boolean;
  onTextChange: (text: string) => void;
  onSubmit: () => void;
};

const formatNumber = (value: number) => value.toLocaleString("ru-RU");

// Поле растёт вместе с текстом до этой высоты, дальше появляется прокрутка.
const MAX_TEXTAREA_HEIGHT = 400;

export function TranscriptForm({ text, inputError, isLoading, expanded, onTextChange, onSubmit }: Props) {
  const [pasteError, setPasteError] = useState("");
  const [showExamples, setShowExamples] = useState(false);
  const isTooLong = text.length > MAX_TRANSCRIPT_LENGTH;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Автовысота: сбрасываем высоту и подгоняем под содержимое при каждом изменении текста.
  // useLayoutEffect — чтобы пересчёт случился до отрисовки, без мигания.
  useLayoutEffect(() => {
    function fitContent() {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
    }

    fitContent();
    window.addEventListener("resize", fitContent);
    return () => window.removeEventListener("resize", fitContent);
  }, [text, expanded]);

  function replaceText(value: string) {
    setPasteError("");
    onTextChange(value);
    textareaRef.current?.focus();
    textareaRef.current?.scrollTo(0, 0);
  }

  async function pasteText() {
    try {
      const value = await navigator.clipboard.readText();
      if (textareaRef.current?.value || textareaRef.current?.readOnly) return;
      if (value) replaceText(value);
      else setPasteError("В буфере обмена нет текста.");
    } catch {
      setPasteError("Нет доступа к буферу. Вставьте текст вручную.");
      textareaRef.current?.focus();
    }
  }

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
    <form onSubmit={handleSubmit} noValidate className="panel editor">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="transcript" className="flex items-center gap-2 font-semibold tracking-tight sm:text-lg">
          <FileIcon className="size-5 text-accent max-[360px]:hidden sm:size-[22px]" />
          Текст встречи
        </label>
        <button
          type="button"
          disabled={isLoading}
          aria-controls="examples"
          aria-expanded={showExamples}
          onClick={() => setShowExamples(!showExamples)}
          className={`${secondaryButton} examples-trigger`}
        >
          <span className="sm:hidden">Пример</span>
          <span className="hidden sm:inline">Вставить пример</span>
          <ChevronIcon className={`size-4 motion-safe:transition-transform ${showExamples ? "rotate-180" : ""}`} />
        </button>
      </div>
      <div id="examples" hidden={!showExamples} className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Примеры встреч">
        {EXAMPLES.map((example) => (
          <button
            key={example.label}
            type="button"
            onClick={() => {
              setShowExamples(false);
              replaceText(example.text);
            }}
            disabled={isLoading}
            className="min-h-11 rounded-full border border-line bg-soft px-3 py-2 text-sm font-medium text-secondary hover:bg-tint hover:text-strong disabled:opacity-50"
          >
            {example.label}
          </button>
        ))}
      </div>

      <textarea
        id="transcript"
        ref={textareaRef}
        value={text}
        onChange={(event) => {
          setPasteError("");
          onTextChange(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        readOnly={isLoading}
        rows={5}
        placeholder="Вставьте сюда расшифровку или заметки со встречи…"
        aria-invalid={inputError || isTooLong ? true : undefined}
        aria-describedby="transcript-error transcript-count"
        className="block w-full resize-none leading-relaxed outline-none placeholder:text-placeholder"
      />

      <div>
        <p id="transcript-error" role="alert" className="text-sm text-danger empty:hidden mb-3">
          {inputError || (isTooLong ? "Текст слишком длинный, сократите его" : !text && pasteError)}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <div className="flex w-full items-center justify-between gap-4 text-sm text-muted sm:w-auto">
            {text ? (
              <button type="button" disabled={isLoading} onClick={() => replaceText("")} className="editor-tool">
                <CloseIcon className="size-[18px]" />
                Очистить
              </button>
            ) : (
              <button type="button" aria-label="Вставить из буфера обмена" onClick={pasteText} className="editor-tool">
                <ClipboardIcon className="size-[17px]" />
                Вставить
              </button>
            )}
            <span className="hidden h-4 w-px bg-line sm:block" />
            <span id="transcript-count" className={`tabular-nums ${isTooLong ? "text-danger" : ""}`}>
              {formatNumber(text.length)} / {formatNumber(MAX_TRANSCRIPT_LENGTH)}
              <span className="sr-only"> символов</span>
            </span>
          </div>
          <button type="submit" disabled={isLoading} className={`${primaryButton} w-full sm:w-auto sm:min-w-55`}>
            {isLoading ? (
              <>
                <SpinnerIcon className="size-5" />
                Обрабатываем…
              </>
            ) : (
              <>
                <SparklesIcon className="size-5" />
                Обработать
                <kbd aria-hidden="true" className="ml-1 hidden rounded-md bg-black/10 px-1.5 py-1 font-sans text-xs sm:inline">
                  Ctrl ↵
                </kbd>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
