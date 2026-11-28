import { CAIRN_STONES, cairnProgress } from "@/helpers/CairnProgress";
import QuestReward from "@/models/QuestReward";
import { Box, Flex, Text } from "@chakra-ui/react";
import { type FC } from "react";
import { CairnStack } from "./CairnStack";

interface CairnHeaderProps {
    balance?: number;
    rewards?: QuestReward[];
    isLoading?: boolean;
    hasError?: boolean;
}

const nextLine = (balance: number, rewards: QuestReward[] | undefined): string => {
    const { target, remaining, hasRewards } = cairnProgress(balance, rewards);
    if (!hasRewards) return "Add a reward to work toward";
    if (!target) return "Everything's within reach";
    return `${remaining} to ${target.name}`;
};

/** Compact pine header: stone balance, the next reward to reach, and a cairn sitting on a ridge. */
export const CairnHeader: FC<CairnHeaderProps> = ({ balance, rewards, isLoading, hasError }) => {
    const total = balance ?? 0;
    const { filledStones, target } = cairnProgress(total, rewards);
    const cairnLabel = target
        ? `Cairn: ${filledStones} of ${CAIRN_STONES} stones toward ${target.name}`
        : `Cairn: ${filledStones} of ${CAIRN_STONES} stones`;

    return (
        <Box as="header" position="relative" bg="pine.900" color="fg.onDark" overflow="hidden" h={{ base: "88px", md: "112px" }}>
            {/* Faint stars, pinned top-right so they don't stretch with the page width. */}
            <Box position="absolute" top="0" right="0" w="180px" h="60px" aria-hidden="true">
                <svg viewBox="0 0 180 60" width="100%" height="100%">
                    <circle cx="40" cy="14" r="1" fill="var(--chakra-colors-pine-300)" />
                    <circle cx="88" cy="38" r="0.8" fill="var(--chakra-colors-pine-300)" opacity="0.6" />
                    <circle cx="166" cy="12" r="1" fill="var(--chakra-colors-pine-300)" />
                    <circle cx="128" cy="22" r="0.7" fill="var(--chakra-colors-pine-300)" opacity="0.5" />
                </svg>
            </Box>

            {/* Ridge: stretches across the full width along the bottom edge. */}
            <Box position="absolute" left="0" right="0" bottom="0" h={{ base: "40px", md: "52px" }} aria-hidden="true">
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" width="100%" height="100%">
                    <path
                        d="M30 40 L42 28 L50 32 L60 18 L68 24 L78 8 L86 16 L93 10 L100 14 L100 40 Z"
                        fill="var(--chakra-colors-pine-700)"
                    />
                    <path d="M0 40 L0 33 L18 29 L34 34 L52 27 L66 31 L80 26 L100 27 L100 40 Z" fill="#132219" />
                </svg>
            </Box>

            <Flex
                position="relative"
                maxW="fp.container"
                mx="auto"
                h="full"
                px={{ base: "4", md: "6" }}
                justify="space-between"
                align="flex-start"
            >
                <Box pt={{ base: "3", md: "5" }}>
                    <Text textStyle="eyebrow" color="ember.400" m="0">
                        Cairn
                    </Text>
                    <Flex align="baseline" gap="1.5" mt="0.5">
                        <Text
                            as="span"
                            textStyle="display-title"
                            fontSize={{ base: "30px", md: "2xl" }}
                            lineHeight="1.1"
                            data-testid="stone-balance"
                        >
                            {isLoading ? "…" : hasError ? "–" : total}
                        </Text>
                        <Text as="span" fontSize="xs" color="pine.100">
                            stones
                        </Text>
                    </Flex>
                    <Text fontSize={{ base: "12px", md: "xs" }} color="pine.100" opacity={0.85} mt="0.5" mb="0">
                        {hasError ? "Couldn't load your stones." : isLoading ? " " : nextLine(total, rewards)}
                    </Text>
                </Box>

                {/* Cairn stands on the ridge near the right edge. */}
                <Box
                    position="absolute"
                    right={{ base: "6", md: "10" }}
                    bottom={{ base: "6px", md: "10px" }}
                    w={{ base: "50px", md: "60px" }}
                    h={{ base: "65px", md: "78px" }}
                >
                    <CairnStack filled={isLoading || hasError ? 0 : filledStones} label={cairnLabel} />
                </Box>
            </Flex>
        </Box>
    );
};
