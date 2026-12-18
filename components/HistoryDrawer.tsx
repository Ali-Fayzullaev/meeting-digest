import { useRef, useState } from "react";
import { HISTORY_LIMIT, meetingDate, type Meeting } from "@/lib/history";
import { CloseIcon, HistoryIcon, TrashIcon } from "./icons";

type Props = {
  meetings: Meeting[];
  disabled: boolean;
  currentId?: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

export function HistoryDrawer({ meetings, disabled, currentId, onSelect, onDelete }: Props) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<string | null>(null);

  return (
    <>
      <button type="button" className="header-action disabled:opacity-50" disabled={disabled}
        aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
        <HistoryIcon className="size-5 sm:size-[18px]" />
        <span className="sr-only sm:not-sr-only">История</span>
      </button>
      <dialog
        ref={drawer}
        aria-labelledby="history-heading"
        onClose={() => setPending(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) {
            drawer.current?.close();
          }
        }}
        className="drawer ml-auto h-dvh max-h-none w-[min(25rem,95vw)] max-w-none bg-panel p-5 text-ink shadow-xl backdrop:bg-black/30 sm:p-7"
      >
        <div className="flex items-center justify-between">
          <h2 id="history-heading" className="text-xl font-semibold tracking-tight">История встреч</h2>
          <button type="button" className="header-action" aria-label="Закрыть" onClick={() => drawer.current?.close()}>
            <CloseIcon className="size-5" />
          </button>
        </div>
        <p className="mt-1 mb-5 text-sm text-muted">Последние {HISTORY_LIMIT} встреч в этом браузере</p>
        {!meetings.length && (
          <div className="mt-24 text-center">
            <HistoryIcon className="mx-auto mb-4 size-9 text-accent" />
            <p className="font-medium">История пока пуста</p>
            <p className="mt-2 text-sm text-muted">Здесь сохранятся итоги после обработки.</p>
          </div>
        )}
        <ul className="space-y-3">
          {meetings.map((meeting) => (
            <li key={meeting.id} className="rounded-2xl border border-line p-3 has-aria-current:border-accent">
              <div className="flex items-start gap-2">
                <button type="button" className="flex-1 rounded-lg text-left hover:text-strong"
                  aria-current={currentId === meeting.id ? "true" : undefined}
                  onClick={() => {
                    drawer.current?.close();
                    onSelect(meeting.id);
                  }}>
                  <span className="text-xs text-muted">{meetingDate(meeting)}</span>
                  <span className="mt-1 line-clamp-2 text-sm leading-relaxed font-medium wrap-anywhere">{meeting.digest.summary}</span>
                  <span className="mt-2 block text-xs text-muted">
                    {meeting.completed.length
                      ? `Выполнено ${meeting.completed.filter(Boolean).length} из ${meeting.completed.length}`
                      : "Без задач"}
                  </span>
                </button>
                <button type="button" aria-label="Удалить встречу" onClick={() => setPending(meeting.id)}
                  className="rounded-lg p-3.5 text-muted hover:bg-soft hover:text-danger">
                  <TrashIcon className="size-4" />
                </button>
              </div>
              {pending === meeting.id && (
                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3 text-sm">
                  <span className="mr-auto">Удалить запись?</span>
                  <button type="button" className="min-h-11" onClick={() => setPending(null)}>Отмена</button>
                  <button type="button" className="min-h-11 font-semibold text-danger" onClick={() => {
                    setPending(null);
                    onDelete(meeting.id);
                  }}>Удалить</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
