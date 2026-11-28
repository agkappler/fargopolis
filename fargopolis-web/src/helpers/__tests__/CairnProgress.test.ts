import QuestReward from "@/models/QuestReward";
import { describe, expect, it } from "vitest";
import { CAIRN_STONES, cairnProgress } from "../CairnProgress";

const reward = (id: string, cost: number, active = true) => new QuestReward(id, id, "", cost, active);

describe("cairnProgress", () => {
    it("reports no rewards when the list is empty or missing", () => {
        expect(cairnProgress(50, [])).toEqual({ remaining: 0, filledStones: 0, hasRewards: false });
        expect(cairnProgress(50, undefined).hasRewards).toBe(false);
    });

    it("ignores archived rewards", () => {
        expect(cairnProgress(50, [reward("old", 500, false)]).hasRewards).toBe(false);
    });

    it("targets the cheapest reward the balance can't cover, regardless of input order", () => {
        const result = cairnProgress(128, [reward("shoes", 400), reward("takeout", 100), reward("movie", 150)]);

        expect(result.target?.rewardId).toBe("movie");
        expect(result.remaining).toBe(22);
        expect(result.filledStones).toBe(5); // floor(128 / 150 * 7)
    });

    it("never fills the last stone before the target is reached", () => {
        expect(cairnProgress(149, [reward("movie", 150)]).filledStones).toBe(CAIRN_STONES - 1);
    });

    it("shows an empty cairn at a zero or negative balance", () => {
        expect(cairnProgress(0, [reward("movie", 150)]).filledStones).toBe(0);
        expect(cairnProgress(-5, [reward("movie", 150)]).filledStones).toBe(0);
    });

    it("fills the cairn with no target once every reward is affordable", () => {
        const result = cairnProgress(150, [reward("movie", 150), reward("takeout", 100)]);

        expect(result.target).toBeUndefined();
        expect(result.filledStones).toBe(CAIRN_STONES);
        expect(result.remaining).toBe(0);
    });
});
