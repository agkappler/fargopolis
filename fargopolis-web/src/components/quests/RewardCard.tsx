import { getErrorMessage } from "@/helpers/Errors";
import RequestManager from "@/helpers/RequestManager";
import QuestReward from "@/models/QuestReward";
import { useAuth } from "@clerk/react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { Pencil } from "lucide-react";
import { type FC, useState } from "react";
import { ErrorMessage } from "../ui/ErrorMessage";

interface RewardCardProps {
    reward: QuestReward;
    balance: number;
    /** Called after a successful redemption (lets the page re-fetch balance/history). */
    onRedeem: () => void;
    onEdit?: () => void;
    /** In edit mode the whole card opens the edit form and Claim is hidden. */
    isEditing?: boolean;
}

/** One reward on the Stack tab: Claim when affordable, otherwise progress toward its cost. */
export const RewardCard: FC<RewardCardProps> = ({ reward, balance, onRedeem, onEdit, isEditing = false }) => {
    const { getToken } = useAuth();
    const [isRedeeming, setIsRedeeming] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string>();
    const canAfford = balance >= reward.pointCost;
    const canRedeem = canAfford && reward.active;
    const percent = reward.pointCost > 0 ? Math.min(100, Math.max(0, Math.round((balance / reward.pointCost) * 100))) : 100;

    const handleRedeem = async () => {
        setErrorMessage(undefined);
        setIsRedeeming(true);
        try {
            await RequestManager.post("/redeemQuestReward", { rewardId: reward.rewardId }, getToken);
            onRedeem();
        } catch (error: unknown) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setIsRedeeming(false);
        }
    };

    return (
        <Box
            as={isEditing ? "button" : "div"}
            {...(isEditing ? { type: "button", onClick: onEdit, "aria-label": `Edit ${reward.name}` } : {})}
            position="relative"
            display="block"
            w="full"
            textAlign="start"
            px="3"
            py="2.5"
            bg="bg.raised"
            border="1px solid"
            borderStyle={isEditing ? "dashed" : "solid"}
            borderColor={isEditing ? "border.strong" : "border"}
            borderTop="2px solid"
            borderTopColor="pine.500"
            borderRadius="md"
            opacity={reward.active ? 1 : 0.6}
            cursor={isEditing ? "pointer" : "default"}
            _focusVisible={{ outline: "2px solid", outlineColor: "pine.500", outlineOffset: "2px" }}
        >
            <Flex justify="space-between" align="baseline" gap="3" pr={isEditing ? "5" : "0"}>
                <Text as="span" fontSize="xs" color="fg">
                    {reward.name}
                </Text>
                <Text as="span" fontFamily="mono" fontSize="12px" color="fg.muted" flexShrink="0">
                    {reward.pointCost} stones
                </Text>
            </Flex>

            {!reward.active ? (
                <Text textStyle="label" fontSize="10px" color="fg.muted" mt="1.5" mb="0">
                    Archived
                </Text>
            ) : canRedeem && !isEditing ? (
                <Button
                    variant="primary"
                    w="full"
                    mt="2"
                    py="1.5"
                    fontSize="13px"
                    justifyContent="center"
                    loading={isRedeeming}
                    onClick={handleRedeem}
                >
                    Claim
                </Button>
            ) : (
                <Flex align="center" gap="2" mt="2.5">
                    <Box flex="1" h="4px" bg="stone.100" borderRadius="full" overflow="hidden">
                        <Box h="full" w={`${percent}%`} bg="pine.500" borderRadius="full" />
                    </Box>
                    <Text as="span" fontSize="12px" color="fg.muted" flexShrink="0">
                        {canAfford ? "Ready" : `${reward.pointCost - balance} to go`}
                    </Text>
                </Flex>
            )}

            {isEditing && (
                <Box position="absolute" top="2.5" right="2.5" color="fg.muted" aria-hidden="true">
                    <Pencil size={14} />
                </Box>
            )}
            <ErrorMessage errorMessage={errorMessage} />
        </Box>
    );
};
