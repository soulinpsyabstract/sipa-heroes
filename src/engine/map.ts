import {
  GameMap,
  MapTile,
  TerrainType,
  MapObject,
  MapObjectType,
  FactionType,
  ResourceType,
} from '../types';

// ---------------------------------------------------------------------------
// Seeded pseudo-random (LCG — reproducible, no Math.random)
// ---------------------------------------------------------------------------

function seededRandom(seed: number): () => number {
  let s = seed >>> 0; // force unsigned 32-bit
  return () => {
    s = ((s * 1664525 + 1013904223) >>> 0);
    return s / 0x100000000;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function randChoice<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

// ---------------------------------------------------------------------------
// Terrain helpers
// ---------------------------------------------------------------------------

const LAND_TERRAINS: TerrainType[] = ['grass', 'dirt', 'sand', 'snow', 'swamp', 'lava', 'wasteland', 'highlands'];
const FACTIONS: FactionType[] = ['castle', 'rampart', 'tower', 'inferno', 'necropolis', 'dungeon', 'stronghold', 'fortress'];
const RESOURCE_TYPES: ResourceType[] = ['gold', 'wood', 'ore', 'crystal', 'gem', 'mercury', 'sulfur'];

/** Map each zone (0=centre, 1=mid, 2=edge) to likely terrain types. */
const ZONE_TERRAINS: TerrainType[][] = [
  ['grass', 'grass', 'dirt', 'grass', 'highlands'],  // centre
  ['dirt', 'sand', 'grass', 'wasteland', 'swamp'],   // mid
  ['snow', 'lava', 'sand', 'wasteland', 'rock'],     // edge
];

function zoneFor(q: number, r: number, width: number, height: number): 0 | 1 | 2 {
  // Normalise to [-1, 1]
  const nx = (q / (width - 1)) * 2 - 1;
  const nr = (r / (height - 1)) * 2 - 1;
  const dist = Math.sqrt(nx * nx + nr * nr); // 0 = centre, ~1.41 = corner
  if (dist < 0.45) return 0;
  if (dist < 0.8) return 1;
  return 2;
}

/** Very simple noise: value noise by sampling from a seeded hash grid. */
function makeNoiseGrid(width: number, height: number, rng: () => number): number[][] {
  const grid: number[][] = [];
  for (let r = 0; r < height; r++) {
    grid[r] = [];
    for (let q = 0; q < width; q++) {
      grid[r][q] = rng();
    }
  }
  // One pass of box-blur smoothing (3×3)
  const smoothed: number[][] = [];
  for (let r = 0; r < height; r++) {
    smoothed[r] = [];
    for (let q = 0; q < width; q++) {
      let sum = 0;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dq = -1; dq <= 1; dq++) {
          const nr2 = r + dr;
          const nq = q + dq;
          if (nr2 >= 0 && nr2 < height && nq >= 0 && nq < width) {
            sum += grid[nr2][nq];
            count++;
          }
        }
      }
      smoothed[r][q] = sum / count;
    }
  }
  return smoothed;
}

// ---------------------------------------------------------------------------
// ID generator (simple counter, keyed by type)
// ---------------------------------------------------------------------------

class IdGen {
  private counters: Record<string, number> = {};
  next(prefix: string): string {
    if (this.counters[prefix] === undefined) this.counters[prefix] = 0;
    return `${prefix}_${this.counters[prefix]++}`;
  }
}

// ---------------------------------------------------------------------------
// generateMap
// ---------------------------------------------------------------------------

/**
 * Procedurally generate a hex-grid adventure map.
 *
 * Layout percentages (approximate):
 *   70% land   (grass/dirt/sand/snow/swamp/lava distributed by zone)
 *   15% water  (edges → continent feel)
 *   15% rock   (impassable obstacles)
 *
 * Objects placed:
 *   2 players, 2 towns each (faction chosen by seed)
 *   6–10 gold mines, 4–6 of each other resource mine
 *   8–12 neutral dwellings
 *   10–15 artifact pickups
 *   5–10 resource pickups
 */
