import { type FC } from "react";

// [width, height] of the stone per value tier, in a 22x14 box: a pebble for small tasks, a rock for big ones.
const TIERS: { min: number; size: [number, number] }[] = [
    { min: 500, size: [22, 13] },
    { min: 100, size: [18, 11] },
    { min: 20, size: [14, 9] },
    { min: 0, size: [10, 7] },
];

/** Small stone glyph sized by how many stones a task is worth. */
export const StoneIcon: FC<{ value: number }> = ({ value }) => {
    const [w, h] = (TIERS.find((t) => value >= t.min) ?? TIERS[TIERS.length - 1]).size;
    return (
        // Sized to the stone itself so it lines up with the tile's left edge instead of floating in a fixed box.
        // Tight box (stone + 1 for the stroke) so a flex row can centre it against the number.
        <svg width={w + 1} height={h + 1} viewBox={`0 0 ${w + 1} ${h + 1}`} aria-hidden="true" data-stone-width={w}>
            <ellipse
                cx={(w + 1) / 2}
                cy={(h + 1) / 2}
                rx={w / 2}
                ry={h / 2}
                fill="var(--chakra-colors-stone-200)"
                stroke="var(--chakra-colors-ink-500)"
                strokeWidth="1"
            />
        </svg>
    );
};
