"use client";

import { useRef, type ReactNode } from "react";
import { CloseIcon, HelpIcon, MoonIcon, SunIcon } from "./icons";

function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("meeting-digest:theme", root.dataset.theme);
  } catch {
    // Без доступа к хранилищу тема действует до перезагрузки.
  }
}

export function Header({ children }: { children: ReactNode }) {
  const help = useRef<HTMLDialogElement>(null);

  return (
    <header className="mx-auto flex h-18 max-w-[1320px] items-center justify-between px-3 sm:h-23 sm:px-10 lg:px-16">
      <div className="flex items-center gap-2 text-lg max-[360px]:gap-1 max-[360px]:text-base font-bold tracking-[-0.045em] sm:gap-2.5 sm:text-[21px]">
        <svg aria-hidden="true" viewBox="0 0 36 36" className="size-7 text-accent sm:size-9">
          <path d="M4 15v7M11 10v17M18 4v28M25 8v17M32 14v6" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </svg>
        Meeting Digest
      </div>
      <div className="flex items-center sm:gap-5">
        {children}
        <button type="button" onClick={() => help.current?.showModal()} className="header-action">
          <HelpIcon className="size-5 sm:size-[18px]" />
          <span className="sr-only sm:not-sr-only">Как это работает</span>
        </button>
        <span className="h-5 w-px bg-line" />
        <button type="button" onClick={toggleTheme} className="header-action">
          <MoonIcon className="moon size-5" />
          <span className="moon sr-only">Включить тёмную тему</span>
          <SunIcon className="sun size-5" />
          <span className="sun sr-only">Включить светлую тему</span>
        </button>
      </div>

      <dialog ref={help} aria-labelledby="help-title" className="panel m-auto w-[min(450px,90vw)] text-ink backdrop:bg-black/35">
        <div className="flex items-center justify-between gap-3">
          <h2 id="help-title" className="text-xl font-semibold tracking-tight">Как это работает</h2>
          <button type="button" aria-label="Закрыть" className="header-action" onClick={() => help.current?.close()}>
            <CloseIcon className="size-5" />
          </button>
        </div>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed marker:font-semibold marker:text-accent">
          <li>Вставьте текст встречи или выберите готовый пример.</li>
          <li>Нажмите «Обработать» или Ctrl + Enter (⌘ + Enter на Mac). Текст отправится в DeepSeek для анализа.</li>
          <li>Проверьте резюме и задачи по цитатам. Исполнителей и сроки указываем, если их назвали на встрече.</li>
          <li>Отмечайте выполненные задачи. В меню «Скачать» можно скопировать итоги или сохранить их в PDF и Markdown.</li>
        </ol>
        <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted">
          Черновик и последние 20 встреч хранятся в этом браузере. Черновик можно очистить в поле ввода,
          а сохранённые встречи удалить в разделе «История».
        </p>
      </dialog>
    </header>
  );
}