export function generateMap(width: number, height: number, seed: number): GameMap {
  const rng = seededRandom(seed);
  const ids = new IdGen();

  // ---- 1. Generate base terrain grid ----
  const noise = makeNoiseGrid(width, height, rng);

  const tiles: MapTile[][] = [];
  for (let q = 0; q < width; q++) {
    tiles[q] = [];
    for (let r = 0; r < height; r++) {
      const n = noise[r][q];
      const zone = zoneFor(q, r, width, height);

      let terrain: TerrainType;
      let passable: boolean;

      if (n < 0.15) {
        // Water — more likely at edges
        terrain = zone === 2 ? 'water' : n < 0.07 ? 'water' : 'rock';
        passable = false;
      } else if (n > 0.85) {
        // Rock obstacles
        terrain = 'rock';
        passable = false;
      } else {
        // Land
        const zoneTile = ZONE_TERRAINS[zone];
        const idx = Math.floor(rng() * zoneTile.length);
        terrain = zoneTile[idx];
        passable = terrain !== 'rock' && terrain !== 'water';
      }

      tiles[q][r] = { q, r, terrain, passable, fogOfWar: true };
    }
  }

  // ---- 2. Cellular-automaton smoothing pass ----
  // A tile becomes rock/water if 5+ of its 6 neighbours are also impassable.
  for (let pass = 0; pass < 2; pass++) {
    for (let q = 0; q < width; q++) {
      for (let r = 0; r < height; r++) {
        const tile = tiles[q][r];
        const neighbors = getNeighborTiles(tiles, q, r, width, height);
        const impassableCount = neighbors.filter((t) => !t.passable).length;
        if (!tile.passable && impassableCount < 2) {
          // Isolated rock/water → convert to land for connectivity
          const zone = zoneFor(q, r, width, height);
          tile.terrain = randChoice(rng, ZONE_TERRAINS[zone]).replace('rock', 'dirt') as TerrainType;
          if (tile.terrain === 'rock' || tile.terrain === 'water') tile.terrain = 'dirt';
          tile.passable = true;
        } else if (tile.passable && impassableCount >= 5) {
          // Surrounded by impassable → become rock
          tile.terrain = 'rock';
          tile.passable = false;
        }
      }
    }
  }

  // ---- 3. Place towns & player starting positions ----
  // Player 0 in top-left quadrant, player 1 in bottom-right quadrant.
  const quadrantPadding = 2;
  const p0Regions: [number, number, number, number] = [
    quadrantPadding,
    Math.floor(width / 2) - 1,
    quadrantPadding,
    Math.floor(height / 2) - 1,
  ];
  const p1Regions: [number, number, number, number] = [
    Math.floor(width / 2),
    width - 1 - quadrantPadding,
    Math.floor(height / 2),
    height - 1 - quadrantPadding,
  ];

  const factionP0 = randChoice(rng, FACTIONS);
  const factionP1 = randChoice(rng, FACTIONS);

  // 2 towns per player
  placeTowns(tiles, ids, rng, 0, factionP0, 2, p0Regions, width, height);
  placeTowns(tiles, ids, rng, 1, factionP1, 2, p1Regions, width, height);

  // ---- 4. Place resource mines ----
  const goldCount = randInt(rng, 6, 10);
  const otherMineCount = randInt(rng, 4, 6);

  placeMines(tiles, ids, rng, 'gold', goldCount, width, height);
  for (const res of (['wood', 'ore', 'crystal', 'gem', 'mercury', 'sulfur'] as ResourceType[])) {
    placeMines(tiles, ids, rng, res, otherMineCount, width, height);
  }

  // ---- 5. Place neutral dwellings ----
  const dwellingCount = randInt(rng, 8, 12);
  placeObjects(tiles, ids, rng, 'dwelling', dwellingCount, width, height, () => ({
    faction: randChoice(rng, FACTIONS),
    tier: randInt(rng, 1, 4),
  }));

  // ---- 6. Place artifacts ----
  const artifactCount = randInt(rng, 10, 15);
  placeObjects(tiles, ids, rng, 'artifact', artifactCount, width, height, (i) => ({
    artifactId: `artifact_${i}`,
  }));

  // ---- 7. Place resource pickups ----
  const resourcePickupCount = randInt(rng, 5, 10);
  placeObjects(tiles, ids, rng, 'resource', resourcePickupCount, width, height, () => ({
    resourceType: randChoice(rng, RESOURCE_TYPES),
    amount: randInt(rng, 1, 5) * 100,
  }));

  return { width, height, tiles, seed };
}

