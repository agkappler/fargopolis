import { CairnHeader } from "@/components/quests/cairn/CairnHeader";
import { QuestCard } from "@/components/quests/QuestCard";
import { QuestForm } from "@/components/quests/QuestForm";
import { QuestHistoryList } from "@/components/quests/QuestHistoryList";
import { RewardCard } from "@/components/quests/RewardCard";
import { RewardForm } from "@/components/quests/RewardForm";
import { ErrorWrapper } from "@/components/ui/ErrorWrapper";
import { LoadingWrapper } from "@/components/ui/LoadingWrapper";
import { MOBILE_BREAK } from "@/constants/Media";
import { readCachedQuests, writeCachedQuests } from "@/helpers/QuestCache";
import { sortQuestsByPointValue } from "@/helpers/QuestSort";
import { completionsToday } from "@/helpers/QuestToday";
import RequestManager from "@/helpers/RequestManager";
import Quest from "@/models/Quest";
import QuestLedgerEntry from "@/models/QuestLedgerEntry";
import QuestReward from "@/models/QuestReward";
import { useAuth } from "@clerk/react";
import { Box, Button, Flex, Grid, Switch, Tabs, Text, useMediaQuery } from "@chakra-ui/react";
import { Pencil } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import useSWR from "swr";

type CairnSection = "gather" | "stack" | "history";

const SECTION_LABELS: Record<CairnSection, string> = {
    gather: "Gather",
    stack: "Stack",
    history: "History",
};

/** Full-width dashed "add" row that closes out the Gather grid and the Stack list. */
const AddRow = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <Button
        variant="addCard"
        gridColumn="1 / -1"
        h="auto"
        minH="0"
        py="2"
        flexDir="row"
        fontSize="13px"
        boxShadow="none"
        bg="transparent"
        onClick={onClick}
    >
        {label}
    </Button>
);

const SectionLabel = ({ children }: { children: ReactNode }) => (
    <Text textStyle="label" color="fg.muted" mb="2">
        {children}
    </Text>
);

