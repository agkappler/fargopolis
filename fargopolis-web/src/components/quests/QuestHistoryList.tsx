import QuestLedgerEntry from "@/models/QuestLedgerEntry";
import { Box, Flex, Text } from "@chakra-ui/react";
import { type FC } from "react";

interface QuestHistoryListProps {
    history: QuestLedgerEntry[];
}

const entryName = (entry: QuestLedgerEntry): string => {
    if (entry.type === "COMPLETION") {
        return entry.questName ?? "A task";
    }
    return entry.rewardName ?? "A reward";
};

const formatWhen = (occurredAt: string): string =>
    new Date(occurredAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });

export const QuestHistoryList: FC<QuestHistoryListProps> = ({ history }) => {
    // Most-recent-first for display; the API returns the chronological (oldest-first) order
    // needed for the balance-matches-history invariant.
    const reversed = [...history].reverse();

    if (reversed.length === 0) {
        return (
            <Text color="fg.muted" textAlign="center" py="4">
                No activity yet.
            </Text>
        );
    }

    return (
        <Box>
            {reversed.map((entry) => {
                const gained = entry.pointsDelta >= 0;
                return (
                    <Flex
                        key={entry.ledgerId}
                        justify="space-between"
                        align="center"
                        gap="3"
                        borderBottom="1px solid"
                        borderBottomColor="border"
                        py="2"
                    >
                        <Box minW="0">
                            <Text fontSize="xs" color="fg" m="0">
                                {entryName(entry)}
                            </Text>
                            <Text fontSize="12px" color="fg.muted" m="0">
                                {entry.type === "COMPLETION" ? "Gathered" : "Spent"} · {formatWhen(entry.occurredAt)}
                            </Text>
                        </Box>
                        <Text as="span" fontFamily="mono" fontSize="13px" color={gained ? "pine.700" : "ember.700"} flexShrink="0">
                            {gained ? "+" : "−"}
                            {Math.abs(entry.pointsDelta)}
                        </Text>
                    </Flex>
                );
            })}
        </Box>
    );
};
