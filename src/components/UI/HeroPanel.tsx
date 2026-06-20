import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { Hero, HeroClass } from '../../types';

const CLASS_PORTRAIT: Partial<Record<HeroClass, string>> = {
  knight:       '🛡️',
  cleric:       '✝️',
  ranger:       '🏹',
  druid:        '🌿',
  alchemist:    '🧪',
  wizard:       '🔭',
  demoniac:     '😈',
  heretic:      '🔥',
  deathKnight:  '💀',
  necromancer:  '🩸',
  overlord:     '🪓',
  warlock:      '🐉',
  barbarian:    '⚔️',
  battleMage:   '🧨',
  beastmaster:  '🐾',
  witch:        '🧙',
  planeswalker: '🌀',
  elementalist: '⚡',
};

const STAT_ICONS = { attack: '⚔️', defense: '🛡️', spellPower: '🔮', knowledge: '📚' } as const;

const FACTION_CREATURE_EMOJIS: Record<string, string[]> = {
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

function xpForNextLevel(level: number): number {
  // HoMM3 approximate XP table
  const table = [0, 1000, 2000, 3200, 4600, 6200, 8000, 10000, 12200, 14700, 17500, 20600, 24320, 28784, 34140, 40567, 48279, 57532, 68637];
  return table[Math.min(level, table.length - 1)] ?? level * 5000;
}

interface HeroPanelProps {
  onOpenHeroScreen?: (heroId: string) => void;
}

export default function HeroPanel({ onOpenHeroScreen }: HeroPanelProps) {
  const { selectedHeroId, heroes, setPhase } = useGameStore();
  const hero: Hero | null = selectedHeroId ? heroes[selectedHeroId] ?? null : null;

  if (!hero) {
    return (
      <div style={{
        height: 80,
        background: '#0a0806',
        borderTop: '2px solid #3a2a0a',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        color: '#444',
        fontFamily: 'serif',
        fontSize: 13,
      }}>
        No hero selected — click a hero on the map
      </div>
    );
  }

  const portrait = CLASS_PORTRAIT[hero.heroClass] ?? '🧝';
  const factionEmojis = FACTION_CREATURE_EMOJIS[hero.faction] ?? FACTION_CREATURE_EMOJIS['castle'];

  const xpCurrent = hero.experience;
  const xpNext = xpForNextLevel(hero.level);
  const xpPrev = xpForNextLevel(hero.level - 1);
  const xpPct = xpNext > xpPrev ? Math.min(1, (xpCurrent - xpPrev) / (xpNext - xpPrev)) : 1;

  const movePct = hero.movement > 0 ? Math.min(1, hero.movementLeft / hero.movement) : 0;

  const handleOpenHero = () => {
    if (onOpenHeroScreen) onOpenHeroScreen(hero.id);
    else setPhase('hero_screen');
  };

  return (
    <div style={{
      height: 80,
      background: 'linear-gradient(to bottom, #16110a, #0a0806)',
      borderTop: '2px solid #5a3a0a',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '0 8px',
      fontFamily: 'serif',
      color: '#e0d0b0',
      userSelect: 'none',
      overflow: 'hidden',
    }}>

      {/* Portrait */}
      <div
        onClick={handleOpenHero}
        style={{
          width: 56,
          height: 64,
          flexShrink: 0,
          background: '#1a1208',
          border: '2px solid #6a4a18',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 28,
          cursor: 'pointer',
          position: 'relative',
        }}
        title="Open Hero Screen"
      >
        {portrait}
        <div style={{
          position: 'absolute',
          bottom: 2,
          right: 2,
          background: '#ffd700',
          color: '#000',
          fontSize: 9,
          fontWeight: 'bold',
          borderRadius: 2,
          padding: '0 3px',
        }}>
          {hero.level}
        </div>
      </div>

      {/* Name + XP + movement */}
      <div style={{ flexShrink: 0, width: 110 }}>
        <div style={{ fontSize: 13, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {hero.name}
        </div>
        <div style={{ fontSize: 10, color: '#aaa', marginBottom: 3, whiteSpace: 'nowrap' }}>
          {hero.heroClass} · {hero.faction}
        </div>
        {/* XP bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
          <div style={{ fontSize: 9, color: '#888', width: 16 }}>XP</div>
          <div style={{ flex: 1, height: 5, background: '#2a1a04', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${xpPct * 100}%`, height: '100%', background: '#e8a020', transition: 'width 0.3s' }} />
          </div>
          <div style={{ fontSize: 9, color: '#aaa' }}>{xpCurrent}</div>
        </div>
        {/* Movement bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ fontSize: 9, color: '#888', width: 16 }}>MV</div>
          <div style={{ flex: 1, height: 5, background: '#0a1a2a', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              width: `${movePct * 100}%`,
              height: '100%',
              background: movePct > 0.5 ? '#40aaff' : movePct > 0.2 ? '#ff9020' : '#ff4040',
              transition: 'width 0.3s',
            }} />
          </div>
          <div style={{ fontSize: 9, color: '#aaa' }}>{hero.movementLeft}</div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 10px', fontSize: 11 }}>
        {(Object.entries(STAT_ICONS) as [keyof typeof STAT_ICONS, string][]).map(([stat, icon]) => (
          <div key={stat} style={{ display: 'flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 12 }}>{icon}</span>
            <span style={{ color: '#aaa', width: 20 }}>
              {stat === 'attack' ? 'Atk' : stat === 'defense' ? 'Def' : stat === 'spellPower' ? 'SP' : 'Kn'}
            </span>
            <span style={{ color: '#ffd070', fontWeight: 'bold' }}>{hero.stats[stat]}</span>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 60, background: '#3a2a0a', flexShrink: 0 }} />

      {/* Army slots */}
      <div style={{ display: 'flex', gap: 3, flex: 1, overflow: 'hidden' }}>
        {hero.army.map((slot, i) => (
          <div
            key={i}
            title={slot.creatureId ?? 'Empty'}
            style={{
              width: 38,
              height: 54,
              flexShrink: 0,
              background: slot.creatureId ? '#1a1408' : '#0e0c08',
              border: `1px solid ${slot.creatureId ? '#5a4018' : '#2a2010'}`,
              borderRadius: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              cursor: slot.creatureId ? 'pointer' : 'default',
            }}
          >
            {slot.creatureId ? (
              <>
                <span style={{ fontSize: 18 }}>{factionEmojis[i] ?? '⚔️'}</span>
                <div style={{
                  position: 'absolute',
                  bottom: 1,
                  right: 1,
                  background: '#1a3060',
                  color: '#fff',
                  fontSize: 8,
                  fontWeight: 'bold',
                  borderRadius: 2,
                  padding: '0 3px',
                  lineHeight: '12px',
                }}>
                  {slot.count}
                </div>
              </>
            ) : (
              <span style={{ color: '#2a2010', fontSize: 16 }}>·</span>
            )}
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 60, background: '#3a2a0a', flexShrink: 0 }} />

      {/* Open hero button */}
      <button
        onClick={handleOpenHero}
        style={{
          flexShrink: 0,
          background: '#2a1808',
          border: '1px solid #7a4818',
          color: '#e8b860',
          borderRadius: 4,
          padding: '5px 10px',
          cursor: 'pointer',
          fontSize: 11,
          fontFamily: 'serif',
          lineHeight: 1.3,
          textAlign: 'center',
        }}
      >
        🧝<br />Hero<br />Screen
      </button>
    </div>
  );
}