export function QuestsPage() {
    const { getToken, isLoaded, isSignedIn, userId } = useAuth();
    const [isMobile] = useMediaQuery([`(max-width: ${MOBILE_BREAK})`], { fallback: [false] });

    const [isQuestFormOpen, setIsQuestFormOpen] = useState(false);
    const [selectedQuest, setSelectedQuest] = useState<Quest>();
    const [isRewardFormOpen, setIsRewardFormOpen] = useState(false);
    const [selectedReward, setSelectedReward] = useState<QuestReward>();
    const [isEditing, setIsEditing] = useState(false);
    const [showArchived, setShowArchived] = useState(false);
    const [activeSection, setActiveSection] = useState<CairnSection>("gather");

    const canFetch = isLoaded && isSignedIn;
    // Archived catalog items/rewards are otherwise invisible once hidden from the active list
    // (quest-catalog/quest-rewards specs) -- this toggle is the only way to find and un-archive one.
    const questsUrl = showArchived ? "/quests?includeInactive=true" : "/quests";
    const rewardsUrl = showArchived ? "/questRewards?includeInactive=true" : "/questRewards";

    // Quests are persisted per signed-in user + URL so a cold open can render the last-known list
    // while revalidating. Nothing is read or shown until Clerk has loaded and a user is signed in.
    const questsUserId = canFetch && userId ? userId : null;
    const persistedQuests = useMemo(
        () => (questsUserId ? readCachedQuests(questsUserId, questsUrl) : undefined),
        [questsUserId, questsUrl],
    );

    // userId is part of the SWR key so SWR's in-memory cache is per user, too.
    const questsKey: [string, string] | null = questsUserId ? [questsUrl, questsUserId] : null;
    const {
        data: swrQuests,
        error: questsError,
        isLoading: isLoadingQuests,
        mutate: mutateQuests,
    } = useSWR(
        questsKey,
        async ([url, uid]: [string, string]) => {
            const result = await RequestManager.get<Quest[]>(url, getToken);
            // Persist only real successful responses.
            if (Array.isArray(result)) writeCachedQuests(uid, url, result);
            return result;
        },
        { fallbackData: persistedQuests, revalidateOnMount: true },
    );
    // Never show quests without a signed-in user: guards sign-out / not-yet-loaded auth.
    const quests = questsUserId ? (swrQuests ?? persistedQuests) : undefined;
    // Spinner only when there is nothing for this exact user+URL (no SWR cache, no persisted copy).
    const showQuestsSpinner = isLoadingQuests && quests === undefined;
    const sortedQuests = useMemo(() => (quests ? sortQuestsByPointValue(quests) : []), [quests]);

    const {
        data: balance,
        error: balanceError,
        isLoading: isLoadingBalance,
        mutate: mutateBalance,
    } = useSWR(
        canFetch ? "/questBalance" : null,
        () => RequestManager.get<{ total: number }>("/questBalance", getToken),
    );

    const {
        data: rewards,
        error: rewardsError,
        isLoading: isLoadingRewards,
        mutate: mutateRewards,
    } = useSWR(
        canFetch ? rewardsUrl : null,
        () => RequestManager.get<QuestReward[]>(rewardsUrl, getToken),
    );
    const sortedRewards = useMemo(
        () => (rewards ? [...rewards].sort((a, b) => a.pointCost - b.pointCost) : []),
        [rewards],
    );

    const {
        data: history,
        error: historyError,
        isLoading: isLoadingHistory,
        mutate: mutateHistory,
    } = useSWR(
        canFetch ? "/questHistory" : null,
        () => RequestManager.get<QuestLedgerEntry[]>("/questHistory", getToken),
    );

    const todayCounts = useMemo(() => completionsToday(history), [history]);

    const refreshAfterPointsActivity = () => {
        mutateBalance();
        mutateHistory();
    };

    const onQuestFormClose = () => {
        setIsQuestFormOpen(false);
        setSelectedQuest(undefined);
    };

    const onRewardFormClose = () => {
        setIsRewardFormOpen(false);
        setSelectedReward(undefined);
    };

    const toggleEditing = () => {
        // Leaving edit mode also drops archived items back out of view.
        if (isEditing) setShowArchived(false);
        setIsEditing(!isEditing);
    };

    const balanceTotal = balance?.total ?? 0;

    const editToggle = (
        <Button
            variant="ghost"
            onClick={toggleEditing}
            aria-pressed={isEditing}
            aria-label={isEditing ? "Done editing" : "Edit tasks and rewards"}
            color={isEditing ? "brand" : "fg.muted"}
            fontSize="13px"
            px="2"
            minW="12"
            justifyContent="center"
        >
            {isEditing ? "Done" : <Pencil size={17} />}
        </Button>
    );

    const archivedSwitch = (
        <Switch.Root size="sm" checked={showArchived} onCheckedChange={(details) => setShowArchived(details.checked)}>
            <Switch.HiddenInput />
            <Switch.Control>
                <Switch.Thumb />
            </Switch.Control>
            <Switch.Label textStyle="label" color="fg.muted">
                Show archived
            </Switch.Label>
        </Switch.Root>
    );

    const gather = (
        <LoadingWrapper isLoading={showQuestsSpinner}>
            <ErrorWrapper error={questsError} errorMessage="Failed to load tasks.">
                <Grid templateColumns={{ base: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }} gap="1.5">
                    {sortedQuests.map((quest) => (
                        <QuestCard
                            key={quest.questId}
                            quest={quest}
                            isEditing={isEditing}
                            completedToday={todayCounts.get(quest.questId) ?? 0}
                            onComplete={refreshAfterPointsActivity}
                            onEdit={() => {
                                setSelectedQuest(quest);
                                setIsQuestFormOpen(true);
                            }}
                        />
                    ))}
                    <AddRow label="New task" onClick={() => setIsQuestFormOpen(true)} />
                </Grid>
            </ErrorWrapper>
        </LoadingWrapper>
    );

    const stack = (
        <LoadingWrapper isLoading={isLoadingRewards}>
            <ErrorWrapper error={rewardsError} errorMessage="Failed to load rewards.">
                <Flex direction="column" gap="1.5">
                    {sortedRewards.map((reward) => (
                        <RewardCard
                            key={reward.rewardId}
                            reward={reward}
                            balance={balanceTotal}
                            isEditing={isEditing}
                            onRedeem={refreshAfterPointsActivity}
                            onEdit={() => {
                                setSelectedReward(reward);
                                setIsRewardFormOpen(true);
                            }}
                        />
                    ))}
                    <AddRow label="New reward" onClick={() => setIsRewardFormOpen(true)} />
                </Flex>
            </ErrorWrapper>
        </LoadingWrapper>
    );

    const historySection = (
        <LoadingWrapper isLoading={isLoadingHistory}>
            <ErrorWrapper error={historyError} errorMessage="Failed to load history.">
                <QuestHistoryList history={history ?? []} />
            </ErrorWrapper>
        </LoadingWrapper>
    );

    return (
        <>
            <CairnHeader
                balance={balance?.total}
                rewards={rewards}
                isLoading={isLoadingBalance}
                hasError={balanceError !== undefined}
            />

            <Box maxW="fp.container" mx="auto" w="full" px={{ base: "3", md: "6" }} pb="8">
                {isMobile ? (
                    <>
                        <Flex align="stretch" borderBottom="1px solid" borderBottomColor="border">
                            <Tabs.Root
                                value={activeSection}
                                onValueChange={(details) => setActiveSection(details.value as CairnSection)}
                                fitted
                                flex="1"
                            >
                                <Tabs.List borderBottom="none">
                                    {(Object.keys(SECTION_LABELS) as CairnSection[]).map((section) => (
                                        <Tabs.Trigger
                                            key={section}
                                            value={section}
                                            fontSize="sm"
                                            color="fg.muted"
                                            _selected={{ color: "fg", "--indicator-color": "colors.pine.500" }}
                                        >
                                            {SECTION_LABELS[section]}
                                        </Tabs.Trigger>
                                    ))}
                                </Tabs.List>
                            </Tabs.Root>
                            <Box visibility={activeSection === "history" ? "hidden" : "visible"} display="flex" alignItems="center">
                                {editToggle}
                            </Box>
                        </Flex>
                        {isEditing && activeSection !== "history" && (
                            <Flex justify="space-between" align="center" pt="2.5" gap="3">
                                <Text fontSize="12px" color="fg.muted" m="0">
                                    Tap an item to edit it.
                                </Text>
                                {archivedSwitch}
                            </Flex>
                        )}
                        <Box pt="3">
                            {activeSection === "gather" && gather}
                            {activeSection === "stack" && stack}
                            {activeSection === "history" && historySection}
                        </Box>
                    </>
                ) : (
                    <>
                        <Flex justify="flex-end" align="center" gap="4" py="2" minH="11">
                            {isEditing && (
                                <Text fontSize="12px" color="fg.muted" m="0" mr="auto">
                                    Click a task or reward to edit it.
                                </Text>
                            )}
                            {isEditing && archivedSwitch}
                            {editToggle}
                        </Flex>
                        <Grid templateColumns={{ base: "minmax(0, 1fr)", md: "minmax(0, 3fr) minmax(0, 2fr)" }} gap={{ base: "6", md: "8" }}>
                            <Box>
                                <SectionLabel>{SECTION_LABELS.gather}</SectionLabel>
                                {gather}
                            </Box>
                            <Flex direction="column" gap="6">
                                <Box>
                                    <SectionLabel>{SECTION_LABELS.stack}</SectionLabel>
                                    {stack}
                                </Box>
                                <Box>
                                    <SectionLabel>{SECTION_LABELS.history}</SectionLabel>
                                    {historySection}
                                </Box>
                            </Flex>
                        </Grid>
                    </>
                )}
            </Box>

            <QuestForm isOpen={isQuestFormOpen} onClose={onQuestFormClose} quest={selectedQuest} updateQuests={mutateQuests} />
            <RewardForm isOpen={isRewardFormOpen} onClose={onRewardFormClose} reward={selectedReward} updateRewards={mutateRewards} />
        </>
    );
}
