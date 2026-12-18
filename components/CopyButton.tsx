"use client";

import { useEffect, useState } from "react";
import { secondaryButton } from "./button-styles";
import { CheckIcon, CopyIcon } from "./icons";

type CopyState = "idle" | "copied" | "failed";

// Кнопка копирования в буфер обмена. Текст строится в момент нажатия.
export function CopyButton({ label, getText }: { label: string; getText: () => string }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");

  // Через пару секунд возвращаем кнопке обычный вид.
  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getText());
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <button type="button" onClick={handleCopy} className={`${secondaryButton} w-full px-3 py-2 sm:w-auto`}>
      {copyState === "copied" ? <CheckIcon className="size-4 text-teal-700" /> : <CopyIcon className="size-4" />}
      <span aria-live="polite">
        {copyState === "copied" ? "Скопировано" : copyState === "failed" ? "Не удалось скопировать" : label}
      </span>
    </button>
  );
}
