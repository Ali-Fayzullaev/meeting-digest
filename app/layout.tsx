import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Meeting Digest",
  description: "Краткое резюме и список задач по расшифровке встречи.",
};

// Применяем выбранную тему до первого отображения страницы.
const initTheme = `try {
  if (localStorage.getItem("meeting-digest:theme") === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
} catch {}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
      </head>
      <body className="min-h-dvh bg-paper font-sans text-ink">{children}</body>
    </html>
  );
}
