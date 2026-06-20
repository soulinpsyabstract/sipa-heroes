// Hex grid math using axial coordinates (q, r)
// Flat-top hexagon orientation
// Pixel conversion:
//   x = size * (3/2 * q)
//   y = size * (sqrt(3)/2 * q + sqrt(3) * r)

export interface HexCoord {
  q: number;
  r: number;
}

const SQRT3 = Math.sqrt(3);

// ---------------------------------------------------------------------------
// Coordinate conversion
// ---------------------------------------------------------------------------

/** Convert axial hex coords to pixel center (flat-top hexes). */
export function hexToPixel(q: number, r: number, size: number): { x: number; y: number } {
  return {
    x: size * (1.5 * q),
    y: size * (SQRT3 / 2 * q + SQRT3 * r),
  };
}

/** Convert pixel position to nearest hex axial coords (flat-top). */
export function pixelToHex(x: number, y: number, size: number): HexCoord {
  const q = (2 / 3 * x) / size;
  const r = (-1 / 3 * x + SQRT3 / 3 * y) / size;
  return hexRound(q, r);
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

/** Round fractional axial coords to the nearest hex. */
function hexRound(q: number, r: number): HexCoord {
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  let rs = Math.round(s);

  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);

  if (dq > dr && dq > ds) {
    rq = -rr - rs;
  } else if (dr > ds) {
    rr = -rq - rs;
  }
  return { q: rq, r: rr };
}

/** Manhattan distance between two hex axial coords. */
export function hexDistance(a: HexCoord, b: HexCoord): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
}

// The six axial direction vectors for flat-top hexes.
const HEX_DIRECTIONS: HexCoord[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

/** Return all 6 immediate neighbors of a hex. */
export function hexNeighbors(hex: HexCoord): HexCoord[] {
  return HEX_DIRECTIONS.map((d) => ({ q: hex.q + d.q, r: hex.r + d.r }));
}

/** Return all hexes whose distance from center is <= range (inclusive of center). */
export function hexesInRange(center: HexCoord, range: number): HexCoord[] {
  const results: HexCoord[] = [];
  for (let q = -range; q <= range; q++) {
    const r1 = Math.max(-range, -q - range);
    const r2 = Math.min(range, -q + range);
    for (let r = r1; r <= r2; r++) {
      results.push({ q: center.q + q, r: center.r + r });
    }
  }
  return results;
}

/** Return the ring of hexes at exactly `radius` distance from center. */
export function hexRing(center: HexCoord, radius: number): HexCoord[] {
  if (radius === 0) return [{ ...center }];
  const results: HexCoord[] = [];
  // Start at the "bottom-left" corner of the ring and walk around
  let hex: HexCoord = {
    q: center.q + HEX_DIRECTIONS[4].q * radius,
    r: center.r + HEX_DIRECTIONS[4].r * radius,
  };
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < radius; j++) {
      results.push({ ...hex });
      hex = { q: hex.q + HEX_DIRECTIONS[i].q, r: hex.r + HEX_DIRECTIONS[i].r };
    }
  }
  return results;
}

/** Check if (q, r) is within map bounds [0, width) × [0, height). */
export function isValidHex(q: number, r: number, width: number, height: number): boolean {
  return q >= 0 && q < width && r >= 0 && r < height;
}

// ---------------------------------------------------------------------------
// A* pathfinding
// ---------------------------------------------------------------------------

/** Simple array-based min-heap keyed on f-score. */
class MinHeap {
  private heap: Array<{ key: string; f: number }> = [];

  push(key: string, f: number): void {
    this.heap.push({ key, f });
    this._bubbleUp(this.heap.length - 1);
  }

  pop(): { key: string; f: number } | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  get size(): number {
    return this.heap.length;
  }

  private _bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.heap[parent].f <= this.heap[i].f) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  private _sinkDown(i: number): void {
    const n = this.heap.length;
    for (;;) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.heap[l].f < this.heap[smallest].f) smallest = l;
      if (r < n && this.heap[r].f < this.heap[smallest].f) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

function hexKey(q: number, r: number): string {
  return `${q},${r}`;
}

/**
 * A* pathfinding on a hex grid.
 *
 * Returns an array of HexCoords from start to end (inclusive), or null if
 * no path exists.  `isPassable` is called for every candidate cell;
 * the end cell is always attempted even if normally impassable (so a unit
 * can walk up to an obstacle to attack it – callers that want strict
 * passability should check the destination themselves).
 */
export function findPath(
  start: HexCoord,
  end: HexCoord,
  mapWidth: number,
  mapHeight: number,
  isPassable: (q: number, r: number) => boolean,
): HexCoord[] | null {
  const startKey = hexKey(start.q, start.r);
  const endKey = hexKey(end.q, end.r);

  if (startKey === endKey) return [{ ...start }];

  const gScore: Record<string, number> = { [startKey]: 0 };
  const cameFrom: Record<string, string> = {};
  const open = new MinHeap();
  const inOpen = new Set<string>();

  open.push(startKey, hexDistance(start, end));
  inOpen.add(startKey);

  while (open.size > 0) {
    const current = open.pop()!;
    const curKey = current.key;
    inOpen.delete(curKey);

    if (curKey === endKey) {
      // Reconstruct path
      const path: HexCoord[] = [];
      let k: string | undefined = endKey;
      while (k !== undefined) {
        const [q, r] = k.split(',').map(Number);
        path.unshift({ q, r });
        k = cameFrom[k];
      }
      return path;
    }

    const [cq, cr] = curKey.split(',').map(Number);
    const curHex: HexCoord = { q: cq, r: cr };
    const curG = gScore[curKey] ?? Infinity;

    for (const neighbor of hexNeighbors(curHex)) {
      const { q: nq, r: nr } = neighbor;
      if (!isValidHex(nq, nr, mapWidth, mapHeight)) continue;

      const nKey = hexKey(nq, nr);
      // Allow movement into the destination even if it's blocked
      const passable = nKey === endKey || isPassable(nq, nr);
      if (!passable) continue;

      const tentativeG = curG + 1;
      if (tentativeG < (gScore[nKey] ?? Infinity)) {
        cameFrom[nKey] = curKey;
        gScore[nKey] = tentativeG;
        const f = tentativeG + hexDistance(neighbor, end);
        if (!inOpen.has(nKey)) {
          open.push(nKey, f);
          inOpen.add(nKey);
        }
      }
    }
  }

  return null; // No path found
}
