import { useRef, useState } from "react";
import { digestToMarkdown } from "@/lib/digest-markdown";
import { downloadPdf } from "@/lib/digest-pdf";
import type { Meeting } from "@/lib/history";
import { secondaryButton } from "./button-styles";
import { ChevronIcon, DownloadIcon, SpinnerIcon } from "./icons";

export function ExportMenu({ meeting }: { meeting: Meeting }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  async function download(format: "pdf" | "md") {
    menu.current?.hidePopover();
    setFailed(false);
    setBusy(true);
    const name = `meeting-${meeting.createdAt.slice(0, 16).replace(/[:T]/g, "-")}.${format}`;
    try {
      if (format === "pdf") {
        await downloadPdf(meeting, name);
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([digestToMarkdown(meeting)], { type: "text/markdown;charset=utf-8" }));
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" popoverTarget="export" className={`${secondaryButton} export-trigger`} disabled={busy}>
        {busy ? <SpinnerIcon className="size-4" /> : <DownloadIcon className="size-4" />}
        <span className="sr-only sm:not-sr-only">{busy ? "Готовим PDF" : "Скачать"}</span>
        <ChevronIcon className="size-4" />
      </button>
      <div popover="auto" ref={menu} id="export" className="examples-popup export-popup" role="group" aria-label="Скачать итоги">
        {(["pdf", "md"] as const).map((format) => (
          <button type="button" key={format} onClick={() => download(format)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-soft">
            <span className="w-10 rounded bg-tint py-1 text-xs font-semibold text-strong">.{format}</span>
            {format === "md" ? "Markdown" : "Документ PDF"}
          </button>
        ))}
      </div>
      {failed && <p role="alert" className="mt-2 max-w-32 text-xs text-danger">Ошибка экспорта. Повторите попытку.</p>}
    </div>
  );
}