// ---------------------------------------------------------------------------
// Placement helpers
// ---------------------------------------------------------------------------

function getNeighborTiles(tiles: MapTile[][], q: number, r: number, width: number, height: number): MapTile[] {
  const dirs = [
    [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1],
  ];
  const result: MapTile[] = [];
  for (const [dq, dr] of dirs) {
    const nq = q + dq;
    const nr = r + dr;
    if (nq >= 0 && nq < width && nr >= 0 && nr < height) {
      result.push(tiles[nq][nr]);
    }
  }
  return result;
}

function findPassableTile(
  tiles: MapTile[][],
  rng: () => number,
  qMin: number,
  qMax: number,
  rMin: number,
  rMax: number,
  maxAttempts = 200,
): MapTile | null {
  for (let i = 0; i < maxAttempts; i++) {
    const q = randInt(rng, qMin, qMax);
    const r = randInt(rng, rMin, rMax);
    const tile = tiles[q]?.[r];
    if (tile && tile.passable && !tile.object) return tile;
  }
  return null;
}

function placeTowns(
  tiles: MapTile[][],
  ids: IdGen,
  rng: () => number,
  ownerId: number,
  faction: FactionType,
  count: number,
  region: [number, number, number, number],
  width: number,
  height: number,
): void {
  const [qMin, qMax, rMin, rMax] = region;
  for (let i = 0; i < count; i++) {
    const tile = findPassableTile(tiles, rng, qMin, qMax, rMin, rMax);
    if (!tile) continue;
    const townId = ids.next('town');
    tile.object = {
      type: 'town',
      id: townId,
      ownerId,
      data: { faction, name: `Town ${townId}` },
    };
  }
}

function placeMines(
  tiles: MapTile[][],
  ids: IdGen,
  rng: () => number,
  resourceType: ResourceType,
  count: number,
  width: number,
  height: number,
): void {
  for (let i = 0; i < count; i++) {
    const tile = findPassableTile(tiles, rng, 0, width - 1, 0, height - 1);
    if (!tile) continue;
    tile.object = {
      type: 'mine',
      id: ids.next('mine'),
      data: { resourceType, incomePerDay: resourceType === 'gold' ? 1000 : 1 },
    };
  }
}

function placeObjects(
  tiles: MapTile[][],
  ids: IdGen,
  rng: () => number,
  type: MapObjectType,
  count: number,
  width: number,
  height: number,
  dataFn: (index: number) => Record<string, unknown>,
): void {
  for (let i = 0; i < count; i++) {
    const tile = findPassableTile(tiles, rng, 0, width - 1, 0, height - 1);
    if (!tile) continue;
    tile.object = {
      type,
      id: ids.next(type),
      data: dataFn(i),
    };
  }
}

// ---------------------------------------------------------------------------
// Fog of war
// ---------------------------------------------------------------------------

/**
 * Reveal all tiles within `visionRange` hexes of the hero position.
 * Returns an updated (immutable-style) copy of the map.
 */
export function revealTiles(
  map: GameMap,
  heroQ: number,
  heroR: number,
  visionRange = 5,
): GameMap {
  const tiles = map.tiles.map((row) => row.map((t) => ({ ...t })));

  for (let dq = -visionRange; dq <= visionRange; dq++) {
    for (let dr = Math.max(-visionRange, -dq - visionRange); dr <= Math.min(visionRange, -dq + visionRange); dr++) {
      const q = heroQ + dq;
      const r = heroR + dr;
      if (r >= 0 && r < map.height && q >= 0 && q < map.width) {
        tiles[q][r].fogOfWar = false;
      }
    }
  }

  return { ...map, tiles };
}

/**
 * Return all map objects that are currently visible (not under fog).
 */
export function getVisibleObjects(map: GameMap): MapObject[] {
  const objects: MapObject[] = [];
  for (let r = 0; r < map.height; r++) {
    for (let q = 0; q < map.width; q++) {
      const tile = map.tiles[q][r];
      if (!tile.fogOfWar && tile.object) {
        objects.push(tile.object);
      }
    }
  }
  return objects;
}
