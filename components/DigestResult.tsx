import { digestToText, NO_TASKS_TEXT } from "@/lib/digest-text";
import { meetingDate, type Meeting } from "@/lib/history";
import { CopyButton } from "./CopyButton";
import { ExportMenu } from "./ExportMenu";
import { CalendarIcon, CheckIcon, FileIcon, TasksIcon, UserIcon } from "./icons";

const badge = "inline-flex max-w-full items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium";

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
}

export function DigestResult({ meeting, onToggle }: { meeting: Meeting; onToggle: (index: number) => void }) {
  const { digest, completed } = meeting;
  const total = completed.length;
  const done = completed.filter(Boolean).length;

  return (
    <div className="space-y-5 wrap-anywhere motion-safe:animate-fade-up">
      <section aria-labelledby="summary-heading" className="panel">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="summary-heading" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <FileIcon className="size-[22px] text-accent max-[380px]:hidden" />
              Резюме встречи
            </h2>
            <time dateTime={meeting.createdAt} className="mt-1 block text-xs text-muted">{meetingDate(meeting)}</time>
          </div>
          <ExportMenu meeting={meeting} />
        </div>
        <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-line text-secondary">{digest.summary}</p>
      </section>

      <section aria-labelledby="tasks-heading" className="panel">
        <div className="flex items-center justify-between gap-3">
          <h2 id="tasks-heading" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <TasksIcon className="size-[22px] text-accent" />
            Задачи
          </h2>
          {total > 0 && (
            <div className="flex items-center gap-3 text-xs font-medium text-muted tabular-nums">
              {done === total ? "Все выполнены" : `Выполнено ${done} из ${total}`}
              <div aria-hidden="true" className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-soft sm:block">
                <div style={{ width: `${done / total * 100}%` }} className="h-full rounded-full bg-accent motion-safe:transition-[width]" />
              </div>
            </div>
          )}
        </div>

        {total === 0 ? (
          <p className="mt-3 text-[15px] text-muted">{NO_TASKS_TEXT}</p>
        ) : (
          <ol className="mt-5 divide-y divide-line">
            {digest.tasks.map((task, index) => (
              <li key={index} className="py-4 first:pt-0 last:pb-0">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={completed[index]} onChange={() => onToggle(index)} className="peer sr-only" />
                  <span className="task-box"><CheckIcon className="size-3.5" /></span>
                  <span className="text-[15px] leading-relaxed font-medium peer-checked:text-muted peer-checked:line-through">
                    {task.title}
                  </span>
                </label>
                <div className="pl-8">
                  {task.quote && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <span className="sr-only">Цитата из встречи: </span>«{task.quote}»
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className={`${badge} bg-soft text-secondary`}>
                      {task.assignee ? (
                        <>
                          <span aria-hidden="true" className="avatar">{initials(task.assignee)}</span>
                          <span className="sr-only">Исполнитель:</span>
                          {task.assignee}
                        </>
                      ) : (
                        <><UserIcon className="size-4 shrink-0" />Исполнитель не назначен</>
                      )}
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
        <CopyButton label="Скопировать результат" getText={() => digestToText(digest, { includeQuotes: true, completed })} />
        <CopyButton label="Скопировать как список" getText={() => digestToText(digest, { completed })} />
      </div>
    </div>
  );
}
