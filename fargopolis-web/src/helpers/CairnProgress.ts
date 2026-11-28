import QuestReward from "@/models/QuestReward";

/** How many stones the header cairn is drawn with. */
export const CAIRN_STONES = 7;

export interface CairnProgress {
    /** Cheapest active reward the balance can't cover yet; undefined when every reward is affordable (or there are none). */
    target?: QuestReward;
    /** Stones still needed for `target` (0 when there is no target). */
    remaining: number;
    /** How many of the CAIRN_STONES are drawn solid. Only a reached target fills the whole cairn. */
    filledStones: number;
    /** True when there is at least one active reward to aim for. */
    hasRewards: boolean;
}

/** Progress toward the next reward the balance can't yet cover, for the cairn header. */
export function cairnProgress(balance: number, rewards: readonly QuestReward[] | undefined): CairnProgress {
    const active = (rewards ?? []).filter((r) => r.active).sort((a, b) => a.pointCost - b.pointCost);
    if (active.length === 0) {
        return { remaining: 0, filledStones: 0, hasRewards: false };
    }

    const target = active.find((r) => r.pointCost > balance);
    if (!target) {
        return { remaining: 0, filledStones: CAIRN_STONES, hasRewards: true };
    }

    const fraction = Math.max(0, balance) / target.pointCost;
    // Floor, capped one short of full: the top stone only lands once the reward is actually reachable.
    const filledStones = Math.min(CAIRN_STONES - 1, Math.floor(fraction * CAIRN_STONES));
    return { target, remaining: target.pointCost - balance, filledStones, hasRewards: true };
}
