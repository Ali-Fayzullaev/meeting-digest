import { secondaryButton } from "./button-styles";
import { AlertIcon, CheckIcon } from "./icons";

export function EmptyState() {
  return (
    <div className="text-center text-muted">
      <svg viewBox="0 0 100 62" className="mx-auto mb-2 h-14" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="currentColor" strokeWidth="1.6" fill="var(--color-panel)" className="text-placeholder">
          <rect x="24" y="12" width="34" height="41" rx="5" transform="rotate(-14 41 32)" />
          <g transform="rotate(9 54 32)">
            <rect x="36" y="8" width="36" height="46" rx="5" />
            <path d="M44 19h19M44 25h13M44 31h16" opacity=".7" />
            <path d="m46 41 3 3 7-7" stroke="var(--color-accent)" strokeWidth="2.2" fill="none" />
          </g>
        </g>
        <path d="M79 5q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7M13 27q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5" fill="var(--color-accent)" />
        <path d="m78 39 6-3m-6 9 5 1M17 13l4 4" stroke="var(--color-accent)" strokeWidth="1.8" />
      </svg>
      <p className="text-sm">Здесь появятся резюме и задачи</p>
    </div>
  );
}

export function ResultSkeleton() {
  return (
    <div role="status" className="panel motion-safe:animate-fade-up">
      <div className="flex items-center justify-center gap-2 text-xs text-muted sm:gap-4 sm:text-sm">
        <span className="flex items-center gap-1"><CheckIcon className="size-4 text-strong" />Текст</span>
        <span className="h-px w-4 bg-line sm:w-12" />
        <span className="flex items-center gap-2 font-semibold text-strong">
          <span className="equalizer" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          Анализ
        </span>
        <span className="h-px w-4 bg-line sm:w-12" />
        Итоги
      </div>
      <p className="mt-3 text-center text-sm text-muted">Выделяем главное и собираем задачи…</p>
      <div className="mt-5 space-y-2.5 motion-safe:animate-pulse" aria-hidden="true">
        <div className="h-3 rounded-md bg-soft" />
        <div className="h-3 w-2/3 rounded-md bg-soft" />
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="panel motion-safe:animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-center">
      <AlertIcon className="hidden size-6 shrink-0 text-danger sm:block" />
      <div className="flex-1">
        <p className="font-semibold text-danger">Не получилось обработать встречу</p>
        <p className="mt-1 text-sm text-secondary">{message}</p>
      </div>
      <button type="button" onClick={onRetry} className={secondaryButton}>
        Повторить
      </button>
    </div>
  );
}
