import { secondaryButton } from "./button-styles";
import { AlertIcon } from "./icons";

// Состояние «пусто»: результата ещё нет.
export function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 px-6 py-10 text-center">
      <p className="font-serif text-lg text-stone-700">Здесь появится результат</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-stone-600">
        Резюме встречи и список задач. Исполнитель и срок — только если их назвали на встрече.
      </p>
    </div>
  );
}

// Состояние «загрузка»: скелетон в форме будущего результата.
export function ResultSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[3, 2].map((lines, card) => (
        <div key={card} className="animate-pulse rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
          <div className="h-5 w-40 rounded-md bg-stone-200" />
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: lines }, (_, line) => (
              <div key={line} className={`h-3.5 rounded-md bg-stone-100 ${line === lines - 1 ? "w-2/3" : "w-full"}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Состояние «ошибка»: понятный текст и кнопка «Повторить».
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="motion-safe:animate-fade-up flex flex-col gap-4 rounded-2xl bg-rose-50 p-5 ring-1 ring-rose-200 sm:flex-row sm:items-center sm:p-6">
      <AlertIcon className="hidden size-6 shrink-0 text-rose-600 sm:block" />
      <div className="flex-1">
        <p className="font-semibold text-rose-900">Не получилось обработать встречу</p>
        <p className="mt-1 text-sm text-rose-800">{message}</p>
      </div>
      <button type="button" onClick={onRetry} className={secondaryButton}>
        Повторить
      </button>
    </div>
  );
}
