import QuestLedgerEntry from "@/models/QuestLedgerEntry";

const isSameLocalDay = (a: Date, b: Date): boolean =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** questId -> number of completions logged on `now`'s local calendar day. */
export function completionsToday(
    history: readonly QuestLedgerEntry[] | undefined,
    now: Date = new Date(),
): Map<string, number> {
    const counts = new Map<string, number>();
    for (const entry of history ?? []) {
        if (entry.type !== "COMPLETION" || !entry.questId) continue;
        const when = new Date(entry.occurredAt);
        if (Number.isNaN(when.getTime()) || !isSameLocalDay(when, now)) continue;
        counts.set(entry.questId, (counts.get(entry.questId) ?? 0) + 1);
    }
    return counts;
}
