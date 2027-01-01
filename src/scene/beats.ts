/** Lengths of the three pinned chapters, in hundredths of the viewport height. */
const OPEN = 330, HERO = 240, REST = 780;
/** The container starts down while the last orange panels are still lifting. */
const OVERLAP = 55;
const TOTAL = OPEN + HERO + REST;

export const STORY_VH = TOTAL + 100;
export const OPENING = [0, OPEN / TOTAL] as const;
export const LANDING = [(OPEN - OVERLAP) / TOTAL, (OPEN + HERO) / TOTAL] as const;
/** In viewport heights: where the hero ends and the curtain starts. */
export const HERO_END = (OPEN + HERO) / 100;
/** In viewport heights: how long the opening scene stays dark behind the menu. */
export const DARK_END = (OPEN * 0.47) / 100;
