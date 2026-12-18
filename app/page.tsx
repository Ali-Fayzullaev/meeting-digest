import { MeetingDigest } from "@/components/MeetingDigest";

// TODO: заменить на ссылку на репозиторий.
const GITHUB_URL = "https://github.com/your-username/meeting-digest";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-8 sm:mb-10">
        <p className="text-xs font-semibold tracking-[0.18em] text-teal-700 uppercase">Meeting Digest</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight font-semibold text-stone-900 sm:text-4xl">
          Итоги встречи за минуту
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-stone-600">
          Вставьте расшифровку встречи и получите краткое резюме и список задач. Исполнителя и срок мы покажем, только
          если их назвали вслух.
        </p>
      </header>

      <MeetingDigest />

      <footer className="mt-16 border-t border-stone-200 pt-6 text-center text-sm text-stone-600">
        Сделано на Next.js и DeepSeek ·{" "}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="rounded font-medium text-teal-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:outline-none"
        >
          Код на GitHub
        </a>
      </footer>
    </main>
  );
}
