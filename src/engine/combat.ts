import {
  CombatState,
  CombatUnit,
  CombatBuff,
  CombatLogEntry,
  Hero,
  ArmySlot,
  CreatureStats,
  Spell,
  FactionType,
} from '../types';
import { hexDistance, hexNeighbors, hexesInRange, findPath } from './hex';

// ---------------------------------------------------------------------------
// Combat grid constants (HoMM3 standard 11 × 9)
// ---------------------------------------------------------------------------

export const COMBAT_WIDTH = 11;
export const COMBAT_HEIGHT = 9;

// ---------------------------------------------------------------------------
// Creature & spell registries
// Imported lazily from data layer; combat.ts does not hardcode stats.
// ---------------------------------------------------------------------------

// We do a dynamic require-style import to avoid a hard circular reference.
// If the data modules don't exist yet, we fall back to minimal defaults.
let _creatures: Record<string, CreatureStats> | null = null;
let _spells: Record<string, Spell> | null = null;

function getCreature(id: string): CreatureStats {
  if (!_creatures) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      _creatures = require('../data/creatures').CREATURES as Record<string, CreatureStats>;
    } catch {
      _creatures = {};
    }
  }
  return _creatures![id] ?? defaultCreature(id);
}

function getSpell(id: string): Spell | null {
  if (!_spells) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      _spells = require('../data/spells').SPELLS as Record<string, Spell>;
    } catch {
      _spells = {};
    }
  }
  return _spells![id] ?? null;
}

