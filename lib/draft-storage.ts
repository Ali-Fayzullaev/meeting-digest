// Черновик текста встречи в localStorage, чтобы он не пропадал при обновлении страницы.
// localStorage может быть недоступен (приватный режим, запрет cookies, переполнение),
// поэтому все обращения обёрнуты в try/catch: без сохранения приложение работает как обычно.

const STORAGE_KEY = "meeting-digest:draft";

export function loadDraft(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveDraft(text: string): void {
  try {
    if (text) {
      localStorage.setItem(STORAGE_KEY, text);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Не удалось сохранить: не страшно, просто текст не переживёт перезагрузку.
  }
}
