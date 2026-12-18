import { useEffect, useRef, useState } from "react";
import { digestToText } from "@/lib/digest-text";
import { digestToMarkdown } from "@/lib/digest-markdown";
import { downloadPdf } from "@/lib/digest-pdf";
import type { Meeting } from "@/lib/history";
import { secondaryButton } from "./button-styles";
import { CheckIcon, ChevronIcon, CopyIcon, DownloadIcon, SpinnerIcon } from "./icons";

export function ExportMenu({ meeting }: { meeting: Meeting }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(reset.current), []);

  async function copy() {
    menu.current?.hidePopover();
    setError("");
    try {
      await navigator.clipboard.writeText(digestToText(meeting.digest, { completed: meeting.completed }));
      setCopied(true);
      clearTimeout(reset.current);
      reset.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setError("Не удалось скопировать. Проверьте доступ к буферу обмена.");
    }
  }

  async function download(format: "pdf" | "md") {
    menu.current?.hidePopover();
    setError("");
    setCopied(false);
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
      setError("Ошибка экспорта. Повторите попытку.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="export-menu">
      <button type="button" popoverTarget="export" className={`${secondaryButton} export-trigger`} disabled={busy}>
        {copied ? <CheckIcon className="size-4 text-strong" /> :
          busy ? <SpinnerIcon className="size-4" /> : <DownloadIcon className="size-4" />}
        <span aria-live="polite">{copied ? "Скопировано" : busy ? "Готовим PDF" : "Скачать"}</span>
        {!copied && <ChevronIcon className="size-4" />}
      </button>
      <div popover="auto" ref={menu} id="export" className="export-popup" role="group" aria-label="Скачать итоги">
        <button type="button" onClick={copy}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-soft">
          <span className="grid h-6 w-10 place-items-center rounded bg-tint text-strong"><CopyIcon className="size-4" /></span>
          Скопировать
        </button>
        {(["pdf", "md"] as const).map((format) => (
          <button type="button" key={format} onClick={() => download(format)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-soft">
            <span aria-hidden="true" className="w-10 rounded bg-tint py-1 text-xs font-semibold text-strong">.{format}</span>
            {format === "md" ? "Markdown" : "PDF"}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 max-w-32 text-xs text-danger">{error}</p>}
    </div>
  );
}