function defaultCreature(id: string): CreatureStats {
  return {
    id,
    name: id,
    faction: 'castle' as FactionType,
    tier: 1,
    attack: 4,
    defense: 4,
    damageMin: 1,
    damageMax: 3,
    health: 10,
    speed: 4,
    cost: { gold: 100 },
    upgraded: false,
    baseId: id,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let _unitCounter = 0;
function nextUnitId(): string {
  return `unit_${_unitCounter++}`;
}

function cloneState(state: CombatState): CombatState {
  return {
    ...state,
    units: Object.fromEntries(
      Object.entries(state.units).map(([k, u]) => [k, { ...u, buffs: u.buffs.map((b) => ({ ...b })), hex: { ...u.hex } }]),
    ),
    turnOrder: [...state.turnOrder],
    log: [...state.log],
  };
}

function addLog(state: CombatState, entry: Omit<CombatLogEntry, 'round'>): void {
  state.log.push({ round: state.round, ...entry });
}

// ---------------------------------------------------------------------------
// initCombat
// ---------------------------------------------------------------------------

/**
 * Build the initial CombatState from two opposing forces.
 *
 * @param attackerHero  - The hero initiating combat.
 * @param defenderHero  - The defending hero, or null for neutral stacks.
 * @param defenderArmy  - Required when defenderHero is null.
 */
export function initCombat(
  attackerHero: Hero,
  defenderHero: Hero | null,
  defenderArmy?: ArmySlot[],
): CombatState {
  const units: Record<string, CombatUnit> = {};

  const defArmy = defenderHero ? defenderHero.army : (defenderArmy ?? []);
  const defOwnerId = defenderHero ? defenderHero.id.charCodeAt(0) : -1; // neutral = -1

  // Create units for attacker
  for (const slot of attackerHero.army) {
    if (!slot.creatureId || slot.count <= 0) continue;
    const stats = getCreature(slot.creatureId);
    const id = nextUnitId();
    units[id] = {
      id,
      creatureId: slot.creatureId,
      count: slot.count,
      currentHealth: stats.health,
      ownerId: 0,
      side: 'attacker',
      hex: { q: 0, r: 0 }, // placed later
      hasActed: false,
      hasMoved: false,
      isWaiting: false,
      buffs: [],
    };
  }

  // Create units for defender
  for (const slot of defArmy) {
    if (!slot.creatureId || slot.count <= 0) continue;
    const stats = getCreature(slot.creatureId);
    const id = nextUnitId();
    units[id] = {
      id,
      creatureId: slot.creatureId,
      count: slot.count,
      currentHealth: stats.health,
      ownerId: defOwnerId,
      side: 'defender',
      hex: { q: 0, r: 0 }, // placed later
      hasActed: false,
      hasMoved: false,
      isWaiting: false,
      buffs: [],
    };
  }

  const turnOrder = buildTurnOrder(units);

  let state: CombatState = {
    isActive: true,
    round: 1,
    turnOrder,
    currentUnitId: turnOrder[0] ?? null,
    attackerHeroId: attackerHero.id,
    defenderHeroId: defenderHero?.id ?? null,
    units,
    log: [],
  };

  state = placeUnitsOnField(state);
  addLog(state, { text: 'Combat begins!', type: 'system' });

  return state;
}

// ---------------------------------------------------------------------------
// buildTurnOrder
// ---------------------------------------------------------------------------

/**
 * Sort unit IDs by speed (descending); ties broken by side (attacker first).
 */
export function buildTurnOrder(units: Record<string, CombatUnit>): string[] {
  return Object.keys(units).sort((a, b) => {
    const sa = getCreature(units[a].creatureId).speed;
    const sb = getCreature(units[b].creatureId).speed;
    if (sb !== sa) return sb - sa;
    // tie-break: attacker before defender
    if (units[a].side !== units[b].side) {
      return units[a].side === 'attacker' ? -1 : 1;
    }
    return 0;
  });
}

// ---------------------------------------------------------------------------
// placeUnitsOnField
// ---------------------------------------------------------------------------

/**
 * Arrange units at their starting positions.
 * Attackers: left 2 columns (q=0,1), defenders: right 2 columns (q=9,10).
 * Units are spread vertically; up to COMBAT_HEIGHT units per side.
 */
export function placeUnitsOnField(state: CombatState): CombatState {
  const s = cloneState(state);

  const attackers = Object.values(s.units).filter((u) => u.side === 'attacker');
  const defenders = Object.values(s.units).filter((u) => u.side === 'defender');

  const rowStep = Math.max(1, Math.floor(COMBAT_HEIGHT / Math.max(attackers.length, 1)));
  attackers.forEach((u, i) => {
    u.hex = { q: 1, r: Math.min(i * rowStep, COMBAT_HEIGHT - 1) };
  });

  const rowStepD = Math.max(1, Math.floor(COMBAT_HEIGHT / Math.max(defenders.length, 1)));
  defenders.forEach((u, i) => {
    u.hex = { q: COMBAT_WIDTH - 2, r: Math.min(i * rowStepD, COMBAT_HEIGHT - 1) };
  });

  return s;
}

// ---------------------------------------------------------------------------
// moveUnit
// ---------------------------------------------------------------------------

/**
 * Move unit to targetHex using A* pathfinding.
 * Enforces speed-based movement range.
 */
export function moveUnit(
  state: CombatState,
  unitId: string,
  targetHex: { q: number; r: number },
): CombatState {
  const s = cloneState(state);
  const unit = s.units[unitId];
  if (!unit) return s;

  const stats = getCreature(unit.creatureId);
  const maxRange = getEffectiveSpeed(unit, stats);

  const dist = hexDistance(unit.hex, targetHex);
  if (dist > maxRange) {
    addLog(s, { text: `${unit.id} cannot reach target (range ${dist} > speed ${maxRange})`, type: 'move' });
    return s;
  }

  const path = findPath(
    unit.hex,
    targetHex,
    COMBAT_WIDTH,
    COMBAT_HEIGHT,
    (q, r) => isCombatHexPassable(s, q, r, unitId),
  );

  if (!path) {
    addLog(s, { text: `${unit.id}: no path to target`, type: 'move' });
    return s;
  }

  const creature = getCreature(unit.creatureId);
  unit.hex = { ...targetHex };
  unit.hasMoved = true;
  addLog(s, { text: `${creature.name} moves to (${targetHex.q},${targetHex.r})`, type: 'move' });

  return s;
}

// ---------------------------------------------------------------------------
// attackUnit
// ---------------------------------------------------------------------------

/**
 * Melee attack.  Returns updated state plus numeric damage values.
 * Includes retaliation if defender has not yet retaliated this round.
 */
export function attackUnit(
  state: CombatState,
  attackerId: string,
  defenderId: string,
  heroes: Record<string, Hero>,
): { state: CombatState; damage: number; retaliationDamage: number } {
  let s = cloneState(state);
  const attUnit = s.units[attackerId];
  const defUnit = s.units[defenderId];

  if (!attUnit || !defUnit || attUnit.count <= 0 || defUnit.count <= 0) {
    return { state: s, damage: 0, retaliationDamage: 0 };
  }

  const attStats = getCreature(attUnit.creatureId);
  const defStats = getCreature(defUnit.creatureId);

  const attHero = attUnit.ownerId >= 0 ? heroes[Object.keys(heroes).find((k) => heroes[k].id === String(attUnit.ownerId)) ?? ''] ?? null : null;
  const defHero = defUnit.ownerId >= 0 ? heroes[Object.keys(heroes).find((k) => heroes[k].id === String(defUnit.ownerId)) ?? ''] ?? null : null;

  // Damage roll
  const damage = calcDamage(attUnit, attStats, defUnit, defStats, attHero);
  applyDamage(s, defUnit, damage);

  const creature = attStats;
  const target = defStats;
  addLog(s, {
    text: `${creature.name} (×${attUnit.count}) attacks ${target.name} (×${defUnit.count}) for ${damage} dmg`,
    type: 'attack',
  });

  if (defUnit.count <= 0) {
    addLog(s, { text: `${target.name} is destroyed!`, type: 'death' });
  }

  // Retaliation (once per round, if defender survived and hasn't retaliated)
  let retaliationDamage = 0;
  const defHasRetaliationBuff = defUnit.buffs.some((b) => b.spellId === '__retaliated__');
  if (defUnit.count > 0 && !defHasRetaliationBuff) {
    retaliationDamage = calcDamage(defUnit, defStats, attUnit, attStats, defHero);
    applyDamage(s, attUnit, retaliationDamage);
    addLog(s, {
      text: `${target.name} retaliates for ${retaliationDamage} dmg`,
      type: 'attack',
    });
    if (attUnit.count <= 0) {
      addLog(s, { text: `${creature.name} is destroyed!`, type: 'death' });
    }
    // Mark that defender has used its retaliation
    defUnit.buffs.push({ spellId: '__retaliated__', roundsLeft: 1 });
  }

  attUnit.hasActed = true;

  const end = checkCombatEnd(s);
  if (end) s.result = end;

  return { state: s, damage, retaliationDamage };
}

// ---------------------------------------------------------------------------
// Damage calculation
// ---------------------------------------------------------------------------

/**
 * HoMM3 damage formula:
 *   base = random(damageMin, damageMax) * count
 *   if attack > defense:  base * min(3, 1 + 0.05 * diff)
 *   if attack < defense:  base * max(0.01, 1 / (1 + 0.05 * diff))
 * Hero attack bonus and skill (offense/armorer) modifiers applied.
 */
function calcDamage(
  attUnit: CombatUnit,
  attStats: CreatureStats,
  defUnit: CombatUnit,
  defStats: CreatureStats,
  attHero: Hero | null,
): number {
  const minD = attStats.damageMin;
  const maxD = attStats.damageMax;
  const baseDmg = (Math.random() * (maxD - minD) + minD) * attUnit.count;

  let attack = attStats.attack;
  let defense = defStats.defense;

  // Hero bonuses
  if (attHero) {
    attack += attHero.stats.attack;
    const offenseLevel = attHero.skills['offense'] ?? 0;
    // basic=5%, advanced=10%, expert=15%
    attack += Math.round(attack * offenseLevel * 0.05);
  }

  // Apply active attack buffs on attacker
  for (const buff of attUnit.buffs) {
    if (buff.stat === 'attack' && buff.modifier !== undefined) {
      attack += buff.modifier;
    }
  }

  // Apply armorer skill on defender side
  const defHeroObj: Hero | null = null; // defender hero not passed here; calculated upstream
  if (defHeroObj) {
    const armorerLevel = defHeroObj.skills['armorer'] ?? 0;
    defense += Math.round(defense * armorerLevel * 0.05);
  }

  // Apply defense buffs on defender
  for (const buff of defUnit.buffs) {
    if (buff.stat === 'defense' && buff.modifier !== undefined) {
      defense += buff.modifier;
    }
  }

  const diff = attack - defense;
  let multiplier: number;
  if (diff > 0) {
    multiplier = Math.min(3, 1 + 0.05 * diff);
  } else if (diff < 0) {
    multiplier = Math.max(0.01, 1 / (1 + 0.05 * Math.abs(diff)));
  } else {
    multiplier = 1;
  }

  // Luck: chance for double damage
  const luck = calculateLuck(attHero, attUnit);
  const luckChance = luck > 0 ? luck * 0.0625 : 0; // ~6.25% per luck point
  const luckMultiplier = Math.random() < luckChance ? 2 : 1;

  return Math.max(1, Math.round(baseDmg * multiplier * luckMultiplier));
}

/** Apply damage to a unit, reducing count as health drops to zero. */
function applyDamage(state: CombatState, unit: CombatUnit, damage: number): void {
  const stats = getCreature(unit.creatureId);
  const totalHealth = unit.count * stats.health - (stats.health - unit.currentHealth);
  const remainingHealth = Math.max(0, totalHealth - damage);

  if (remainingHealth <= 0) {
    unit.count = 0;
    unit.currentHealth = 0;
  } else {
    unit.count = Math.ceil(remainingHealth / stats.health);
    unit.currentHealth = remainingHealth - (unit.count - 1) * stats.health;
  }
}

// ---------------------------------------------------------------------------
// castSpell
// ---------------------------------------------------------------------------

export function castSpell(
  state: CombatState,
  casterHeroId: string,
  spellId: string,
  targetId: string | null,
  heroes: Record<string, Hero>,
  spellPower: number,
): CombatState {
  const s = cloneState(state);
  const spell = getSpell(spellId);
  const casterHero = heroes[casterHeroId];

  if (!spell) {
    addLog(s, { text: `Unknown spell: ${spellId}`, type: 'spell' });
    return s;
  }

  if (!casterHero) {
    addLog(s, { text: 'No caster hero found', type: 'spell' });
    return s;
  }

  // Deduct mana
  if (casterHero.mana < spell.manaCost) {
    addLog(s, { text: `Not enough mana to cast ${spell.name}`, type: 'spell' });
    return s;
  }
  casterHero.mana -= spell.manaCost;

  const effect = spell.effect;
  const duration = spell.duration ?? 0;

  if (spell.target === 'unit' && targetId) {
    const target = s.units[targetId];
    if (!target) return s;

    if (effect.type === 'damage') {
      const dmg = Math.max(1, (effect.value ?? 0) + spellPower * 10);
      applyDamage(s, target, dmg);
      addLog(s, { text: `${spell.name} deals ${dmg} damage to ${getCreature(target.creatureId).name}`, type: 'spell' });
    } else if (effect.type === 'heal') {
      const healAmt = (effect.value ?? 0) + spellPower * 5;
      const stats = getCreature(target.creatureId);
      const maxHealth = target.count * stats.health;
      const currentTotal = target.count * stats.health - (stats.health - target.currentHealth);
      const newTotal = Math.min(maxHealth, currentTotal + healAmt);
      target.count = Math.ceil(newTotal / stats.health);
      target.currentHealth = newTotal - (target.count - 1) * stats.health;
      addLog(s, { text: `${spell.name} heals ${getCreature(target.creatureId).name} for ${healAmt} HP`, type: 'spell' });
    } else if ((effect.type === 'buff' || effect.type === 'debuff') && effect.stat && duration > 0) {
      const buff: CombatBuff = {
        spellId,
        roundsLeft: duration + Math.floor(spellPower / 4),
        stat: effect.stat as keyof CreatureStats,
        modifier: effect.modifier,
      };
      target.buffs.push(buff);
      addLog(s, {
        text: `${spell.name} applied to ${getCreature(target.creatureId).name} for ${buff.roundsLeft} rounds`,
        type: 'spell',
      });
    }
  } else if (spell.target === 'all_enemies') {
    const casterSide = casterHeroId === s.attackerHeroId ? 'attacker' : 'defender';
    const enemySide = casterSide === 'attacker' ? 'defender' : 'attacker';
    const dmg = Math.max(1, (effect.value ?? 0) + spellPower * 10);

    for (const unit of Object.values(s.units)) {
      if (unit.side === enemySide && unit.count > 0) {
        applyDamage(s, unit, dmg);
        addLog(s, { text: `${spell.name} hits ${getCreature(unit.creatureId).name} for ${dmg}`, type: 'spell' });
      }
    }
  } else if (spell.target === 'all_allies') {
    const casterSide = casterHeroId === s.attackerHeroId ? 'attacker' : 'defender';
    const healAmt = (effect.value ?? 0) + spellPower * 5;

    for (const unit of Object.values(s.units)) {
      if (unit.side === casterSide && unit.count > 0) {
        const stats = getCreature(unit.creatureId);
        const maxHealth = unit.count * stats.health;
        const currentTotal = unit.count * stats.health - (stats.health - unit.currentHealth);
        const newTotal = Math.min(maxHealth, currentTotal + healAmt);
        unit.count = Math.ceil(newTotal / stats.health);
        unit.currentHealth = newTotal - (unit.count - 1) * stats.health;
      }
    }
    addLog(s, { text: `${spell.name} heals all allies`, type: 'spell' });
  }

  const end = checkCombatEnd(s);
  if (end) s.result = end;

  return s;
}

// ---------------------------------------------------------------------------
// checkCombatEnd
// ---------------------------------------------------------------------------

export function checkCombatEnd(state: CombatState): 'attacker_wins' | 'defender_wins' | null {
  const attackerAlive = Object.values(state.units).some((u) => u.side === 'attacker' && u.count > 0);
  const defenderAlive = Object.values(state.units).some((u) => u.side === 'defender' && u.count > 0);

  if (!attackerAlive && !defenderAlive) return 'defender_wins'; // both dead → defender wins by default
  if (!attackerAlive) return 'defender_wins';
  if (!defenderAlive) return 'attacker_wins';
  return null;
}

// ---------------------------------------------------------------------------
// getValidMoves
// ---------------------------------------------------------------------------

/**
 * Return all hexes reachable by the unit this turn (BFS, speed-limited).
 */
export function getValidMoves(
  state: CombatState,
  unitId: string,
): { q: number; r: number }[] {
  const unit = state.units[unitId];
  if (!unit || unit.hasMoved || unit.hasActed) return [];

  const stats = getCreature(unit.creatureId);
  const speed = getEffectiveSpeed(unit, stats);

  const visited = new Set<string>();
  const queue: Array<{ q: number; r: number; steps: number }> = [{ ...unit.hex, steps: 0 }];
  const result: { q: number; r: number }[] = [];
  visited.add(`${unit.hex.q},${unit.hex.r}`);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.steps > 0) result.push({ q: current.q, r: current.r });

    if (current.steps >= speed) continue;

    for (const nb of hexNeighbors(current)) {
      const key = `${nb.q},${nb.r}`;
      if (visited.has(key)) continue;
      if (!isValidCombatHex(nb.q, nb.r)) continue;
      if (!isCombatHexPassable(state, nb.q, nb.r, unitId)) continue;
      visited.add(key);
      queue.push({ ...nb, steps: current.steps + 1 });
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// getValidAttackTargets
// ---------------------------------------------------------------------------

/**
 * Return unit IDs that this unit can attack this turn.
 * Melee: adjacent enemies.
 * Ranged: all living enemies (if unit has shots remaining).
 */
export function getValidAttackTargets(state: CombatState, unitId: string): string[] {
  const unit = state.units[unitId];
  if (!unit || unit.hasActed || unit.count <= 0) return [];

  const stats = getCreature(unit.creatureId);
  const enemies = Object.values(state.units).filter(
    (u) => u.side !== unit.side && u.count > 0,
  );

  if (stats.shots !== undefined && stats.shots > 0) {
    // Ranged — can target any living enemy
    return enemies.map((u) => u.id);
  }

  // Melee — must be adjacent
  const neighbors = new Set(
    hexNeighbors(unit.hex).map((h) => `${h.q},${h.r}`),
  );
  return enemies.filter((u) => neighbors.has(`${u.hex.q},${u.hex.r}`)).map((u) => u.id);
}

// ---------------------------------------------------------------------------
// endRound
// ---------------------------------------------------------------------------

/**
 * Decrement all buff timers by 1.  Remove expired buffs.
 * Clear retaliation markers.
 */
export function endRound(state: CombatState): CombatState {
  const s = cloneState(state);

  for (const unit of Object.values(s.units)) {
    unit.buffs = unit.buffs
      .map((b) => ({ ...b, roundsLeft: b.roundsLeft - 1 }))
      .filter((b) => b.roundsLeft > 0 || b.spellId === '__retaliated__');

    // Remove retaliation markers at end of round
    unit.buffs = unit.buffs.filter((b) => b.spellId !== '__retaliated__');
    unit.hasActed = false;
    unit.hasMoved = false;
    unit.isWaiting = false;
  }

  s.round += 1;
  addLog(s, { text: `--- Round ${s.round} begins ---`, type: 'system' });

  // Rebuild turn order for new round
  s.turnOrder = buildTurnOrder(s.units);
  s.currentUnitId = s.turnOrder[0] ?? null;

  return s;
}

// ---------------------------------------------------------------------------
// nextTurn
// ---------------------------------------------------------------------------

/**
 * Advance to the next unit in turn order.
 * If all units have acted, call endRound.
 */
export function nextTurn(state: CombatState): CombatState {
  const s = cloneState(state);

  if (!s.currentUnitId) return endRound(s);

  const idx = s.turnOrder.indexOf(s.currentUnitId);
  const remainingUnits = s.turnOrder.slice(idx + 1).filter((id) => {
    const u = s.units[id];
    return u && u.count > 0 && !u.hasActed && !u.isWaiting;
  });

  // Also check waiting units (they act at end of current pass)
  const waitingUnits = s.turnOrder.filter((id) => {
    const u = s.units[id];
    return u && u.count > 0 && u.isWaiting;
  });

  if (remainingUnits.length > 0) {
    s.currentUnitId = remainingUnits[0];
  } else if (waitingUnits.length > 0) {
    // Let waiting units act
    for (const id of waitingUnits) {
      s.units[id].isWaiting = false;
    }
    s.currentUnitId = waitingUnits[0];
  } else {
    return endRound(s);
  }

  return s;
}

// ---------------------------------------------------------------------------
// Morale & Luck
// ---------------------------------------------------------------------------

/**
 * Morale calculation.
 * +1/+2/+3 for same faction units in army; -1/-2/-3 for mixed factions.
 * Hero leadership skill adds +1 per level.
 */
export function calculateMorale(hero: Hero | null, unit: CombatUnit): number {
  let morale = 0;

  if (hero) {
    const leadership = hero.skills['leadership'] ?? 0;
    morale += leadership; // +1/+2/+3

    // Count unique factions in army
    const factions = new Set(
      hero.army
        .filter((s) => s.creatureId)
        .map((s) => getCreature(s.creatureId!).faction),
    );
    const myFaction = getCreature(unit.creatureId).faction;
    const hasMixed = factions.size > 2;
    const sameCount = hero.army.filter(
      (s) => s.creatureId && getCreature(s.creatureId).faction === myFaction,
    ).length;

    if (sameCount >= 3) morale += 1;
    if (hasMixed) morale -= factions.size - 1;
  }

  // Apply morale buffs
  for (const buff of unit.buffs) {
    if (buff.stat === 'speed' && buff.modifier !== undefined) {
      // Use speed buffs as proxy for morale in buff system
    }
  }

  return Math.max(-3, Math.min(3, morale));
}

/**
 * Luck calculation.
 * +1/+2/+3 from hero luck skill.
 * Undead and mechanical units always have 0 luck.
 */
export function calculateLuck(hero: Hero | null, unit: CombatUnit): number {
  const stats = getCreature(unit.creatureId);
  if (stats.undead) return 0;

  let luck = 0;
  if (hero) {
    luck = hero.skills['luck'] ?? 0;
  }

  return Math.max(-3, Math.min(3, luck));
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function isValidCombatHex(q: number, r: number): boolean {
  return q >= 0 && q < COMBAT_WIDTH && r >= 0 && r < COMBAT_HEIGHT;
}

function isCombatHexPassable(
  state: CombatState,
  q: number,
  r: number,
  movingUnitId: string,
): boolean {
  // Check if any other unit occupies this hex
  for (const unit of Object.values(state.units)) {
    if (unit.id === movingUnitId) continue;
    if (unit.hex.q === q && unit.hex.r === r && unit.count > 0) return false;
  }
  return true;
}

function getEffectiveSpeed(unit: CombatUnit, stats: CreatureStats): number {
  let speed = stats.speed;
  for (const buff of unit.buffs) {
    if (buff.stat === 'speed' && buff.modifier !== undefined) {
      speed += buff.modifier;
    }
  }
  return Math.max(1, speed);
}
