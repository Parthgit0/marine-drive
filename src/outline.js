// The outline of the ride area: a rectangle less two corners. Used by the ground, the horizon and its worker. The same numbers as BOXES in tools/build_map.py.
export const RIDE = [-3942.38, -1780.16, 4164.10, 3170.91], CUTS = [[-3942.38, -1780.16, -1933.08, 500.67], [388.03, 1668.90, 4164.10, 3170.91]];
/** Metres to the rim, below 0 outside. */
export const rimAt = (x, z) => { let d = Math.min(x - RIDE[0], RIDE[2] - x, z - RIDE[1], RIDE[3] - z); const [a, b] = CUTS; return Math.min(d, Math.max(x - a[2], z - a[3]), Math.max(b[0] - x, b[1] - z)); };
