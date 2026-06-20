import { create } from 'zustand';
import {
  GameState,
  GamePhase,
  Player,
  Hero,
  Town,
  Resources,
  HeroStats,
  FactionType,
  ArmySlot,
  BuildingId,
} from '../types';
import { generateMap, revealTiles } from '../engine/map';
import { initCombat } from '../engine/combat';
import { findPath } from '../engine/hex';

// ─── helpers ──────────────────────────────────────────────────────────────────

const STARTING_RESOURCES = (): Resources => ({
  gold: 2000, wood: 10, ore: 10, crystal: 0, gem: 0, mercury: 0, sulfur: 0,
});

const PLAYER_COLORS = ['#e00', '#00e', '#0a0', '#a0a', '#fa0', '#0aa', '#aaa', '#f8f'];

/** Faction → tier-1 creature id */
const FACTION_TIER1: Record<FactionType, string> = {
  castle:     'pikeman',
  rampart:    'centaur',
  tower:      'gremlin',
  inferno:    'imp',
  necropolis: 'skeleton',
  dungeon:    'troglodyte',
  stronghold: 'goblin',
  fortress:   'gnoll',
  conflux:    'pixie',
};

const FACTIONS: FactionType[] = [
  'castle', 'rampart', 'tower', 'inferno', 'necropolis',
  'dungeon', 'stronghold', 'fortress', 'conflux',
];

function makeid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function canAfford(resources: Resources, cost: Partial<Resources>): boolean {
  return (Object.keys(cost) as (keyof Resources)[]).every(
    (k) => (resources[k] ?? 0) >= (cost[k] ?? 0),
  );
}

function subtractResources(resources: Resources, cost: Partial<Resources>): Resources {
  const r = { ...resources };
  (Object.keys(cost) as (keyof Resources)[]).forEach((k) => {
    r[k] = Math.max(0, (r[k] ?? 0) - (cost[k] ?? 0));
  });
  return r;
}

function addResources(resources: Resources, amount: Partial<Resources>): Resources {
  const r = { ...resources };
  (Object.keys(amount) as (keyof Resources)[]).forEach((k) => {
    r[k] = (r[k] ?? 0) + (amount[k] ?? 0);
  });
  return r;
}

// ─── building costs ───────────────────────────────────────────────────────────

const BUILDING_COST: Partial<Record<BuildingId, Partial<Resources>>> = {
  town_hall:        { gold: 500, wood: 2, ore: 2 },
  city_hall:        { gold: 2000, wood: 6, ore: 6 },
  capitol:          { gold: 5000, wood: 10, ore: 10 },
  fort:             { gold: 2000, wood: 5, ore: 5 },
  citadel:          { gold: 3000, wood: 5, ore: 5 },
  castle_building:  { gold: 5000, wood: 10, ore: 10 },
  tavern:           { gold: 500, wood: 5 },
  blacksmith:       { gold: 1000, wood: 5, ore: 5 },
  marketplace:      { gold: 500, wood: 10 },
  resource_silo:    { gold: 5000, wood: 5, ore: 5 },
  mage_guild_1:     { gold: 2000, wood: 5, ore: 5 },
  mage_guild_2:     { gold: 1000, crystal: 5, gem: 5 },
  mage_guild_3:     { gold: 1000, mercury: 5 },
  mage_guild_4:     { gold: 1000, sulfur: 5 },
  mage_guild_5:     { gold: 1000, crystal: 5, gem: 5, mercury: 5, sulfur: 5 },
  dwelling_1:       { gold: 200, wood: 2, ore: 2 },
  dwelling_2:       { gold: 1000, wood: 5, ore: 5 },
  dwelling_3:       { gold: 2000, wood: 5, ore: 5 },
  dwelling_4:       { gold: 3000, crystal: 5 },
  dwelling_5:       { gold: 5000, gem: 5 },
  dwelling_6:       { gold: 8000, mercury: 5 },
  dwelling_7:       { gold: 12000, sulfur: 5 },
  dwelling_1u:      { gold: 500, wood: 5 },
  dwelling_2u:      { gold: 1500, wood: 5, ore: 5 },
  dwelling_3u:      { gold: 3000, wood: 5, ore: 5 },
  dwelling_4u:      { gold: 4000, crystal: 5 },
  dwelling_5u:      { gold: 7000, gem: 5 },
  dwelling_6u:      { gold: 10000, mercury: 5 },
  dwelling_7u:      { gold: 15000, sulfur: 5 },
};

