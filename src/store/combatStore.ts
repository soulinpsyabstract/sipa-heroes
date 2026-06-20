import { create } from 'zustand';
import { CombatState, CombatUnit, CombatLogEntry } from '../types';
import {
  moveUnit,
  attackUnit,
  castSpell,
  nextTurn,
  endRound,
  getValidMoves,
  getValidAttackTargets,
  buildTurnOrder,
} from '../engine/combat';

// ─── store interface ──────────────────────────────────────────────────────────

interface CombatStore {
  state: CombatState | null;
  selectedUnitId: string | null;
  validMoves: { q: number; r: number }[];
  validTargets: string[];

  // Legacy fields kept from stub (used by existing UI)
  hoveredHex: { q: number; r: number } | null;

  // New actions per spec
  initializeCombat: (combatState: CombatState) => void;
  selectUnit: (unitId: string | null) => void;
  moveSelectedUnit: (q: number, r: number) => void;
  attackTarget: (targetId: string, heroes: Record<string, any>) => void;
  castSpell: (spellId: string, targetId: string | null, casterHeroId: string, heroes: Record<string, any>) => void;
  waitUnit: () => void;
  defendUnit: () => void;
  retreatHero: () => void;
  surrenderHero: () => void;
  endCurrentTurn: () => void;
  clearCombat: () => void;

  // Legacy actions kept from stub (used by existing UI)
  setHoveredHex: (hex: { q: number; r: number } | null) => void;
  moveUnit: (unitId: string, q: number, r: number) => void;
  attackUnit: (attackerId: string, targetId: string, damage: number) => void;
  addLogEntry: (entry: CombatLogEntry) => void;
  endTurn: () => void;
  retreat: () => void;
  surrender: () => void;

  // Derived convenience (read from state.combat for UI)
  combat: CombatState;
}

// ─── mock units for initial/dev state ────────────────────────────────────────

