import { z } from "zod";
import { DigestSchema } from "./schema";

export const HISTORY_LIMIT = 20;
export const HISTORY_KEY = "meeting-digest:history";

const MeetingSchema = z.object({
  id: z.string(),
  createdAt: z.iso.datetime(),
  source: z.string(),
  digest: DigestSchema,
  completed: z.array(z.boolean()),
}).refine(({ completed, digest }) => completed.length === digest.tasks.length);

export type Meeting = z.infer<typeof MeetingSchema>;

export function loadHistory(): Meeting[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.slice(0, HISTORY_LIMIT).flatMap((item) => {
      const result = MeetingSchema.safeParse(item);
      return result.success ? [result.data] : [];
    });
  } catch {
    return [];
  }
}

export function saveHistory(meetings: Meeting[]): boolean {
  try {
    if (meetings.length) localStorage.setItem(HISTORY_KEY, JSON.stringify(meetings));
    else localStorage.removeItem(HISTORY_KEY);
    return true;
  } catch {
    return false;
  }
}

export function meetingDate(meeting: Meeting): string {
  return new Date(meeting.createdAt).toLocaleString("ru-RU", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}
