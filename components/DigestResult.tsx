import { digestToText, NO_TASKS_TEXT } from "@/lib/digest-text";
import type { Digest } from "@/lib/schema";
import { CopyButton } from "./CopyButton";
import { CalendarIcon, UserIcon } from "./icons";

export function DigestResult({ digest }: { digest: Digest }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:flex sm:justify-end">
        <CopyButton label="Скопировать результат" getText={() => digestToText(digest, { includeQuotes: true })} />
        <CopyButton label="Скопировать как список" getText={() => digestToText(digest)} />
      </div>

      <section aria-labelledby="summary-heading" className="motion-safe:animate-fade-up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
        <h2 id="summary-heading" className="font-serif text-xl font-semibold text-stone-900">
          Резюме встречи
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-stone-700">{digest.summary}</p>
      </section>

      <section aria-labelledby="tasks-heading" className="motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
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
                  {task.quote && (
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                      <span className="sr-only">Цитата из встречи: </span>«{task.quote}»
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {task.assignee ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 ring-1 ring-sky-200">
                        <UserIcon className="size-3.5" />
                        <span className="sr-only">Исполнитель:</span>
                        {task.assignee}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600 ring-1 ring-stone-200">
                        <UserIcon className="size-3.5" />
                        Исполнитель не назначен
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
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
