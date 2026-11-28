import { Box, chakra, defineRecipe } from "@chakra-ui/react";
import { Pencil } from "lucide-react";
import { type FC } from "react";

/** Soft pine wash for tasks already logged today: halfway between pine.100 and the raised card colour. */
const DONE_TODAY_BG = "color-mix(in srgb, var(--chakra-colors-pine-100) 50%, var(--chakra-colors-parchment-0))";

/**
 * Shared look for Cairn's task and reward tiles: raised card with a pine top rule.
 * Variants cover layout (`kind`), background state (`tone`), and edit/tap/archived behaviour.
 */
export const questTileRecipe = defineRecipe({
    base: {
        position: "relative",
        w: "full",
        textAlign: "start",
        bg: "bg.raised",
        border: "1px solid",
        borderColor: "border",
        borderTop: "2px solid",
        borderTopColor: "pine.500",
        borderRadius: "md",
        transition: "background 200ms, box-shadow 200ms, transform 120ms",
        _focusVisible: { outline: "2px solid", outlineColor: "pine.500", outlineOffset: "2px" },
    },
    variants: {
        kind: {
            task: {
                display: "flex",
                flexDir: "column",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "2",
                minH: "62px",
                px: "2.5",
                py: "2",
            },
            reward: { display: "block", px: "3", py: "2.5" },
        },
        tone: {
            plain: {},
            doneToday: { bg: DONE_TODAY_BG },
            justLogged: { bg: "pine.100" },
        },
        /** Edit mode: dashed sides (the pine top rule stays solid) and the whole tile opens its form. */
        editing: {
            true: { borderStyle: "dashed", borderColor: "border.strong", borderTopStyle: "solid", borderTopColor: "pine.500" },
        },
        tappable: {
            true: { cursor: "pointer", _hover: { boxShadow: "sm" }, _active: { transform: "scale(0.98)" } },
        },
        /** Archived or mid-request. */
        dimmed: {
            true: { opacity: 0.6 },
        },
    },
    defaultVariants: { kind: "task", tone: "plain" },
});

/** Tile rendered as a button (tap to log, or tap to edit). */
export const QuestTileButton = chakra("button", questTileRecipe);
/** Tile rendered as a plain container (rewards outside edit mode, which hold their own Claim button). */
export const QuestTileBox = chakra("div", questTileRecipe);

/** Pencil marker in a tile's top-right corner while in edit mode. */
export const TileEditMarker: FC = () => (
    <Box position="absolute" top="2" right="2" color="fg.muted" aria-hidden="true">
        <Pencil size={14} />
    </Box>
);
