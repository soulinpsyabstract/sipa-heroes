import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { hexToPixel, pixelToHex, hexDistance, hexesInRange, findPath } from '../../engine/hex';
import { TERRAIN } from '../../data/terrain';
import { MapTile } from '../../types';

const HEX_SIZE = 32;
const MINIMAP_W = 100;
const MINIMAP_H = 80;

// Flat-top hexagon corner points relative to center
function hexCorners(cx: number, cy: number, size: number): [number, number][] {
  const corners: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i; // flat-top: 0°, 60°, 120°...
    const angleRad = (Math.PI / 180) * angleDeg;
    corners.push([cx + size * Math.cos(angleRad), cy + size * Math.sin(angleRad)]);
  }
  return corners;
}

function drawHex(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string, strokeColor?: string) {
  const corners = hexCorners(cx, cy, size);
  ctx.beginPath();
  ctx.moveTo(corners[0][0], corners[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(corners[i][0], corners[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
}

function drawObject(ctx: CanvasRenderingContext2D, cx: number, cy: number, emoji: string) {
  ctx.font = `${HEX_SIZE * 0.7}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, cx, cy);
}

function drawFog(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, type: 'hidden' | 'visited') {
  const corners = hexCorners(cx, cy, size);
  ctx.beginPath();
  ctx.moveTo(corners[0][0], corners[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(corners[i][0], corners[i][1]);
  ctx.closePath();
  ctx.fillStyle = type === 'hidden' ? 'rgba(0,0,0,0.92)' : 'rgba(0,0,0,0.45)';
  ctx.fill();
}

const OBJECT_EMOJI: Record<string, string> = {
  town: '🏰',
  hero: '⚔️',
  resource: '💎',
  mine: '⛏️',
  artifact: '🎁',
  dwelling: '🏠',
  dwelling_external: '🏕️',
  obstacle: '🪨',
  portal: '🌀',
  shipyard: '⚓',
  obelisk: '🗿',
  grail: '🏆',
};

export default function AdventureMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const dragRef = useRef<{ startX: number; startY: number; vpX: number; vpY: number } | null>(null);

  const { map, heroes, selectedHeroId, viewport, selectHero, moveHero, setViewport } = useGameStore();

  const [hoverHex, setHoverHex] = useState<{ q: number; r: number } | null>(null);
  const [blinkOn, setBlinkOn] = useState(true);

  // Blink timer for selected hero
  useEffect(() => {
    const id = setInterval(() => setBlinkOn((v) => !v), 500);
    return () => clearInterval(id);
  }, []);

  const getCanvasSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return { w: 800, h: 600 };
    return { w: canvas.width, h: canvas.height };
  };

  const heroHex = useCallback((): { q: number; r: number } | null => {
    if (!selectedHeroId || !map) return null;
    for (const col of map.tiles) {
      for (const tile of col) {
        if (tile.object?.type === 'hero' && tile.object.id === selectedHeroId) {
          return { q: tile.q, r: tile.r };
        }
      }
    }
    return null;
  }, [selectedHeroId, map]);

  const movementRange = useCallback((): Set<string> => {
    if (!selectedHeroId || !map) return new Set();
    const hero = heroes[selectedHeroId];
    if (!hero) return new Set();
    const hh = heroHex();
    if (!hh) return new Set();
    const steps = Math.floor(hero.movementLeft / 100);
    const inRange = hexesInRange(hh, Math.min(steps, 8));
    const result = new Set<string>();
    for (const h of inRange) {
      if (h.q < 0 || h.r < 0 || h.q >= map.width || h.r >= map.height) continue;
      const tile = map.tiles[h.q]?.[h.r];
      if (tile?.passable && !tile.fogOfWar) result.add(`${h.q},${h.r}`);
    }
    return result;
  }, [selectedHeroId, heroes, map, heroHex]);

  const hoverPath = useCallback((): { q: number; r: number }[] => {
    if (!hoverHex || !selectedHeroId || !map) return [];
    const hh = heroHex();
    if (!hh) return [];
    const path = findPath(
      hh, hoverHex,
      map.width, map.height,
      (q, r) => map.tiles[q]?.[r]?.passable ?? false,
    );
    return path ?? [];
  }, [hoverHex, selectedHeroId, map, heroHex]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const minimap = minimapRef.current;
    if (!canvas || !map) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = getCanvasSize();
    ctx.clearRect(0, 0, w, h);

    const vpX = viewport.x;
    const vpY = viewport.y;
    const range = movementRange();
    const path = hoverPath();
    const pathSet = new Set(path.map((p) => `${p.q},${p.r}`));
    const hh = heroHex();

    // Determine visible tile range
    const tileW = HEX_SIZE * 1.5;
    const tileH = HEX_SIZE * Math.sqrt(3);
    const qStart = Math.max(0, Math.floor(vpX / tileW) - 1);
    const qEnd = Math.min(map.width - 1, Math.ceil((vpX + w) / tileW) + 1);

    for (let q = qStart; q <= qEnd; q++) {
      if (!map.tiles[q]) continue;
      for (let r = 0; r < map.height; r++) {
        const tile = map.tiles[q][r];
        const px = hexToPixel(q, r, HEX_SIZE);
        const cx = px.x - vpX;
        const cy = px.y - vpY;

        if (cy < -HEX_SIZE * 2 || cy > h + HEX_SIZE * 2) continue;

        const terrainColor = TERRAIN[tile.terrain]?.color ?? '#333';
        const key = `${q},${r}`;

        // Base terrain
        drawHex(ctx, cx, cy, HEX_SIZE - 1, terrainColor, 'rgba(0,0,0,0.15)');

        // Movement range highlight
        if (range.has(key) && !tile.fogOfWar) {
          drawHex(ctx, cx, cy, HEX_SIZE - 2, 'rgba(50,120,255,0.28)');
        }

        // Path preview
        if (pathSet.has(key) && !tile.fogOfWar) {
          drawHex(ctx, cx, cy, HEX_SIZE - 2, 'rgba(255,220,0,0.38)');
          // dot in center
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,200,0,0.85)';
          ctx.fill();
        }

        // Object
        if (tile.object && !tile.fogOfWar) {
          const emoji = OBJECT_EMOJI[tile.object.type] ?? '❓';
          // Blink selected hero
          if (tile.object.type === 'hero' && tile.object.id === selectedHeroId && !blinkOn) {
            // skip draw — blink off
          } else {
            drawObject(ctx, cx, cy, emoji);
          }
        }

        // Hover hex border
        if (hoverHex && hoverHex.q === q && hoverHex.r === r) {
          const corners = hexCorners(cx, cy, HEX_SIZE - 1);
          ctx.beginPath();
          ctx.moveTo(corners[0][0], corners[0][1]);
          for (let i = 1; i < 6; i++) ctx.lineTo(corners[i][0], corners[i][1]);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Selected hero hex glow
        if (hh && hh.q === q && hh.r === r) {
          const corners = hexCorners(cx, cy, HEX_SIZE - 1);
          ctx.beginPath();
          ctx.moveTo(corners[0][0], corners[0][1]);
          for (let i = 1; i < 6; i++) ctx.lineTo(corners[i][0], corners[i][1]);
          ctx.closePath();
          ctx.strokeStyle = '#ffd700';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // Fog of war
        if (tile.fogOfWar) {
          drawFog(ctx, cx, cy, HEX_SIZE - 1, 'hidden');
        }
      }
    }

    // Minimap
    if (minimap) {
      const mctx = minimap.getContext('2d');
      if (mctx) {
        mctx.clearRect(0, 0, MINIMAP_W, MINIMAP_H);
        mctx.fillStyle = 'rgba(0,0,0,0.7)';
        mctx.fillRect(0, 0, MINIMAP_W, MINIMAP_H);
        const cellW = MINIMAP_W / map.width;
        const cellH = MINIMAP_H / map.height;
        for (let q2 = 0; q2 < map.width; q2++) {
          for (let r2 = 0; r2 < map.height; r2++) {
            const tile2 = map.tiles[q2]?.[r2];
            if (!tile2) continue;
            const color = tile2.fogOfWar ? '#111' : (TERRAIN[tile2.terrain]?.color ?? '#333');
            mctx.fillStyle = color;
            mctx.fillRect(Math.floor(q2 * cellW), Math.floor(r2 * cellH), Math.ceil(cellW) + 1, Math.ceil(cellH) + 1);
          }
        }
        // Viewport rect
        const totalW = map.width * HEX_SIZE * 1.5;
        const totalH = map.height * HEX_SIZE * Math.sqrt(3);
        const vx = (vpX / totalW) * MINIMAP_W;
        const vy = (vpY / totalH) * MINIMAP_H;
        const vw = (w / totalW) * MINIMAP_W;
        const vh = (h / totalH) * MINIMAP_H;
        mctx.strokeStyle = '#fff';
        mctx.lineWidth = 1;
        mctx.strokeRect(vx, vy, vw, vh);
        // Hero dot
        if (hh) {
          mctx.fillStyle = '#ffd700';
          mctx.fillRect(Math.floor(hh.q * cellW) - 1, Math.floor(hh.r * cellH) - 1, 3, 3);
        }
      }
    }
  }, [map, viewport, selectedHeroId, hoverHex, blinkOn, movementRange, hoverPath, heroHex]);

  // Resize canvas to fill container
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ro = new ResizeObserver(() => {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    });
    ro.observe(parent);
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const loop = () => {
      render();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [render]);

  const canvasToHex = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !map) return null;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left + viewport.x;
      const y = clientY - rect.top + viewport.y;
      const h = pixelToHex(x, y, HEX_SIZE);
      if (h.q < 0 || h.r < 0 || h.q >= map.width || h.r >= map.height) return null;
      return h;
    },
    [map, viewport],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (dragRef.current) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        const canvas = canvasRef.current;
        if (!canvas || !map) return;
        const totalW = map.width * HEX_SIZE * 1.5;
        const totalH = map.height * HEX_SIZE * Math.sqrt(3);
        const newVpX = Math.max(0, Math.min(totalW - canvas.width, dragRef.current.vpX - dx));
        const newVpY = Math.max(0, Math.min(totalH - canvas.height, dragRef.current.vpY - dy));
        setViewport(newVpX, newVpY);
        return;
      }
      const h = canvasToHex(e.clientX, e.clientY);
      setHoverHex(h);
    },
    [canvasToHex, map, setViewport],
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (e.button === 2) {
        dragRef.current = { startX: e.clientX, startY: e.clientY, vpX: viewport.x, vpY: viewport.y };
      }
    },
    [viewport],
  );

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 2) dragRef.current = null;
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!map) return;
      const h = canvasToHex(e.clientX, e.clientY);
      if (!h) return;
      const tile = map.tiles[h.q]?.[h.r];
      if (!tile) return;

      if (tile.object?.type === 'hero') {
        selectHero(tile.object.id);
        return;
      }

      if (selectedHeroId && tile.passable && !tile.fogOfWar) {
        const range = movementRange();
        if (range.has(`${h.q},${h.r}`)) {
          moveHero(selectedHeroId, h.q, h.r);
          // Pan viewport if hero near edge
          const canvas = canvasRef.current;
          if (canvas) {
            const px = hexToPixel(h.q, h.r, HEX_SIZE);
            const margin = HEX_SIZE * 4;
            const totalW = map.width * HEX_SIZE * 1.5;
            const totalH = map.height * HEX_SIZE * Math.sqrt(3);
            let newVpX = viewport.x;
            let newVpY = viewport.y;
            if (px.x - viewport.x < margin) newVpX = Math.max(0, px.x - margin * 2);
            if (px.x - viewport.x > canvas.width - margin) newVpX = Math.min(totalW - canvas.width, px.x - canvas.width + margin * 2);
            if (px.y - viewport.y < margin) newVpY = Math.max(0, px.y - margin * 2);
            if (px.y - viewport.y > canvas.height - margin) newVpY = Math.min(totalH - canvas.height, px.y - canvas.height + margin * 2);
            if (newVpX !== viewport.x || newVpY !== viewport.y) setViewport(newVpX, newVpY);
          }
        }
      }
    },
    [map, canvasToHex, selectedHeroId, movementRange, moveHero, selectHero, viewport, setViewport],
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!map || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const totalW = map.width * HEX_SIZE * 1.5;
      const totalH = map.height * HEX_SIZE * Math.sqrt(3);
      const newVpX = Math.max(0, Math.min(totalW - canvas.width, viewport.x + e.deltaX));
      const newVpY = Math.max(0, Math.min(totalH - canvas.height, viewport.y + e.deltaY));
      setViewport(newVpX, newVpY);
    },
    [map, viewport, setViewport],
  );

  const handleContextMenu = useCallback((e: React.MouseEvent) => e.preventDefault(), []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', cursor: 'crosshair' }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%', background: '#1a1a2e' }}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onContextMenu={handleContextMenu}
      />
      <canvas
        ref={minimapRef}
        width={MINIMAP_W}
        height={MINIMAP_H}
        style={{
          position: 'absolute',
          bottom: 4,
          right: 4,
          border: '1px solid rgba(255,255,255,0.3)',
          borderRadius: 2,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 6,
          left: 6,
          color: 'rgba(255,255,255,0.6)',
          fontSize: 11,
          pointerEvents: 'none',
          background: 'rgba(0,0,0,0.4)',
          padding: '2px 5px',
          borderRadius: 3,
        }}
      >
        {hoverHex ? `q:${hoverHex.q} r:${hoverHex.r}` : 'Right-drag to pan · Click to move'}
      </div>
    </div>
  );
}
