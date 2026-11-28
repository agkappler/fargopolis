import QuestLedgerEntry from "@/models/QuestLedgerEntry";
import { describe, expect, it } from "vitest";
import { completionsToday } from "../QuestToday";

// Local-time timestamps so the "same day" check is timezone-independent in CI.
const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).toISOString();
const done = (id: string, questId: string, occurredAt: string) =>
    new QuestLedgerEntry(id, "COMPLETION", 5, occurredAt, questId);

describe("completionsToday", () => {
    const now = new Date(2026, 10, 28, 18);

    it("counts today's completions per quest", () => {
        const counts = completionsToday(
            [done("1", "brush", at(2026, 11, 28, 7)), done("2", "brush", at(2026, 11, 28, 21)), done("3", "gym", at(2026, 11, 28, 8))],
            now,
        );

        expect(counts.get("brush")).toBe(2);
        expect(counts.get("gym")).toBe(1);
    });

    it("ignores other days, redemptions, and entries without a questId", () => {
        const counts = completionsToday(
            [
                done("1", "brush", at(2026, 11, 27, 23)),
                new QuestLedgerEntry("2", "REDEMPTION", -10, at(2026, 11, 28), undefined, "r1"),
                { ledgerId: "3", type: "COMPLETION", pointsDelta: 5, occurredAt: at(2026, 11, 28) },
            ],
            now,
        );

        expect(counts.size).toBe(0);
    });

    it("handles missing history", () => {
        expect(completionsToday(undefined, now).size).toBe(0);
    });
});
