import { CAIRN_STONES } from "@/helpers/CairnProgress";
import { type FC } from "react";

// Bottom-to-top stone shapes (viewBox units): widths, heights, and a small sideways jitter
// so the stack reads as hand-placed rocks rather than a neat pyramid.
const WIDTHS = [34, 29, 25, 21, 17, 13, 10];
const HEIGHTS = [10, 9, 8, 8, 7, 6, 5];
const OFFSETS = [0, 2, -2, 1, -1, 1, 0];
const TONES = ["stone-400", "stone-300", "stone-200", "stone-300", "stone-100", "stone-200", "stone-50"];

const VIEW_W = 40;
const VIEW_H = 52;

interface CairnStackProps {
    /** Solid stones, 0..CAIRN_STONES; the rest are drawn as dashed outlines. */
    filled: number;
    label: string;
}

/** A stacked-stone cairn: solid stones show progress, dashed outlines show what's left. */
export const CairnStack: FC<CairnStackProps> = ({ filled, label }) => {
    let y = VIEW_H - 1;
    const stones = WIDTHS.slice(0, CAIRN_STONES).map((w, i) => {
        const h = HEIGHTS[i];
        y -= h - 1; // overlap each stone by 1 unit so they sit on one another
        const solid = i < filled;
        return (
            <ellipse
                key={i}
                data-solid={solid || undefined}
                cx={VIEW_W / 2 + OFFSETS[i]}
                cy={y + h / 2}
                rx={w / 2}
                ry={h / 2}
                fill={solid ? `var(--chakra-colors-${TONES[i]})` : "none"}
                stroke={solid ? "#132219" : "var(--chakra-colors-pine-100)"}
                strokeOpacity={solid ? 1 : 0.6}
                strokeWidth={1}
                strokeDasharray={solid ? undefined : "2 2"}
            />
        );
    });

    return (
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} width="100%" height="100%" role="img" aria-label={label}>
            {stones}
        </svg>
    );
};
