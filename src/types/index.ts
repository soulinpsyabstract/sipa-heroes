// Terrain
export type TerrainType = 'grass' | 'dirt' | 'sand' | 'snow' | 'swamp' | 'lava' | 'wasteland' | 'highlands' | 'underground' | 'water' | 'rock';

// Faction
export type FactionType = 'castle' | 'rampart' | 'tower' | 'inferno' | 'necropolis' | 'dungeon' | 'stronghold' | 'fortress' | 'conflux';

// Creature tier 1-7
export interface CreatureStats {
  id: string;
  name: string;
  faction: FactionType;
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  attack: number;
  defense: number;
  damageMin: number;
  damageMax: number;
  health: number;
  speed: number;
  shots?: number;       // ranged if present
  spells?: string[];    // special abilities
  cost: { gold: number; resource?: { type: ResourceType; amount: number } };
  upgraded: boolean;
  baseId: string;       // links upgrade to base
  flying?: boolean;
  undead?: boolean;
}

// Spell schools
export type SpellSchool = 'fire' | 'earth' | 'water' | 'air';
export type SpellTarget = 'unit' | 'tile' | 'all_enemies' | 'all_allies' | 'self';

export interface Spell {
  id: string;
  name: string;
  school: SpellSchool;
  level: 1 | 2 | 3 | 4 | 5;
  manaCost: number;
  target: SpellTarget;
  effect: SpellEffect;
  duration?: number;    // rounds, 0 = instant
}

export interface SpellEffect {
  type: 'damage' | 'heal' | 'buff' | 'debuff' | 'summon' | 'utility';
  value?: number;       // base damage/heal
  stat?: keyof CreatureStats;
  modifier?: number;    // buff modifier
}

// Resources
export type ResourceType = 'gold' | 'wood' | 'ore' | 'crystal' | 'gem' | 'mercury' | 'sulfur';

export interface Resources {
  gold: number;
  wood: number;
  ore: number;
  crystal: number;
  gem: number;
  mercury: number;
  sulfur: number;
}

// Hero
export type HeroClass =
  | 'knight' | 'cleric'
  | 'ranger' | 'druid'
  | 'alchemist' | 'wizard'
  | 'demoniac' | 'heretic'
  | 'deathKnight' | 'necromancer'
  | 'overlord' | 'warlock'
  | 'barbarian' | 'battleMage'
  | 'beastmaster' | 'witch'
  | 'planeswalker' | 'elementalist';

export type SkillName =
  | 'archery' | 'armorer' | 'artillery' | 'ballistics' | 'diplomacy'
  | 'eagle_eye' | 'estates' | 'fire_magic' | 'air_magic' | 'water_magic'
  | 'earth_magic' | 'first_aid' | 'intelligence' | 'leadership' | 'learning'
  | 'logistics' | 'luck' | 'mysticism' | 'navigation' | 'necromancy'
  | 'offense' | 'pathfinding' | 'resistance' | 'scholar' | 'scouting'
  | 'sorcery' | 'tactics' | 'wisdom' | 'war_machines';

export type SkillLevel = 1 | 2 | 3; // basic, advanced, expert

export interface HeroStats {
  attack: number;
  defense: number;
  spellPower: number;
  knowledge: number;
}

export interface Hero {
  id: string;
  name: string;
  faction: FactionType;
  heroClass: HeroClass;
  portrait: string;    // emoji for now
  stats: HeroStats;
  skills: Partial<Record<SkillName, SkillLevel>>;
  spellbook: string[]; // spell ids
  army: ArmySlot[];
  mana: number;
  experience: number;
  level: number;
  movement: number;
  movementLeft: number;
}

export interface ArmySlot {
  creatureId: string | null;
  count: number;
}

// Map objects
export type MapObjectType =
  | 'town' | 'hero' | 'resource' | 'artifact' | 'dwelling' | 'mine'
  | 'obstacle' | 'portal' | 'shipyard' | 'obelisk' | 'grail' | 'dwelling_external';

export interface MapTile {
  q: number;   // hex axial coord
  r: number;
  terrain: TerrainType;
  passable: boolean;
  object?: MapObject;
  fogOfWar: boolean;
}

export interface MapObject {
  type: MapObjectType;
  id: string;
  ownerId?: number;  // player index
  data?: any;
}

// Town
export type BuildingId =
  | 'town_hall' | 'city_hall' | 'capitol'
  | 'fort' | 'citadel' | 'castle_building'
  | 'tavern' | 'blacksmith' | 'marketplace' | 'resource_silo'
  | 'mage_guild_1' | 'mage_guild_2' | 'mage_guild_3' | 'mage_guild_4' | 'mage_guild_5'
  | 'dwelling_1' | 'dwelling_2' | 'dwelling_3' | 'dwelling_4' | 'dwelling_5' | 'dwelling_6' | 'dwelling_7'
  | 'dwelling_1u' | 'dwelling_2u' | 'dwelling_3u' | 'dwelling_4u' | 'dwelling_5u' | 'dwelling_6u' | 'dwelling_7u';

export interface Building {
  id: BuildingId;
  name: string;
  built: boolean;
  cost: Partial<Resources>;
  requires?: BuildingId[];
}

export interface Town {
  id: string;
  name: string;
  faction: FactionType;
  ownerId: number;
  buildings: Set<BuildingId>;
  garrison: ArmySlot[];
  mageGuildLevel: number;
  availableSpells: string[];
}

// Player
export interface Player {
  id: number;
  name: string;
  color: string;
  resources: Resources;
  heroes: string[];   // hero ids
  towns: string[];    // town ids
  isAI: boolean;
  isDefeated: boolean;
}

// Combat
export interface CombatUnit {
  id: string;
  creatureId: string;
  count: number;
  currentHealth: number;
  ownerId: number;
  side: 'attacker' | 'defender';
  hex: { q: number; r: number };
  hasActed: boolean;
  hasMoved: boolean;
  isWaiting: boolean;
  buffs: CombatBuff[];
}

export interface CombatBuff {
  spellId: string;
  roundsLeft: number;
  stat?: keyof CreatureStats;
  modifier?: number;
}

export interface CombatState {
  isActive: boolean;
  round: number;
  turnOrder: string[];       // unit ids in initiative order
  currentUnitId: string | null;
  attackerHeroId: string | null;
  defenderHeroId: string | null;
  units: Record<string, CombatUnit>;
  log: CombatLogEntry[];
  result?: 'attacker_wins' | 'defender_wins' | 'retreat' | 'surrender';
}

export interface CombatLogEntry {
  round: number;
  text: string;
  type: 'attack' | 'spell' | 'move' | 'death' | 'system';
}

// Game state
export type GamePhase = 'menu' | 'adventure' | 'combat' | 'town' | 'hero_screen' | 'end_turn';

export interface GameMap {
  width: number;
  height: number;
  tiles: MapTile[][];
  seed: number;
}

export interface GameState {
  phase: GamePhase;
  turn: number;
  currentPlayerId: number;
  players: Player[];
  heroes: Record<string, Hero>;
  towns: Record<string, Town>;
  map: GameMap | null;
  selectedHeroId: string | null;
  selectedTownId: string | null;
  combat: CombatState | null;
  viewport: { x: number; y: number };
}