// ─── hero factory ─────────────────────────────────────────────────────────────

function createHero(playerId: number, faction: FactionType, q: number, r: number): Hero {
  const tier1 = FACTION_TIER1[faction] ?? 'pikeman';
  const army: ArmySlot[] = [
    { creatureId: tier1, count: 10 },
    ...Array(6).fill(null).map(() => ({ creatureId: null, count: 0 })),
  ];

  return {
    id: makeid('hero'),
    name: `Hero ${playerId + 1}`,
    faction,
    heroClass: 'knight',
    portrait: '🧝',
    stats: { attack: 2, defense: 2, spellPower: 1, knowledge: 1 },
    skills: {},
    spellbook: [],
    army,
    mana: 10,
    experience: 0,
    level: 1,
    movement: 10,
    movementLeft: 10,
    // hex stored via map tile; also mirror here for convenience
    hex: { q, r },
    ownerId: playerId,
  } as Hero & { hex: { q: number; r: number }; ownerId: number };
}

// ─── town factory ─────────────────────────────────────────────────────────────

function createTown(playerId: number, faction: FactionType): Town {
  return {
    id: makeid('town'),
    name: `Town ${playerId + 1}`,
    faction,
    ownerId: playerId,
    buildings: new Set<BuildingId>(['town_hall', 'fort', 'tavern', 'dwelling_1']),
    garrison: Array(7).fill(null).map(() => ({ creatureId: null, count: 0 })),
    mageGuildLevel: 0,
    availableSpells: [],
  };
}

// ─── store interface ──────────────────────────────────────────────────────────

interface GameStore extends GameState {
  startNewGame: (playerNames: string[], mapSize: 36 | 72 | 108, seed?: number) => void;
  endTurn: () => void;
  selectHero: (heroId: string | null) => void;
  selectTown: (townId: string | null) => void;
  moveHeroTo: (heroId: string, q: number, r: number) => void;
  setPhase: (phase: GamePhase) => void;

  spendResources: (playerId: number, cost: Partial<Resources>) => boolean;
  addResources: (playerId: number, amount: Partial<Resources>) => void;

  buildBuilding: (townId: string, buildingId: BuildingId) => boolean;
  recruitCreature: (townId: string, creatureId: string, count: number, heroId?: string) => boolean;

  heroPickupObject: (heroId: string, objectId: string) => void;
  dismissHero: (heroId: string) => void;
  splitArmy: (heroId: string, fromSlot: number, toSlot: number, count: number) => void;
  mergeArmy: (heroId: string, fromSlot: number, toSlot: number) => void;

  startCombat: (
    attackerHeroId: string,
    defenderHeroId: string | null,
    defenderArmy?: ArmySlot[],
  ) => void;
  endCombat: (result: 'attacker_wins' | 'defender_wins' | 'retreat' | 'surrender') => void;

  moveViewport: (dx: number, dy: number) => void;

  // Legacy compat from stub (used by existing UI)
  moveHero: (heroId: string, q: number, r: number) => void;
  setViewport: (x: number, y: number) => void;
  updateHero: (heroId: string, patch: Partial<Hero>) => void;
}

// ─── initial state ────────────────────────────────────────────────────────────

