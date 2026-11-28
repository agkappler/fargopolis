import { getErrorMessage } from "@/helpers/Errors";
import RequestManager from "@/helpers/RequestManager";
import Quest from "@/models/Quest";
import { useAuth } from "@clerk/react";
import { Box, Flex, Text, chakra } from "@chakra-ui/react";
import { Pencil } from "lucide-react";
import { type FC, useEffect, useState } from "react";
import { ErrorMessage } from "../ui/ErrorMessage";
import { StoneIcon } from "./cairn/StoneIcon";

interface QuestCardProps {
    quest: Quest;
    /** Called after a tap successfully records a completion (lets the page re-fetch balance/history). */
    onComplete: () => void;
    onEdit?: () => void;
    /** In edit mode a tap opens the edit form instead of logging the task. */
    isEditing?: boolean;
    /** How many times this task was logged today; any count tints the tile and shows a check. */
    completedToday?: number;
}

const LOGGED_FLASH_MS = 900;
/** Soft pine wash for tiles already logged today: halfway between pine.100 and the raised card colour. */
const DONE_TODAY_BG = "color-mix(in srgb, var(--chakra-colors-pine-100) 50%, var(--chakra-colors-parchment-0))";

/** Compact tap-to-log tile for one task on the Gather tab. */
export const QuestCard: FC<QuestCardProps> = ({ quest, onComplete, onEdit, isEditing = false, completedToday = 0 }) => {
    const { getToken } = useAuth();
    const [isCompleting, setIsCompleting] = useState(false);
    const [justLogged, setJustLogged] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string>();

    useEffect(() => {
        if (!justLogged) return;
        const timer = setTimeout(() => setJustLogged(false), LOGGED_FLASH_MS);
        return () => clearTimeout(timer);
    }, [justLogged]);

    const handleComplete = async () => {
        if (!quest.active || isCompleting) {
            return;
        }
        setErrorMessage(undefined);
        setIsCompleting(true);
        try {
            await RequestManager.post("/completeQuest", { questId: quest.questId }, getToken);
            setJustLogged(true);
            onComplete();
        } catch (error: unknown) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setIsCompleting(false);
        }
    };

    const handleClick = () => {
        if (isEditing) {
            onEdit?.();
        } else {
            void handleComplete();
        }
    };

    const isDisabled = !isEditing && !quest.active;
    const doneToday = completedToday > 0 && !isEditing;
    const todayLabel = completedToday === 1 ? "Done today" : `Done ${completedToday} times today`;

    return (
        <Box display="flex" flexDir="column">
        <chakra.button
            type="button"
            flex="1"
            onClick={handleClick}
            aria-disabled={isDisabled || undefined}
            aria-busy={isCompleting || undefined}
            aria-label={isEditing ? `Edit ${quest.name}` : undefined}
            position="relative"
            display="flex"
            flexDir="column"
            justifyContent="space-between"
            alignItems="flex-start"
            gap="2"
            minH="62px"
            w="full"
            px="2.5"
            py="2"
            textAlign="start"
            bg={justLogged ? "pine.100" : doneToday ? DONE_TODAY_BG : "bg.raised"}
            border="1px solid"
            borderStyle={isEditing ? "dashed" : "solid"}
            borderColor={isEditing ? "border.strong" : "border"}
            borderTop="2px solid"
            borderTopColor="pine.500"
            borderRadius="md"
            cursor={isDisabled ? "default" : "pointer"}
            opacity={isCompleting ? 0.6 : quest.active ? 1 : 0.6}
            transition="background 200ms, box-shadow 200ms, transform 120ms"
            _hover={isDisabled ? undefined : { boxShadow: "sm" }}
            _active={isDisabled ? undefined : { transform: "scale(0.98)" }}
            _focusVisible={{ outline: "2px solid", outlineColor: "pine.500", outlineOffset: "2px" }}
        >
            <Flex w="full" justify="space-between" align="flex-start" gap="1.5">
                <Text as="span" fontSize={{ base: "14px", md: "xs" }} lineHeight="1.25" color="fg" pr={isEditing ? "5" : "0"}>
                    {quest.name}
                </Text>
                {doneToday && (
                    <Text as="span" fontSize="12px" color="brand" whiteSpace="nowrap" aria-label={todayLabel}>
                        ✓{completedToday > 1 ? ` ${completedToday}×` : ""}
                    </Text>
                )}
            </Flex>
            <Flex align="center" gap="1.5">
                <StoneIcon value={quest.pointValue} />
                <Text as="span" fontFamily="mono" fontSize="12px" lineHeight="1" color={isEditing ? "fg.subtle" : "brand"}>
                    +{quest.pointValue}
                </Text>
                {!quest.active && (
                    <Text as="span" textStyle="label" fontSize="10px" lineHeight="1" color="fg.muted" ml="1.5">
                        Archived
                    </Text>
                )}
            </Flex>
            {isEditing && (
                <Box position="absolute" top="2" right="2" color="fg.muted" aria-hidden="true">
                    <Pencil size={14} />
                </Box>
            )}
        </chakra.button>
        {errorMessage !== undefined && (
            <Box mt="1">
                <ErrorMessage errorMessage={errorMessage} />
            </Box>
        )}
        </Box>
    );
};
