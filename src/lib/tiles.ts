/** Result grid for "Go again": one band of tiles per release, joined to its tab. */
export const TILE = { size: 15, pitch: 18.4, cols: 12, rows: 4 };
export const BAND = { x: 158, y: 14, pitch: 94 };

/** The weakness found in release 2.5 and checked again in 2.6: [column, row]. */
export const BAD: [number, number][] = [[7, 1], [8, 1], [8, 2]];

const noise = (n: number) => {
  const v = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return v - Math.floor(v);
};

export interface Tile { x: number; y: number; shade: number; blink: boolean; bad: boolean }

/** Columns of tiles for one band, so a scan can light them in order. */
export function bandColumns(band: number): Tile[][] {
  return Array.from({ length: TILE.cols }, (_, c) =>
    Array.from({ length: TILE.rows }, (_, r) => {
      const n = noise(band * 101 + c * 17 + r * 5);
      return {
        x: BAND.x + c * TILE.pitch,
        y: BAND.y + band * BAND.pitch + r * TILE.pitch,
        shade: 0.42 + Math.floor(n * 4) * 0.13,
        blink: noise(band * 37 + c * 7 + r * 29) > 0.45,
        bad: BAD.some(([bc, br]) => bc === c && br === r),
      };
    }),
  );
}
