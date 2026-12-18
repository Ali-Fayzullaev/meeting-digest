"use client";

import { useEffect, useState } from "react";
import { digestToText, NO_TASKS_TEXT } from "@/lib/digest-text";
import type { Digest } from "@/lib/schema";
import { secondaryButton } from "./button-styles";
import { CalendarIcon, CheckIcon, CopyIcon, UserIcon } from "./icons";

type CopyState = "idle" | "copied" | "failed";

export function DigestResult({ digest }: { digest: Digest }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");

  // Через пару секунд возвращаем кнопке обычный вид.
  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(digestToText(digest));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="space-y-4">
      <section aria-labelledby="summary-heading" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="summary-heading" className="font-serif text-xl font-semibold text-stone-900">
            Резюме встречи
          </h2>
          <button type="button" onClick={handleCopy} className={`${secondaryButton} px-3 py-2`}>
            {copyState === "copied" ? <CheckIcon className="size-4 text-teal-700" /> : <CopyIcon className="size-4" />}
            <span>
              {copyState === "copied" ? "Скопировано" : copyState === "failed" ? "Не удалось" : "Скопировать результат"}
            </span>
          </button>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-stone-700">{digest.summary}</p>
      </section>

      <section aria-labelledby="tasks-heading" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
        <h2 id="tasks-heading" className="flex items-center gap-2 font-serif text-xl font-semibold text-stone-900">
          Задачи
          {digest.tasks.length > 0 && (
            <span className="rounded-full bg-stone-100 px-2 py-0.5 font-sans text-xs font-medium text-stone-600 tabular-nums">
              {digest.tasks.length}
            </span>
          )}
        </h2>

        {digest.tasks.length === 0 ? (
          <p className="mt-3 rounded-xl bg-stone-50 px-4 py-3 text-[15px] text-stone-600">{NO_TASKS_TEXT}</p>
        ) : (
          <ol className="mt-3 divide-y divide-stone-100">
            {digest.tasks.map((task, index) => (
              <li key={index} className="flex gap-3 py-3 first:pt-1 last:pb-0">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-teal-800 tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] leading-relaxed text-stone-800">{task.title}</p>
                  {(task.assignee || task.deadline) && (
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {task.assignee && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 ring-1 ring-sky-200">
                          <UserIcon className="size-3.5" />
                          <span className="sr-only">Исполнитель:</span>
                          {task.assignee}
                        </span>
                      )}
                      {task.deadline && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                          <CalendarIcon className="size-3.5" />
                          <span className="sr-only">Срок:</span>
                          {task.deadline}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