const MOCK_TILES = (() => {
  const tiles: any[][] = [];
  const terrains = ['grass', 'grass', 'grass', 'dirt', 'sand', 'water', 'rock', 'swamp', 'highlands'] as const;
  for (let q = 0; q < 40; q++) {
    tiles[q] = [];
    for (let r = 0; r < 30; r++) {
      const idx = Math.abs((q * 7 + r * 13) % terrains.length);
      const terrain = terrains[idx];
      tiles[q][r] = {
        q, r, terrain,
        passable: terrain !== 'water' && terrain !== 'rock',
        fogOfWar: q > 10 || r > 10,
        object:
          q === 5 && r === 5 ? { type: 'town', id: 'town-1', ownerId: 0 }
          : q === 3 && r === 3 ? { type: 'hero', id: 'hero-1', ownerId: 0 }
          : q === 8 && r === 4 ? { type: 'resource', id: 'res-1' }
          : q === 12 && r === 7 ? { type: 'mine', id: 'mine-1' }
          : q === 6 && r === 8 ? { type: 'artifact', id: 'art-1' }
          : undefined,
      };
    }
  }
  return tiles;
})();

const MOCK_HERO: Hero = {
  id: 'hero-1',
  name: 'Roland',
  faction: 'castle',
  heroClass: 'knight',
  portrait: '⚔️',
  stats: { attack: 2, defense: 2, spellPower: 1, knowledge: 1 },
  skills: { leadership: 1, armorer: 1 },
  spellbook: ['slow', 'haste'],
  army: [
    { creatureId: 'pikeman', count: 20 },
    { creatureId: 'archer', count: 12 },
    { creatureId: 'griffin', count: 4 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
  ],
  mana: 10,
  experience: 0,
  level: 1,
  movement: 1800,
  movementLeft: 1200,
};

const MOCK_TOWN: Town = {
  id: 'town-1',
  name: 'Steadwick',
  faction: 'castle',
  ownerId: 0,
  buildings: new Set<BuildingId>(['town_hall', 'fort', 'tavern', 'marketplace', 'mage_guild_1', 'dwelling_1', 'dwelling_2', 'dwelling_3']),
  garrison: [
    { creatureId: 'pikeman', count: 10 },
    { creatureId: 'archer', count: 5 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
    { creatureId: null, count: 0 },
  ],
  mageGuildLevel: 1,
  availableSpells: ['slow', 'haste', 'shield'],
};

const INITIAL_STATE: GameState = {
  phase: 'adventure',
  turn: 1,
  currentPlayerId: 0,
  players: [
    {
      id: 0,
      name: 'Player 1',
      color: '#ff0000',
      resources: { gold: 10000, wood: 20, ore: 15, crystal: 5, gem: 3, mercury: 2, sulfur: 4 },
      heroes: ['hero-1'],
      towns: ['town-1'],
      isAI: false,
      isDefeated: false,
    },
  ],
  heroes: { 'hero-1': MOCK_HERO },
  towns: { 'town-1': MOCK_TOWN },
  map: { width: 40, height: 30, tiles: MOCK_TILES, seed: 42 },
  selectedHeroId: 'hero-1',
  selectedTownId: null,
  combat: null,
  viewport: { x: 0, y: 0 },
};

// ─── store ────────────────────────────────────────────────────────────────────

export const useGameStore = create<GameStore>((set, get) => ({
  ...INITIAL_STATE,

  // ── startNewGame ──────────────────────────────────────────────────────────

  startNewGame: (playerNames, mapSize, seed) => {
    const effectiveSeed = seed ?? Date.now();
    let gameMap: ReturnType<typeof generateMap>;
    try {
      gameMap = generateMap(mapSize, mapSize, effectiveSeed);
    } catch {
      // fallback: plain grid
      const tiles: any[][] = [];
      for (let q = 0; q < mapSize; q++) {
        tiles[q] = [];
        for (let r = 0; r < mapSize; r++) {
          tiles[q][r] = { q, r, terrain: 'grass', passable: true, fogOfWar: true };
        }
      }
      gameMap = { width: mapSize, height: mapSize, tiles, seed: effectiveSeed };
    }

    const players: Player[] = [];
    const heroes: Record<string, Hero> = {};
    const towns: Record<string, Town> = {};

    const count = Math.min(Math.max(playerNames.length, 2), 8);

    for (let i = 0; i < count; i++) {
      const faction = FACTIONS[i % FACTIONS.length];

      const spread = Math.floor(mapSize / (count + 1));
      const startQ = Math.min(spread * (i + 1), mapSize - 2);
      const startR = Math.floor(mapSize / 2);

      const hero = createHero(i, faction, startQ, startR) as any;
      heroes[hero.id] = hero;

      const town = createTown(i, faction);
      towns[town.id] = town;

      // Place on map
      const heroTile = gameMap.tiles[startQ]?.[startR];
      if (heroTile) {
        heroTile.object = { type: 'hero', id: hero.id, ownerId: i };
        heroTile.passable = false;
      }

      const townR = Math.min(startR + 1, mapSize - 1);
      const townTile = gameMap.tiles[startQ]?.[townR];
      if (townTile) {
        townTile.object = { type: 'town', id: town.id, ownerId: i };
        townTile.passable = false;
      }

      players.push({
        id: i,
        name: playerNames[i] ?? `Player ${i + 1}`,
        color: PLAYER_COLORS[i],
        resources: STARTING_RESOURCES(),
        heroes: [hero.id],
        towns: [town.id],
        isAI: i > 0,
        isDefeated: false,
      });
    }

    // Reveal starting area for all players
    try {
      for (let i = 0; i < count; i++) {
        const spread = Math.floor(mapSize / (count + 1));
        const hq = Math.min(spread * (i + 1), mapSize - 2);
        const hr = Math.floor(mapSize / 2);
        const revealed = revealTiles(gameMap, hq, hr);
        gameMap = revealed;
      }
    } catch {
      // engine may not be ready; skip
    }

    set({
      phase: 'adventure',
      turn: 1,
      currentPlayerId: 0,
      players,
      heroes,
      towns,
      map: gameMap,
      selectedHeroId: null,
      selectedTownId: null,
      combat: null,
      viewport: { x: 0, y: 0 },
    });
  },

  // ── endTurn ───────────────────────────────────────────────────────────────

  endTurn: () => {
    const { players, heroes, towns, map, currentPlayerId, turn } = get();

    // Collect income for ALL players each time a full round ends, or just current
    const updatedPlayers = players.map((player) => {
      if (player.isDefeated) return player;

      let income: Partial<Resources> = { gold: 0 };

      // Town hall income
      for (const townId of player.towns) {
        const town = towns[townId];
        if (!town) continue;
        if (town.buildings.has('capitol')) {
          income.gold = (income.gold ?? 0) + 4000;
        } else if (town.buildings.has('city_hall')) {
          income.gold = (income.gold ?? 0) + 2000;
        } else if (town.buildings.has('town_hall')) {
          income.gold = (income.gold ?? 0) + 1000;
        }
      }

      // Mine income from map objects owned by this player
      if (map) {
        for (const col of map.tiles) {
          for (const tile of col) {
            if (tile.object?.type === 'mine' && tile.object.ownerId === player.id) {
              const resource = (tile.object.data?.resource ?? 'gold') as keyof Resources;
              income[resource] = (income[resource] ?? 0) + 1;
            }
          }
        }
      }

      return { ...player, resources: addResources(player.resources, income) };
    });

    // Determine next active player
    const getNextPlayerId = (from: number): number => {
      let next = (from + 1) % players.length;
      let tries = 0;
      while (players[next]?.isDefeated && tries < players.length) {
        next = (next + 1) % players.length;
        tries++;
      }
      return next;
    };

    const nextPlayerId = getNextPlayerId(currentPlayerId);
    const isNewTurn = nextPlayerId <= currentPlayerId;
    const newTurn = isNewTurn ? turn + 1 : turn;

    // Restore movement for next player's heroes
    const updatedHeroes = { ...heroes };
    for (const heroId of updatedPlayers[nextPlayerId]?.heroes ?? []) {
      if (updatedHeroes[heroId]) {
        updatedHeroes[heroId] = {
          ...updatedHeroes[heroId],
          movementLeft: updatedHeroes[heroId].movement,
        };
      }
    }

    // Tick buffs on all units (decrement roundsLeft)
    for (const heroId in updatedHeroes) {
      const h = updatedHeroes[heroId];
      // heroes don't have buffs directly in the type, but guard anyway
    }

    set({
      players: updatedPlayers,
      heroes: updatedHeroes,
      currentPlayerId: nextPlayerId,
      turn: newTurn,
      selectedHeroId: null,
      selectedTownId: null,
      phase: 'adventure',
    });
  },

  // ── selectHero ────────────────────────────────────────────────────────────

  selectHero: (heroId) => set({ selectedHeroId: heroId, selectedTownId: null }),

  // ── selectTown ────────────────────────────────────────────────────────────

  selectTown: (townId) => set({ selectedTownId: townId, selectedHeroId: null }),

  // ── moveHeroTo ────────────────────────────────────────────────────────────

  moveHeroTo: (heroId, q, r) => {
    const { heroes, map, players, towns } = get();
    const hero = heroes[heroId] as any;
    if (!hero || !map) return;

    const heroHex = hero.hex ?? { q: 0, r: 0 };

    let moveCost = 1;
    try {
      const path = findPath(map, heroHex, { q, r });
      if (!path || path.length === 0) return;
      moveCost = path.length - 1;
    } catch {
      // engine stub: allow 1-step moves
      moveCost = 1;
    }

    if (hero.movementLeft < moveCost) return;

    const destTile = map.tiles[q]?.[r];
    if (!destTile || !destTile.passable) return;

    const destObject = destTile.object;

    // Combat trigger: enemy hero on destination
    if (destObject?.type === 'hero' && destObject.id !== heroId) {
      const attPlayer = players.find((p) => p.heroes.includes(heroId));
      const defPlayer = players.find((p) => p.heroes.includes(destObject.id));
      if (attPlayer && defPlayer && attPlayer.id !== defPlayer.id) {
        get().startCombat(heroId, destObject.id);
        return;
      }
    }

    // Town interaction
    if (destObject?.type === 'town') {
      const town = towns[destObject.id];
      if (town) {
        const heroPlayer = players.find((p) => p.heroes.includes(heroId));
        if (heroPlayer && town.ownerId === heroPlayer.id) {
          set({ selectedTownId: town.id, phase: 'town' });
        } else {
          get().startCombat(heroId, null, town.garrison);
        }
        return;
      }
    }

    // Remove hero from old tile
    const oldTile = map.tiles[heroHex.q]?.[heroHex.r];
    if (oldTile?.object?.id === heroId) {
      oldTile.object = undefined;
      oldTile.passable = true;
    }

    // Reveal fog of war
    const scouting = ((hero.skills['scouting'] as number) ?? 0) + 2;
    try {
      revealTiles(map, scouting, q, r);
    } catch { /* engine stub */ }

    // Place hero on new tile
    destTile.object = { type: 'hero', id: heroId, ownerId: (hero as any).ownerId ?? 0 };
    destTile.passable = false;

    const updatedHero = {
      ...hero,
      hex: { q, r },
      movementLeft: hero.movementLeft - moveCost,
    };

    // Pick up resource/artifact objects
    if (destObject && (destObject.type === 'resource' || destObject.type === 'artifact')) {
      const heroPlayer = players.find((p) => p.heroes.includes(heroId));
      if (heroPlayer) {
        get().heroPickupObject(heroId, destObject.id);
      }
    }

    set({ heroes: { ...heroes, [heroId]: updatedHero } });
  },

  // ── setPhase ──────────────────────────────────────────────────────────────

  setPhase: (phase) => set({ phase }),

  // ── spendResources ────────────────────────────────────────────────────────

  spendResources: (playerId, cost) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (!player) return false;
    if (!canAfford(player.resources, cost)) return false;

    set({
      players: players.map((p) =>
        p.id === playerId ? { ...p, resources: subtractResources(p.resources, cost) } : p,
      ),
    });
    return true;
  },

  // ── addResources ──────────────────────────────────────────────────────────

  addResources: (playerId, amount) => {
    const { players } = get();
    set({
      players: players.map((p) =>
        p.id === playerId ? { ...p, resources: addResources(p.resources, amount) } : p,
      ),
    });
  },

  // ── buildBuilding ─────────────────────────────────────────────────────────

  buildBuilding: (townId, buildingId) => {
    const { towns } = get();
    const town = towns[townId];
    if (!town) return false;
    if (town.buildings.has(buildingId)) return false;

    const cost = BUILDING_COST[buildingId] ?? {};
    const spent = get().spendResources(town.ownerId, cost);
    if (!spent) return false;

    const newBuildings = new Set(town.buildings);
    newBuildings.add(buildingId);

    const GUILD_LEVELS: BuildingId[] = [
      'mage_guild_1', 'mage_guild_2', 'mage_guild_3', 'mage_guild_4', 'mage_guild_5',
    ];
    const newMageLevel = GUILD_LEVELS.filter((b) => newBuildings.has(b)).length;

    set({
      towns: {
        ...get().towns,
        [townId]: { ...town, buildings: newBuildings, mageGuildLevel: newMageLevel },
      },
    });
    return true;
  },

  // ── recruitCreature ───────────────────────────────────────────────────────

  recruitCreature: (townId, creatureId, count, heroId) => {
    const { towns, heroes } = get();
    const town = towns[townId];
    if (!town || count <= 0) return false;

    // Rough gold cost per unit; real impl would consult creature data
    const unitGoldCost = 100;
    const spent = get().spendResources(town.ownerId, { gold: unitGoldCost * count });
    if (!spent) return false;

    if (heroId) {
      const hero = heroes[heroId];
      if (!hero) return false;
      const army = [...hero.army];
      const existingIdx = army.findIndex((s) => s.creatureId === creatureId);
      if (existingIdx >= 0) {
        army[existingIdx] = { ...army[existingIdx], count: army[existingIdx].count + count };
      } else {
        const emptyIdx = army.findIndex((s) => s.creatureId === null);
        if (emptyIdx < 0) return false;
        army[emptyIdx] = { creatureId, count };
      }
      set({ heroes: { ...get().heroes, [heroId]: { ...hero, army } } });
    } else {
      const garrison = [...town.garrison];
      const existingIdx = garrison.findIndex((s) => s.creatureId === creatureId);
      if (existingIdx >= 0) {
        garrison[existingIdx] = { ...garrison[existingIdx], count: garrison[existingIdx].count + count };
      } else {
        const emptyIdx = garrison.findIndex((s) => s.creatureId === null);
        if (emptyIdx < 0) return false;
        garrison[emptyIdx] = { creatureId, count };
      }
      set({ towns: { ...get().towns, [townId]: { ...town, garrison } } });
    }

    return true;
  },

  // ── heroPickupObject ──────────────────────────────────────────────────────

  heroPickupObject: (heroId, objectId) => {
    const { map, players } = get();
    if (!map) return;

    const heroPlayer = players.find((p) => p.heroes.includes(heroId));
    if (!heroPlayer) return;

    for (const col of map.tiles) {
      for (const tile of col) {
        if (tile.object?.id === objectId) {
          if (tile.object.type === 'resource') {
            const resType = (tile.object.data?.resource ?? 'gold') as keyof Resources;
            const amount = tile.object.data?.amount ?? (resType === 'gold' ? 1000 : 5);
            get().addResources(heroPlayer.id, { [resType]: amount });
          }
          // Artifacts: could push to hero.spellbook or a dedicated artifacts array
          tile.object = undefined;
          tile.passable = true;
          return;
        }
      }
    }
  },

  // ── dismissHero ───────────────────────────────────────────────────────────

  dismissHero: (heroId) => {
    const { players, heroes, map } = get();
    const hero = heroes[heroId] as any;
    if (!hero) return;

    if (hero.hex && map) {
      const tile = map.tiles[hero.hex.q]?.[hero.hex.r];
      if (tile?.object?.id === heroId) {
        tile.object = undefined;
        tile.passable = true;
      }
    }

    const updatedPlayers = players.map((p) => ({
      ...p,
      heroes: p.heroes.filter((id) => id !== heroId),
    }));

    const updatedHeroes = { ...heroes };
    delete updatedHeroes[heroId];

    set({ players: updatedPlayers, heroes: updatedHeroes, selectedHeroId: null });
  },

  // ── splitArmy ─────────────────────────────────────────────────────────────

  splitArmy: (heroId, fromSlot, toSlot, count) => {
    const { heroes } = get();
    const hero = heroes[heroId];
    if (!hero) return;

    const army = [...hero.army];
    const from = army[fromSlot];
    if (!from?.creatureId || from.count < count) return;

    const to = army[toSlot];
    if (!to) return;
    if (to.creatureId !== null && to.creatureId !== from.creatureId) return;

    army[fromSlot] = { ...from, count: from.count - count };
    army[toSlot] = { creatureId: from.creatureId, count: to.count + count };

    if (army[fromSlot].count === 0) army[fromSlot] = { creatureId: null, count: 0 };

    set({ heroes: { ...heroes, [heroId]: { ...hero, army } } });
  },

  // ── mergeArmy ─────────────────────────────────────────────────────────────

  mergeArmy: (heroId, fromSlot, toSlot) => {
    const { heroes } = get();
    const hero = heroes[heroId];
    if (!hero) return;

    const army = [...hero.army];
    const from = army[fromSlot];
    const to = army[toSlot];
    if (!from?.creatureId || !to?.creatureId) return;
    if (from.creatureId !== to.creatureId) return;

    army[toSlot] = { ...to, count: to.count + from.count };
    army[fromSlot] = { creatureId: null, count: 0 };

    set({ heroes: { ...heroes, [heroId]: { ...hero, army } } });
  },

  // ── startCombat ───────────────────────────────────────────────────────────

  startCombat: (attackerHeroId, defenderHeroId, defenderArmy) => {
    const { heroes } = get();
    const attacker = heroes[attackerHeroId];
    const defender = defenderHeroId ? heroes[defenderHeroId] : null;

    let combatState;
    try {
      combatState = initCombat(attacker, defender ?? undefined, defenderArmy);
    } catch {
      // Fallback minimal combat state if engine not ready
      combatState = {
        isActive: true,
        round: 1,
        turnOrder: [],
        currentUnitId: null,
        attackerHeroId,
        defenderHeroId,
        units: {},
        log: [{ round: 1, text: 'Combat begins!', type: 'system' as const }],
        result: undefined,
      };
    }

    set({ combat: combatState, phase: 'combat' });
  },

  // ── endCombat ─────────────────────────────────────────────────────────────

  endCombat: (result) => {
    const { combat } = get();
    if (!combat) return;

    if (result === 'attacker_wins' && combat.defenderHeroId) {
      get().dismissHero(combat.defenderHeroId);
    }
    if (result === 'defender_wins' && combat.attackerHeroId) {
      get().dismissHero(combat.attackerHeroId);
    }

    set({ combat: null, phase: 'adventure' });
  },

  // ── moveViewport ──────────────────────────────────────────────────────────

  moveViewport: (dx, dy) => {
    const { viewport } = get();
    set({ viewport: { x: viewport.x + dx, y: viewport.y + dy } });
  },

  // ── legacy compat ─────────────────────────────────────────────────────────

  moveHero: (heroId, q, r) => get().moveHeroTo(heroId, q, r),

  setViewport: (x, y) => set({ viewport: { x, y } }),

  updateHero: (heroId, patch) =>
    set((state) => ({
      heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], ...patch } },
    })),
}));
