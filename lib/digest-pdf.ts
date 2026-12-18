import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import { NO_TASKS_TEXT } from "./digest-text";
import { meetingDate, type Meeting } from "./history";

export function digestDocument(meeting: Meeting): TDocumentDefinitions {
  const { digest, completed } = meeting;
  const accent = "#ba4013";
  const muted = "#636361";
  const tasks: Content[] = digest.tasks.map((task, i) => ({
    unbreakable: true,
    stack: [
      { text: `${i + 1}. ${task.title}`, bold: true, fontSize: 12 },
      { text: [
        { text: completed[i] ? "Выполнено" : "Открыто", color: completed[i] ? "#167152" : accent, bold: true },
        task.assignee ? `    /    Исполнитель — ${task.assignee}` : "",
        task.deadline ? `    /    Срок — ${task.deadline}` : "",
      ], color: muted, fontSize: 10, marginTop: 4 },
      { text: task.quote ? `«${task.quote}»` : "", italics: true, color: muted, marginTop: 4 },
    ],
    marginBottom: 14,
  }));

  return {
    info: { title: "Резюме встречи", author: "Meeting Digest" },
    pageSize: "A4",
    pageMargins: [44, 56, 44, 54],
    defaultStyle: { wordBreak: "break-all", fontSize: 11, lineHeight: 1.3, color: "#232323" },
    footer: (page, total) => ({
      text: `Meeting Digest     /     ${page} из ${total}`, color: muted, fontSize: 9,
      alignment: "right", marginRight: 44, marginTop: 15,
    }),
    content: [
      { columns: [
        { text: "Meeting Digest", color: accent, bold: true, fontSize: 14 },
        { text: meetingDate(meeting), alignment: "right", color: muted, fontSize: 10 },
      ] },
      { text: "Резюме встречи", fontSize: 23, bold: true, margin: [0, 22, 0, 8] },
      { text: digest.summary },
      { text: "Задачи", fontSize: 18, bold: true, margin: [0, 20, 0, 10] },
      ...(tasks.length ? tasks : [NO_TASKS_TEXT]),
    ],
  };
}

export async function downloadPdf(meeting: Meeting, name: string) {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  pdfMake.addVirtualFileSystem(fonts);
  await pdfMake.createPdf(digestDocument(meeting)).download(name);
}
