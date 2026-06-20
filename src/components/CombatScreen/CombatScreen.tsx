import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useCombatStore } from '../../store/combatStore';
import { useGameStore } from '../../store/gameStore';
import { hexToPixel, pixelToHex, hexesInRange, hexDistance } from '../../engine/hex';
import { CombatUnit } from '../../types';

const HEX_SIZE = 38;
const COLS = 11;
const ROWS = 9;
const CANVAS_W = 700;
const CANVAS_H = 500;
const PANEL_W = 250;

// Flat-top corners
function hexCorners(cx: number, cy: number, size: number): [number, number][] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * 60 * i;
    return [cx + size * Math.cos(a), cy + size * Math.sin(a)] as [number, number];
  });
}

function fillHex(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string, stroke?: string) {
  const c = hexCorners(cx, cy, size);
  ctx.beginPath();
  ctx.moveTo(c[0][0], c[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(c[i][0], c[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

// Obstacle positions (fixed layout)
const OBSTACLES = new Set(['2,2', '2,6', '5,4', '8,2', '8,6']);

const FACTION_EMOJIS: Record<string, string[]> = {
  castle:     ['⚔️', '🏹', '🦅', '🛡️', '🙏', '🐴', '👼'],
  rampart:    ['🧝', '🌲', '🦄', '🧙', '🦌', '🐻', '🐉'],
  tower:      ['🧪', '🤖', '⚡', '🧬', '🔭', '🛸', '🌩️'],
  inferno:    ['👿', '🔥', '🐕', '😈', '👹', '🧞', '😈'],
  necropolis: ['💀', '🧟', '👻', '🧛', '🦇', '🖤', '🐉'],
  dungeon:    ['🗡️', '🦂', '🐍', '🧌', '🐲', '👁️', '🕸️'],
  stronghold: ['🪓', '🐗', '🐺', '🦍', '🐊', '🦁', '🐘'],
  fortress:   ['🐸', '🐢', '🦎', '🐊', '🦕', '🐍', '🐉'],
  conflux:    ['💧', '🌪️', '🔥', '🌍', '🌟', '☄️', '🌈'],
};

const SPELL_SCHOOL_EMOJI: Record<string, string> = {
  fire: '🔥', earth: '🌍', water: '💧', air: '🌪️',
};

function getUnitEmoji(unit: CombatUnit, heroes: ReturnType<typeof useGameStore.getState>['heroes']): string {
  // Derive faction from hero side
  const heroId = unit.side === 'attacker' ? 'hero-1' : null;
  const hero = heroId ? heroes[heroId] : null;
  const faction = hero?.faction ?? (unit.side === 'attacker' ? 'castle' : 'inferno');
  const emojis = FACTION_EMOJIS[faction] ?? FACTION_EMOJIS['castle'];
  // tier based on creature id heuristic: use hash
  const hash = unit.creatureId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return emojis[hash % emojis.length];
}

// Convert combat hex to canvas pixel center (offset layout)
function combatHexToPixel(q: number, r: number): { x: number; y: number } {
  const offsetX = HEX_SIZE + 10;
  const offsetY = HEX_SIZE + 10;
  const px = hexToPixel(q, r, HEX_SIZE);
  return { x: px.x + offsetX, y: px.y + offsetY };
}

function canvasToHex(canvasX: number, canvasY: number): { q: number; r: number } {
  const offsetX = HEX_SIZE + 10;
  const offsetY = HEX_SIZE + 10;
  return pixelToHex(canvasX - offsetX, canvasY - offsetY, HEX_SIZE);
}

export default function CombatScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const { combat, selectedUnitId, hoveredHex, selectUnit, setHoveredHex, moveUnit, attackUnit, waitUnit, defendUnit, endTurn, retreat, surrender } = useCombatStore();
  const { heroes } = useGameStore();
  const [blinkOn, setBlinkOn] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setBlinkOn((v) => !v), 600);
    return () => clearInterval(id);
  }, []);

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [combat.log.length]);

  const unitAtHex = useCallback(
    (q: number, r: number): CombatUnit | null => {
      return Object.values(combat.units).find((u) => u.hex.q === q && u.hex.r === r && u.count > 0) ?? null;
    },
    [combat.units],
  );

  const currentUnit = combat.currentUnitId ? combat.units[combat.currentUnitId] : null;

  const validMoves = useCallback((): Set<string> => {
    if (!currentUnit || currentUnit.hasActed) return new Set();
    const speed = 4; // simplified
    const inRange = hexesInRange(currentUnit.hex, speed);
    const result = new Set<string>();
    for (const h of inRange) {
      if (h.q < 0 || h.r < 0 || h.q >= COLS || h.r >= ROWS) continue;
      const key = `${h.q},${h.r}`;
      if (OBSTACLES.has(key)) continue;
      if (unitAtHex(h.q, h.r)) continue;
      result.add(key);
    }
    return result;
  }, [currentUnit, unitAtHex]);

  const validAttacks = useCallback((): Set<string> => {
    if (!currentUnit || currentUnit.hasActed) return new Set();
    const result = new Set<string>();
    for (const unit of Object.values(combat.units)) {
      if (unit.side === currentUnit.side || unit.count === 0) continue;
      const dist = hexDistance(currentUnit.hex, unit.hex);
      if (dist <= 1) result.add(`${unit.hex.q},${unit.hex.r}`);
    }
    return result;
  }, [currentUnit, combat.units]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#1a0f0a';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const moves = validMoves();
    const attacks = validAttacks();

    for (let q = 0; q < COLS; q++) {
      for (let r = 0; r < ROWS; r++) {
        const { x: cx, y: cy } = combatHexToPixel(q, r);
        if (cx < -HEX_SIZE || cx > CANVAS_W + HEX_SIZE) continue;
        if (cy < -HEX_SIZE || cy > CANVAS_H + HEX_SIZE) continue;

        const key = `${q},${r}`;
        // Checkerboard base
        const isLight = (q + r) % 2 === 0;
        const baseColor = isLight ? '#3d2b1f' : '#2a1f16';

        if (OBSTACLES.has(key)) {
          fillHex(ctx, cx, cy, HEX_SIZE - 1, '#2a2a2a', '#1a1a1a');
          ctx.font = `${HEX_SIZE * 0.65}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🪨', cx, cy);
          continue;
        }

        let tileColor = baseColor;
        let strokeColor = 'rgba(0,0,0,0.3)';

        if (moves.has(key)) { tileColor = 'rgba(30,80,200,0.55)'; strokeColor = 'rgba(50,120,255,0.7)'; }
        if (attacks.has(key)) { tileColor = 'rgba(180,30,30,0.55)'; strokeColor = 'rgba(220,50,50,0.7)'; }

        fillHex(ctx, cx, cy, HEX_SIZE - 1, tileColor, strokeColor);

        // Hover highlight
        if (hoveredHex && hoveredHex.q === q && hoveredHex.r === r) {
          const c = hexCorners(cx, cy, HEX_SIZE - 1);
          ctx.beginPath();
          ctx.moveTo(c[0][0], c[0][1]);
          for (let i = 1; i < 6; i++) ctx.lineTo(c[i][0], c[i][1]);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255,255,255,0.7)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    // Draw units
    for (const unit of Object.values(combat.units)) {
      if (unit.count === 0) continue;
      const { x: cx, y: cy } = combatHexToPixel(unit.hex.q, unit.hex.r);
      const isActive = unit.id === combat.currentUnitId;
      const isSelected = unit.id === selectedUnitId;

      if (isActive && !blinkOn) {
        // blink: draw dim hex only
        fillHex(ctx, cx, cy, HEX_SIZE - 2, 'rgba(255,215,0,0.2)');
      } else {
        // Active glow
        if (isActive) fillHex(ctx, cx, cy, HEX_SIZE - 1, 'rgba(255,215,0,0.25)', '#ffd700');
        if (isSelected) fillHex(ctx, cx, cy, HEX_SIZE - 1, 'rgba(100,180,255,0.25)', '#64b4ff');
        if (unit.isWaiting) fillHex(ctx, cx, cy, HEX_SIZE - 1, 'rgba(200,200,100,0.2)', '#ddd');

        const emoji = getUnitEmoji(unit, heroes);
        ctx.font = `${HEX_SIZE * 0.72}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, cx, cy - 2);

        // Count badge
        ctx.fillStyle = unit.side === 'attacker' ? '#2255aa' : '#aa2222';
        ctx.beginPath();
        ctx.roundRect(cx + HEX_SIZE * 0.28, cy + HEX_SIZE * 0.35, 22, 14, 4);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(unit.count), cx + HEX_SIZE * 0.28 + 11, cy + HEX_SIZE * 0.35 + 7);

        // Health bar
        const maxHp = 10; // simplified
        const pct = Math.max(0, unit.currentHealth / maxHp);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(cx - 14, cy - HEX_SIZE + 4, 28, 4);
        ctx.fillStyle = pct > 0.5 ? '#4caf50' : pct > 0.25 ? '#ff9800' : '#f44336';
        ctx.fillRect(cx - 14, cy - HEX_SIZE + 4, 28 * pct, 4);
      }
    }

    // Active unit border on its hex
    if (currentUnit) {
      const { x: cx, y: cy } = combatHexToPixel(currentUnit.hex.q, currentUnit.hex.r);
      const c = hexCorners(cx, cy, HEX_SIZE - 1);
      ctx.beginPath();
      ctx.moveTo(c[0][0], c[0][1]);
      for (let i = 1; i < 6; i++) ctx.lineTo(c[i][0], c[i][1]);
      ctx.closePath();
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }, [combat, selectedUnitId, hoveredHex, blinkOn, validMoves, validAttacks, heroes, currentUnit]);

  useEffect(() => {
    const loop = () => { render(); rafRef.current = requestAnimationFrame(loop); };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [render]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current!.getBoundingClientRect();
      const { q, r } = canvasToHex(e.clientX - rect.left, e.clientY - rect.top);
      if (q < 0 || r < 0 || q >= COLS || r >= ROWS) return;

      const clickedUnit = unitAtHex(q, r);
      if (clickedUnit) {
        if (clickedUnit.side === currentUnit?.side) {
          selectUnit(clickedUnit.id);
        } else if (currentUnit && !currentUnit.hasActed) {
          const dist = hexDistance(currentUnit.hex, { q, r });
          if (dist <= 1) {
            attackUnit(currentUnit.id, clickedUnit.id, Math.floor(Math.random() * 10) + 5);
          }
        }
        return;
      }

      const moves = validMoves();
      if (currentUnit && !currentUnit.hasActed && moves.has(`${q},${r}`)) {
        moveUnit(currentUnit.id, q, r);
      }
    },
    [currentUnit, unitAtHex, validMoves, selectUnit, moveUnit, attackUnit],
  );

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current!.getBoundingClientRect();
      const { q, r } = canvasToHex(e.clientX - rect.left, e.clientY - rect.top);
      if (q >= 0 && r >= 0 && q < COLS && r < ROWS) {
        setHoveredHex({ q, r });
      } else {
        setHoveredHex(null);
      }
    },
    [setHoveredHex],
  );

  const activeHero = combat.attackerHeroId ? heroes[combat.attackerHeroId] : null;
  const spells = activeHero?.spellbook ?? [];

  const logTypeColor: Record<string, string> = {
    attack: '#ff9966', spell: '#cc88ff', move: '#88ccff', death: '#ff4444', system: '#aaaaaa',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: '#0d0d1a', color: '#e0d0b0', fontFamily: 'serif', userSelect: 'none' }}>
      {/* Top row: canvas + right panel */}
      <div style={{ display: 'flex' }}>
        {/* Battlefield canvas */}
        <div style={{ position: 'relative' }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ display: 'block', cursor: 'pointer' }}
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={() => setHoveredHex(null)}
          />
          {/* Round indicator */}
          <div style={{ position: 'absolute', top: 6, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.7)', padding: '2px 12px', borderRadius: 4, fontSize: 13, letterSpacing: 1 }}>
            Round {combat.round}
          </div>
          {combat.result && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', fontSize: 32, fontWeight: 'bold' }}>
              {combat.result === 'attacker_wins' && '⚔️ Victory!'}
              {combat.result === 'defender_wins' && '💀 Defeat!'}
              {combat.result === 'retreat' && '🏃 Retreated'}
              {combat.result === 'surrender' && '🏳️ Surrendered'}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div style={{ width: PANEL_W, background: '#1a120a', borderLeft: '2px solid #5a3a1a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Active unit info */}
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #3a2a1a', minHeight: 70 }}>
            <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>Active Unit</div>
            {currentUnit ? (
              <>
                <div style={{ fontSize: 18 }}>{getUnitEmoji(currentUnit, heroes)} {currentUnit.creatureId}</div>
                <div style={{ fontSize: 11, color: '#aaa' }}>Count: {currentUnit.count} · HP: {currentUnit.currentHealth}</div>
                <div style={{ fontSize: 11, color: currentUnit.side === 'attacker' ? '#88aaff' : '#ff8888' }}>
                  {currentUnit.side === 'attacker' ? '◀ Attacker' : 'Defender ▶'}
                </div>
              </>
            ) : (
              <div style={{ color: '#555' }}>—</div>
            )}
          </div>

          {/* Spell panel */}
          {spells.length > 0 && (
            <div style={{ padding: '6px 10px', borderBottom: '1px solid #3a2a1a' }}>
              <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Spells</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {spells.map((spellId) => (
                  <button
                    key={spellId}
                    title={spellId}
                    style={{ background: '#2a1a3a', border: '1px solid #5a3a7a', borderRadius: 4, padding: '3px 7px', cursor: 'pointer', fontSize: 13, color: '#ddb0ff' }}
                  >
                    🔮 {spellId}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Combat log */}
          <div style={{ fontSize: 11, color: '#888', padding: '4px 10px 2px', borderBottom: '1px solid #3a2a1a' }}>Combat Log</div>
          <div
            ref={logRef}
            style={{ flex: 1, overflowY: 'auto', padding: '4px 10px', fontSize: 11, lineHeight: '1.5' }}
          >
            {combat.log.slice(-10).map((entry, i) => (
              <div key={i} style={{ color: logTypeColor[entry.type] ?? '#ccc', marginBottom: 2 }}>
                <span style={{ color: '#555' }}>[{entry.round}] </span>{entry.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: '#0f0a06', borderTop: '2px solid #3a2a1a', height: 52 }}>
        <div style={{ fontSize: 12, marginRight: 8, color: '#aaa' }}>
          {currentUnit && `${getUnitEmoji(currentUnit, heroes)} ${currentUnit.creatureId} (${currentUnit.count})`}
        </div>
        <div style={{ flex: 1 }} />
        {[
          { label: '⏳ Wait',    action: () => currentUnit && waitUnit(currentUnit.id) },
          { label: '🛡 Defend',  action: () => currentUnit && defendUnit(currentUnit.id) },
          { label: '➡ End Turn', action: endTurn, primary: true },
          { label: '🏃 Retreat', action: retreat, danger: true },
          { label: '🏳 Surrender', action: surrender, danger: true },
        ].map(({ label, action, primary, danger }) => (
          <button
            key={label}
            onClick={action}
            disabled={!combat.isActive}
            style={{
              background: danger ? '#3a0808' : primary ? '#1a3a5a' : '#2a2218',
              border: `1px solid ${danger ? '#7a1818' : primary ? '#3a6a9a' : '#4a3a28'}`,
              color: danger ? '#ff8888' : primary ? '#88ccff' : '#ccc',
              borderRadius: 4,
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
