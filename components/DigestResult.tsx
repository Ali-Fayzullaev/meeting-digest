import { digestToText, NO_TASKS_TEXT } from "@/lib/digest-text";
import type { Digest } from "@/lib/schema";
import { CopyButton } from "./CopyButton";
import { CalendarIcon, FileIcon, TasksIcon, UserIcon } from "./icons";

const badge = "inline-flex max-w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium";

export function DigestResult({ digest }: { digest: Digest }) {
  return (
    <div className="space-y-5 wrap-anywhere motion-safe:animate-fade-up">
      <section aria-labelledby="summary-heading" className="panel">
        <h2 id="summary-heading" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <FileIcon className="size-[22px] text-accent" />
          Резюме встречи
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-secondary">{digest.summary}</p>
      </section>

      <section aria-labelledby="tasks-heading" className="panel">
        <h2 id="tasks-heading" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <TasksIcon className="size-[22px] text-accent" />
          Задачи
          {digest.tasks.length > 0 && (
            <span className="rounded-full bg-tint px-2 py-0.5 text-xs text-strong tabular-nums">
              {digest.tasks.length}
            </span>
          )}
        </h2>

        {digest.tasks.length === 0 ? (
          <p className="mt-3 text-[15px] text-muted">{NO_TASKS_TEXT}</p>
        ) : (
          <ol className="mt-4 divide-y divide-line">
            {digest.tasks.map((task, index) => (
              <li key={index} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-semibold text-secondary">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] leading-relaxed font-medium">{task.title}</p>
                  {task.quote && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <span className="sr-only">Цитата из встречи: </span>«{task.quote}»
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className={`${badge} bg-soft text-secondary`}>
                      <UserIcon className="size-3.5 shrink-0" />
                      {task.assignee && <span className="sr-only">Исполнитель:</span>}
                      {task.assignee || "Исполнитель не назначен"}
                    </span>
                    {task.deadline && (
                      <span className={`${badge} bg-tint text-strong`}>
                        <CalendarIcon className="size-3.5 shrink-0" />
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

      <div className="grid gap-2 sm:flex sm:justify-end">
        <CopyButton label="Скопировать результат" getText={() => digestToText(digest, { includeQuotes: true })} />
        <CopyButton label="Скопировать как список" getText={() => digestToText(digest)} />
      </div>
    </div>
  );
}