const MOCK_UNITS: Record<string, CombatUnit> = {
  'att-0': { id: 'att-0', creatureId: 'pikeman',   count: 20, currentHealth: 10, ownerId: 0, side: 'attacker', hex: { q: 1, r: 1 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'att-1': { id: 'att-1', creatureId: 'archer',    count: 12, currentHealth: 10, ownerId: 0, side: 'attacker', hex: { q: 1, r: 3 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'att-2': { id: 'att-2', creatureId: 'griffin',   count: 4,  currentHealth: 25, ownerId: 0, side: 'attacker', hex: { q: 2, r: 5 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'att-3': { id: 'att-3', creatureId: 'swordsman', count: 8,  currentHealth: 25, ownerId: 0, side: 'attacker', hex: { q: 1, r: 7 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'def-0': { id: 'def-0', creatureId: 'imp',       count: 30, currentHealth: 4,  ownerId: 1, side: 'defender', hex: { q: 9, r: 1 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'def-1': { id: 'def-1', creatureId: 'gog',       count: 15, currentHealth: 13, ownerId: 1, side: 'defender', hex: { q: 9, r: 3 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'def-2': { id: 'def-2', creatureId: 'hellhound', count: 6,  currentHealth: 25, ownerId: 1, side: 'defender', hex: { q: 9, r: 5 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
  'def-3': { id: 'def-3', creatureId: 'demon',     count: 3,  currentHealth: 35, ownerId: 1, side: 'defender', hex: { q: 9, r: 7 }, hasActed: false, hasMoved: false, isWaiting: false, buffs: [] },
};

const MOCK_COMBAT_STATE: CombatState = {
  isActive: true,
  round: 1,
  turnOrder: ['att-0', 'def-0', 'att-1', 'def-1', 'att-2', 'def-2', 'att-3', 'def-3'],
  currentUnitId: 'att-0',
  attackerHeroId: 'hero-1',
  defenderHeroId: null,
  units: MOCK_UNITS,
  log: [
    { round: 1, text: 'Combat begins!', type: 'system' },
    { round: 1, text: 'Player 1 attacks!', type: 'system' },
  ],
  result: undefined,
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function appendLog(state: CombatState, entry: CombatLogEntry): CombatState {
  return { ...state, log: [...state.log.slice(-49), entry] };
}

/** Remove dead units (count === 0) and return updated state */
function pruneDeadUnits(state: CombatState): CombatState {
  const deadIds = Object.values(state.units)
    .filter((u) => u.count <= 0)
    .map((u) => u.id);

  if (deadIds.length === 0) return state;

  const units = { ...state.units };
  const deathLogs: CombatLogEntry[] = deadIds.map((id) => ({
    round: state.round,
    text: `${units[id].creatureId} stack is destroyed!`,
    type: 'death' as const,
  }));
  deadIds.forEach((id) => delete units[id]);

  const turnOrder = state.turnOrder.filter((id) => units[id]);

  return {
    ...state,
    units,
    turnOrder,
    log: [...state.log.slice(-49), ...deathLogs],
  };
}

/** Check if one side has been wiped out */
function checkCombatOver(state: CombatState): CombatState {
  const alive = Object.values(state.units);
  const attackersAlive = alive.some((u) => u.side === 'attacker');
  const defendersAlive = alive.some((u) => u.side === 'defender');

  if (!attackersAlive) {
    return { ...state, result: 'defender_wins', isActive: false };
  }
  if (!defendersAlive) {
    return { ...state, result: 'attacker_wins', isActive: false };
  }
  return state;
}

// ─── store ────────────────────────────────────────────────────────────────────

export const useCombatStore = create<CombatStore>((set, get) => ({
  state: MOCK_COMBAT_STATE,
  selectedUnitId: null,
  validMoves: [],
  validTargets: [],
  hoveredHex: null,

  // Derived field that mirrors state for legacy UI compatibility
  get combat(): CombatState {
    return get().state ?? MOCK_COMBAT_STATE;
  },

  // ── initializeCombat ──────────────────────────────────────────────────────

  initializeCombat: (combatState) => {
    set({
      state: combatState,
      selectedUnitId: null,
      validMoves: [],
      validTargets: [],
    });
  },

  // ── selectUnit ────────────────────────────────────────────────────────────

  selectUnit: (unitId) => {
    const { state } = get();
    if (!state || !unitId) {
      set({ selectedUnitId: null, validMoves: [], validTargets: [] });
      return;
    }

    let moves: { q: number; r: number }[] = [];
    let targets: string[] = [];

    try {
      moves = getValidMoves(state, unitId);
    } catch { /* engine stub */ }

    try {
      targets = getValidAttackTargets(state, unitId);
    } catch { /* engine stub */ }

    set({ selectedUnitId: unitId, validMoves: moves, validTargets: targets });
  },

  // ── moveSelectedUnit ──────────────────────────────────────────────────────

  moveSelectedUnit: (q, r) => {
    const { state, selectedUnitId } = get();
    if (!state || !selectedUnitId) return;

    let newState: CombatState;
    try {
      newState = moveUnit(state, selectedUnitId, { q, r });
    } catch {
      // Fallback: direct position update
      const unit = state.units[selectedUnitId];
      if (!unit) return;
      newState = {
        ...state,
        units: {
          ...state.units,
          [selectedUnitId]: { ...unit, hex: { q, r }, hasMoved: true },
        },
        log: [...state.log.slice(-49), {
          round: state.round,
          text: `${unit.creatureId} moves to (${q},${r}).`,
          type: 'move' as const,
        }],
      };
    }

    set({ state: newState, validMoves: [], validTargets: [] });
  },

  // ── attackTarget ──────────────────────────────────────────────────────────

  attackTarget: (targetId, heroes) => {
    const { state, selectedUnitId } = get();
    if (!state || !selectedUnitId) return;

    let newState: CombatState;
    try {
      newState = attackUnit(state, selectedUnitId, targetId, heroes);
    } catch {
      // Fallback: simple damage calc
      const attacker = state.units[selectedUnitId];
      const target = state.units[targetId];
      if (!attacker || !target) return;

      const damage = Math.max(1, attacker.count * 3);
      const newHealth = target.currentHealth - damage;
      const healthPerUnit = 10; // approximation
      const newCount = newHealth <= 0
        ? Math.max(0, target.count - Math.ceil(Math.abs(newHealth) / healthPerUnit))
        : target.count;

      newState = appendLog(
        {
          ...state,
          units: {
            ...state.units,
            [selectedUnitId]: { ...attacker, hasActed: true },
            [targetId]: {
              ...target,
              currentHealth: newHealth <= 0 ? healthPerUnit : newHealth,
              count: newCount,
            },
          },
        },
        {
          round: state.round,
          text: `${attacker.creatureId} attacks ${target.creatureId} for ${damage} damage!`,
          type: 'attack',
        },
      );
    }

    newState = pruneDeadUnits(newState);
    newState = checkCombatOver(newState);

    set({ state: newState, selectedUnitId: null, validMoves: [], validTargets: [] });
  },

  // ── castSpell ─────────────────────────────────────────────────────────────

  castSpell: (spellId, targetId, casterHeroId, heroes) => {
    const { state } = get();
    if (!state) return;

    let newState: CombatState;
    try {
      newState = castSpell(state, spellId, targetId, casterHeroId, heroes);
    } catch {
      // Fallback: log only
      newState = appendLog(state, {
        round: state.round,
        text: `${casterHeroId} casts ${spellId}${targetId ? ` on ${targetId}` : ''}.`,
        type: 'spell',
      });
    }

    newState = pruneDeadUnits(newState);
    newState = checkCombatOver(newState);

    set({ state: newState });
  },

  // ── waitUnit ──────────────────────────────────────────────────────────────

  waitUnit: () => {
    const { state } = get();
    if (!state?.currentUnitId) return;

    const unitId = state.currentUnitId;
    const unit = state.units[unitId];
    if (!unit) return;

    // Move current unit to end of turn order
    const newOrder = state.turnOrder.filter((id) => id !== unitId);
    newOrder.push(unitId);

    const nextUnitId = newOrder[0] ?? null;

    const newState = appendLog(
      {
        ...state,
        turnOrder: newOrder,
        currentUnitId: nextUnitId,
        units: { ...state.units, [unitId]: { ...unit, isWaiting: true } },
      },
      { round: state.round, text: `${unit.creatureId} waits.`, type: 'system' },
    );

    set({ state: newState, selectedUnitId: null, validMoves: [], validTargets: [] });
  },

  // ── defendUnit ────────────────────────────────────────────────────────────

  defendUnit: () => {
    const { state } = get();
    if (!state?.currentUnitId) return;

    const unitId = state.currentUnitId;
    const unit = state.units[unitId];
    if (!unit) return;

    const defBuff = { spellId: 'defend', roundsLeft: 1, stat: 'defense' as any, modifier: 0.2 };

    const updatedUnit = {
      ...unit,
      hasActed: true,
      buffs: [...unit.buffs.filter((b) => b.spellId !== 'defend'), defBuff],
    };

    const newState = appendLog(
      { ...state, units: { ...state.units, [unitId]: updatedUnit } },
      { round: state.round, text: `${unit.creatureId} defends (+20% defense this round).`, type: 'system' },
    );

    set({ state: newState, selectedUnitId: null, validMoves: [], validTargets: [] });
    // Advance to next unit
    get().endCurrentTurn();
  },

  // ── retreatHero ───────────────────────────────────────────────────────────

  retreatHero: () => {
    const { state } = get();
    if (!state) return;

    const newState = appendLog(
      { ...state, result: 'retreat', isActive: false },
      { round: state.round, text: 'Attacker retreats from battle!', type: 'system' },
    );

    set({ state: newState, selectedUnitId: null, validMoves: [], validTargets: [] });
  },

  // ── surrenderHero ─────────────────────────────────────────────────────────

  surrenderHero: () => {
    const { state } = get();
    if (!state) return;

    const newState = appendLog(
      { ...state, result: 'surrender', isActive: false },
      { round: state.round, text: 'Attacker surrenders!', type: 'system' },
    );

    set({ state: newState, selectedUnitId: null, validMoves: [], validTargets: [] });
  },

  // ── endCurrentTurn ────────────────────────────────────────────────────────

  endCurrentTurn: () => {
    const { state } = get();
    if (!state?.isActive) return;

    let newState = state;

    // Mark current unit as acted
    if (state.currentUnitId) {
      const unit = state.units[state.currentUnitId];
      if (unit) {
        newState = {
          ...newState,
          units: {
            ...newState.units,
            [state.currentUnitId]: { ...unit, hasActed: true },
          },
        };
      }
    }

    // Remove current unit from front of order
    const remaining = newState.turnOrder.filter((id) => id !== state.currentUnitId);

    // Check if all units have acted
    const allActed = Object.values(newState.units).every((u) => u.hasActed || u.isWaiting);

    if (allActed || remaining.length === 0) {
      // End of round: tick buffs, rebuild turn order
      let endedState: CombatState;
      try {
        endedState = endRound(newState);
      } catch {
        // Fallback end-of-round processing
        const tickedUnits: Record<string, CombatUnit> = {};
        for (const [id, unit] of Object.entries(newState.units)) {
          const buffs = unit.buffs
            .map((b) => ({ ...b, roundsLeft: b.roundsLeft - 1 }))
            .filter((b) => b.roundsLeft > 0);
          tickedUnits[id] = { ...unit, hasActed: false, hasMoved: false, isWaiting: false, buffs };
        }
        endedState = {
          ...newState,
          units: tickedUnits,
          round: newState.round + 1,
          log: [...newState.log.slice(-49), {
            round: newState.round,
            text: `--- Round ${newState.round + 1} begins ---`,
            type: 'system' as const,
          }],
        };
      }

      // Rebuild turn order for next round
      let newOrder: string[];
      try {
        newOrder = buildTurnOrder(endedState);
      } catch {
        newOrder = Object.keys(endedState.units);
      }

      endedState = { ...endedState, turnOrder: newOrder, currentUnitId: newOrder[0] ?? null };
      endedState = checkCombatOver(endedState);

      set({ state: endedState, selectedUnitId: null, validMoves: [], validTargets: [] });
    } else {
      // Move to next unit in turn order
      let nextState: CombatState;
      try {
        nextState = nextTurn(newState);
      } catch {
        const nextId = remaining[0] ?? null;
        nextState = { ...newState, turnOrder: remaining, currentUnitId: nextId };
      }

      set({ state: nextState, selectedUnitId: null, validMoves: [], validTargets: [] });
    }
  },

  // ── clearCombat ───────────────────────────────────────────────────────────

  clearCombat: () => {
    set({ state: null, selectedUnitId: null, validMoves: [], validTargets: [] });
  },

  // ── legacy actions (kept for existing UI) ─────────────────────────────────

  setHoveredHex: (hex) => set({ hoveredHex: hex }),

  moveUnit: (unitId, q, r) => {
    const { state } = get();
    if (!state) return;
    const unit = state.units[unitId];
    if (!unit) return;
    set({
      state: {
        ...state,
        units: { ...state.units, [unitId]: { ...unit, hex: { q, r }, hasMoved: true } },
      },
    });
  },

  attackUnit: (attackerId, targetId, damage) => {
    const { state } = get();
    if (!state) return;
    const target = state.units[targetId];
    if (!target) return;

    const newHealth = target.currentHealth - damage;
    const newCount = newHealth <= 0 ? Math.max(0, target.count - 1) : target.count;
    const entry: CombatLogEntry = {
      round: state.round,
      text: `${attackerId} attacks ${targetId} for ${damage} damage!`,
      type: 'attack',
    };

    let newState: CombatState = {
      ...state,
      units: {
        ...state.units,
        [attackerId]: { ...state.units[attackerId], hasActed: true },
        [targetId]: { ...target, currentHealth: newHealth <= 0 ? target.currentHealth : newHealth, count: newCount },
      },
      log: [...state.log.slice(-49), entry],
    };

    newState = pruneDeadUnits(newState);
    newState = checkCombatOver(newState);
    set({ state: newState });
  },

  addLogEntry: (entry) => {
    const { state } = get();
    if (!state) return;
    set({ state: appendLog(state, entry) });
  },

  endTurn: () => get().endCurrentTurn(),

  retreat: () => get().retreatHero(),

  surrender: () => get().surrenderHero(),
}));
