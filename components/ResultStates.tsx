import { secondaryButton } from "./button-styles";
import { AlertIcon } from "./icons";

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
    <div className="space-y-4" aria-hidden="true">
      {[3, 2].map((lines, card) => (
        <div key={card} className="panel motion-safe:animate-pulse">
          <div className="h-5 w-40 rounded-md bg-line" />
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: lines }, (_, line) => (
              <div key={line} className={`h-3.5 rounded-md bg-soft ${line === lines - 1 ? "w-2/3" : "w-full"}`} />
            ))}
          </div>
        </div>
      ))}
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
