import { MeetingDigest } from "@/components/MeetingDigest";
import { Waves } from "@/components/Waves";

export default function Home() {
  return (
    <MeetingDigest waves={<Waves />}>
      <div className="intro text-center">
        <h1 className="font-bold">
          Итоги встречи{" "}
          <span className="relative inline-block whitespace-nowrap text-accent">
            за минуту
            <svg aria-hidden="true" viewBox="0 0 265 14" className="absolute -bottom-[0.25em] left-0 w-full">
              <path fill="currentColor" d="M1 11Q101 -7 239 5C254 6 264 9 264 10Q125 -1 5 14Q0 14 1 11" />
            </svg>
          </span>
        </h1>
        <p className="mx-auto max-w-[660px] text-pretty text-muted">
          Вставьте расшифровку встречи и получите краткое резюме и список задач. Исполнителя и срок покажем, только если их назвали на встрече.
        </p>
      </div>
    </MeetingDigest>
  );
}
