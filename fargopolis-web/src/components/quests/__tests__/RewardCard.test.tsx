// @vitest-environment jsdom
import "@/test/setup";
import { renderWithProviders } from "@/test/renderWithProviders";
import QuestReward from "@/models/QuestReward";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RewardCard } from "../RewardCard";

vi.mock("@clerk/react", () => ({ useAuth: () => ({ getToken: () => Promise.resolve("tok") }) }));

const postMock = vi.hoisted(() => vi.fn());
vi.mock("@/helpers/RequestManager", () => ({
    default: { post: (...args: unknown[]) => postMock(...args) },
}));

beforeEach(() => {
    postMock.mockReset();
    postMock.mockResolvedValue(undefined);
});

const reward = new QuestReward("r1", "Snack", "A tasty snack", 10, true);

describe("RewardCard", () => {
    it("shows the cost in stones", () => {
        renderWithProviders(<RewardCard reward={reward} balance={0} onRedeem={vi.fn()} />);

        expect(screen.getByText("10 stones")).toBeInTheDocument();
    });

    it("shows a Claim button when the balance covers the cost, and redeems on click", async () => {
        const user = userEvent.setup();
        const onRedeem = vi.fn();
        renderWithProviders(<RewardCard reward={reward} balance={10} onRedeem={onRedeem} />);

        await user.click(screen.getByRole("button", { name: /claim/i }));

        await waitFor(() =>
            expect(postMock).toHaveBeenCalledWith("/redeemQuestReward", { rewardId: "r1" }, expect.any(Function)),
        );
        expect(onRedeem).toHaveBeenCalledTimes(1);
    });

    it("shows how many stones are left instead of Claim when the balance is short", () => {
        renderWithProviders(<RewardCard reward={reward} balance={7} onRedeem={vi.fn()} />);

        expect(screen.queryByRole("button", { name: /claim/i })).not.toBeInTheDocument();
        expect(screen.getByText("3 to go")).toBeInTheDocument();
    });

    it("shows an Archived label and no Claim even with enough balance if inactive", () => {
        const archivedReward = new QuestReward("r2", "Old snack", "", 10, false);
        renderWithProviders(<RewardCard reward={archivedReward} balance={100} onRedeem={vi.fn()} />);

        expect(screen.getByText("Archived")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /claim/i })).not.toBeInTheDocument();
    });

    it("opens the edit form and hides Claim in edit mode", async () => {
        const user = userEvent.setup();
        const onEdit = vi.fn();
        renderWithProviders(<RewardCard reward={reward} balance={100} onRedeem={vi.fn()} onEdit={onEdit} isEditing />);

        expect(screen.queryByRole("button", { name: /claim/i })).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Edit Snack" }));

        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(postMock).not.toHaveBeenCalled();
    });
});
