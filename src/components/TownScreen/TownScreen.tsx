import React, { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { BuildingId, Resources, Town, Building } from '../../types';

// ─── Building definitions ────────────────────────────────────────────────────

interface BuildingDef {
  id: BuildingId;
  name: string;
  description: string;
  category: 'income' | 'defense' | 'mage' | 'support' | 'dwelling';
  requires?: BuildingId[];
  cost: Partial<Resources>;
  effect?: string;
}

const BUILDINGS: BuildingDef[] = [
  { id: 'town_hall',       name: 'Town Hall',         category: 'income',   cost: { gold: 500, wood: 2, ore: 2 },              description: 'Generates 500 gold per day.',          effect: '+500 gold/day',   requires: [] },
  { id: 'city_hall',       name: 'City Hall',         category: 'income',   cost: { gold: 2000, wood: 6, ore: 6 },             description: 'Generates 1000 gold per day.',         effect: '+1000 gold/day',  requires: ['town_hall'] },
  { id: 'capitol',         name: 'Capitol',           category: 'income',   cost: { gold: 5000, wood: 10, ore: 10 },           description: 'Generates 4000 gold per day.',         effect: '+4000 gold/day',  requires: ['city_hall'] },
  { id: 'fort',            name: 'Fort',              category: 'defense',  cost: { gold: 2000, wood: 5, ore: 5 },             description: 'Provides basic town defense.',         effect: 'Defense +10',     requires: [] },
  { id: 'citadel',         name: 'Citadel',           category: 'defense',  cost: { gold: 3000, wood: 5, ore: 5 },             description: 'Improves town walls and turrets.',     effect: 'Defense +20',     requires: ['fort'] },
  { id: 'castle_building', name: 'Castle',            category: 'defense',  cost: { gold: 5000, wood: 10, ore: 10 },           description: 'Maximum fortress protection.',         effect: 'Defense +30',     requires: ['citadel'] },
  { id: 'mage_guild_1',    name: 'Mage Guild L1',     category: 'mage',     cost: { gold: 2000, wood: 5, ore: 5 },             description: 'Level 1 spells available.',            effect: 'Level 1 spells',  requires: [] },
  { id: 'mage_guild_2',    name: 'Mage Guild L2',     category: 'mage',     cost: { gold: 1000, crystal: 5, gem: 5 },          description: 'Level 2 spells available.',            effect: 'Level 2 spells',  requires: ['mage_guild_1'] },
  { id: 'mage_guild_3',    name: 'Mage Guild L3',     category: 'mage',     cost: { gold: 1000, mercury: 5 },                  description: 'Level 3 spells available.',            effect: 'Level 3 spells',  requires: ['mage_guild_2'] },
  { id: 'mage_guild_4',    name: 'Mage Guild L4',     category: 'mage',     cost: { gold: 1000, sulfur: 5 },                   description: 'Level 4 spells available.',            effect: 'Level 4 spells',  requires: ['mage_guild_3'] },
  { id: 'mage_guild_5',    name: 'Mage Guild L5',     category: 'mage',     cost: { gold: 1000, crystal: 5, gem: 5, mercury: 5, sulfur: 5 }, description: 'All spell levels.', effect: 'Level 5 spells', requires: ['mage_guild_4'] },
  { id: 'tavern',          name: 'Tavern',            category: 'support',  cost: { gold: 500, wood: 5 },                      description: 'Hire heroes here.',                    effect: 'Hero recruitment', requires: [] },
  { id: 'blacksmith',      name: 'Blacksmith',        category: 'support',  cost: { gold: 1000, wood: 5, ore: 5 },             description: 'Purchase war machines.',               effect: 'War machines',    requires: [] },
  { id: 'marketplace',     name: 'Marketplace',       category: 'support',  cost: { gold: 500, wood: 10 },                     description: 'Trade resources with better rates.',   effect: 'Resource trading', requires: [] },
  { id: 'resource_silo',   name: 'Resource Silo',     category: 'support',  cost: { gold: 5000, wood: 5, ore: 5 },             description: '+1 special resource per day.',         effect: '+1 resource/day', requires: [] },
  { id: 'dwelling_1',      name: 'Dwelling 1',        category: 'dwelling', cost: { gold: 200, wood: 2, ore: 2 },              description: 'Tier 1 creatures available.',          effect: 'Tier 1 units',    requires: [] },
  { id: 'dwelling_1u',     name: 'Dwelling 1 ★',      category: 'dwelling', cost: { gold: 500, wood: 5 },                      description: 'Upgraded tier 1 creatures.',           effect: 'Tier 1 upgraded', requires: ['dwelling_1'] },
  { id: 'dwelling_2',      name: 'Dwelling 2',        category: 'dwelling', cost: { gold: 1000, wood: 5, ore: 5 },             description: 'Tier 2 creatures available.',          effect: 'Tier 2 units',    requires: ['dwelling_1'] },
  { id: 'dwelling_2u',     name: 'Dwelling 2 ★',      category: 'dwelling', cost: { gold: 1500, wood: 5, ore: 5 },             description: 'Upgraded tier 2 creatures.',           effect: 'Tier 2 upgraded', requires: ['dwelling_2'] },
  { id: 'dwelling_3',      name: 'Dwelling 3',        category: 'dwelling', cost: { gold: 2000, wood: 5, ore: 5 },             description: 'Tier 3 creatures available.',          effect: 'Tier 3 units',    requires: ['dwelling_2'] },
  { id: 'dwelling_3u',     name: 'Dwelling 3 ★',      category: 'dwelling', cost: { gold: 3000, wood: 5, ore: 5 },             description: 'Upgraded tier 3 creatures.',           effect: 'Tier 3 upgraded', requires: ['dwelling_3'] },
  { id: 'dwelling_4',      name: 'Dwelling 4',        category: 'dwelling', cost: { gold: 3000, crystal: 5 },                  description: 'Tier 4 creatures available.',          effect: 'Tier 4 units',    requires: ['dwelling_3'] },
  { id: 'dwelling_4u',     name: 'Dwelling 4 ★',      category: 'dwelling', cost: { gold: 4000, crystal: 5 },                  description: 'Upgraded tier 4 creatures.',           effect: 'Tier 4 upgraded', requires: ['dwelling_4'] },
  { id: 'dwelling_5',      name: 'Dwelling 5',        category: 'dwelling', cost: { gold: 5000, gem: 5 },                      description: 'Tier 5 creatures available.',          effect: 'Tier 5 units',    requires: ['dwelling_4'] },
  { id: 'dwelling_5u',     name: 'Dwelling 5 ★',      category: 'dwelling', cost: { gold: 7000, gem: 5 },                      description: 'Upgraded tier 5 creatures.',           effect: 'Tier 5 upgraded', requires: ['dwelling_5'] },
  { id: 'dwelling_6',      name: 'Dwelling 6',        category: 'dwelling', cost: { gold: 8000, mercury: 5 },                  description: 'Tier 6 creatures available.',          effect: 'Tier 6 units',    requires: ['dwelling_5'] },
  { id: 'dwelling_6u',     name: 'Dwelling 6 ★',      category: 'dwelling', cost: { gold: 10000, mercury: 5 },                 description: 'Upgraded tier 6 creatures.',           effect: 'Tier 6 upgraded', requires: ['dwelling_6'] },
  { id: 'dwelling_7',      name: 'Dwelling 7',        category: 'dwelling', cost: { gold: 12000, sulfur: 5 },                  description: 'Tier 7 creatures available.',          effect: 'Tier 7 units',    requires: ['dwelling_6'] },
  { id: 'dwelling_7u',     name: 'Dwelling 7 ★',      category: 'dwelling', cost: { gold: 15000, sulfur: 5 },                  description: 'Upgraded tier 7 creatures.',           effect: 'Tier 7 upgraded', requires: ['dwelling_7'] },
];

// ─── Resource icons ───────────────────────────────────────────────────────────

const RES_ICON: Partial<Record<keyof Resources, string>> = {
  gold: '🪙', wood: '🪵', ore: '⚙️', crystal: '💎', gem: '💠', mercury: '☿', sulfur: '🔥',
};

function CostDisplay({ cost }: { cost: Partial<Resources> }) {
  return (
    <span style={{ fontSize: 11, color: '#ccc' }}>
      {(Object.entries(cost) as [keyof Resources, number][])
        .filter(([, v]) => v > 0)
        .map(([k, v]) => (
          <span key={k} style={{ marginRight: 4 }}>
            {RES_ICON[k]}{v}
          </span>
        ))}
    </span>
  );
}

// ─── Category labels ──────────────────────────────────────────────────────────

const CATEGORY_LABEL: Record<BuildingDef['category'], string> = {
  income: '🏛 Income', defense: '🏰 Defense', mage: '📚 Mage Guild', support: '🔧 Support', dwelling: '🏠 Dwellings',
};

const FACTION_BANNER: Record<string, string> = {
  castle: '🏰', rampart: '🌲', tower: '🔭', inferno: '🔥', necropolis: '💀',
  dungeon: '🕸️', stronghold: '🪓', fortress: '🐊', conflux: '🌟',
};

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

const SPELL_SCHOOL_EMOJI: Record<string, string> = {
  fire: '🔥', earth: '🌍', water: '💧', air: '🌪️',
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function TownScreen() {
  const { towns, selectedTownId, heroes, players, currentPlayerId } = useGameStore();
  // support buildBuilding / recruitCreature if the store has them
  const store = useGameStore() as any;

  const town: Town | null = selectedTownId ? towns[selectedTownId] ?? null : Object.values(towns)[0] ?? null;
  const player = players.find((p) => p.id === currentPlayerId);
  const resources = player?.resources ?? { gold: 0, wood: 0, ore: 0, crystal: 0, gem: 0, mercury: 0, sulfur: 0 };

  const [selectedBuilding, setSelectedBuilding] = useState<BuildingDef | null>(null);
  const [recruitTier, setRecruitTier] = useState<number | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNote = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2200);
  };

  const canAfford = useCallback(
    (cost: Partial<Resources>): boolean =>
      (Object.keys(cost) as (keyof Resources)[]).every((k) => (resources[k] ?? 0) >= (cost[k] ?? 0)),
    [resources],
  );

  const prereqsMet = useCallback(
    (def: BuildingDef): boolean =>
      !def.requires || def.requires.every((req) => town?.buildings.has(req)),
    [town],
  );

  const handleBuild = useCallback(
    (def: BuildingDef) => {
      if (!town) return;
      if (town.buildings.has(def.id)) { showNote('Already built!'); return; }
      if (!prereqsMet(def)) { showNote('Prerequisites not met!'); return; }
      if (!canAfford(def.cost)) { showNote('Cannot afford!'); return; }
      if (store.buildBuilding) {
        const ok = store.buildBuilding(town.id, def.id);
        if (ok) showNote(`✅ Built ${def.name}`);
        else showNote('Build failed.');
      } else {
        showNote('Build system not implemented.');
      }
    },
    [town, prereqsMet, canAfford, store],
  );

  if (!town) {
    return (
      <div style={{ padding: 32, color: '#ccc', fontFamily: 'serif', textAlign: 'center' }}>
        No town selected.
      </div>
    );
  }

  const factionEmojis = FACTION_CREATURE_EMOJIS[town.faction] ?? FACTION_CREATURE_EMOJIS['castle'];

  // Group buildings by category
  const byCategory = BUILDINGS.reduce<Record<string, BuildingDef[]>>((acc, b) => {
    acc[b.category] ??= [];
    acc[b.category].push(b);
    return acc;
  }, {});

  // Available heroes (tavern mock)
  const tavernHeroes = town.buildings.has('tavern')
    ? [{ name: 'Crag Hack', portrait: '🪓', faction: 'stronghold' }, { name: 'Solmyr', portrait: '⚡', faction: 'tower' }]
    : [];

  // Mage guild spells
  const mageSpells = town.availableSpells.length > 0 ? town.availableSpells : ['slow', 'haste', 'shield', 'bless'];
  const showMage = town.buildings.has('mage_guild_1');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0e0c08', color: '#e0d0b0', fontFamily: 'serif', overflow: 'hidden' }}>
      {/* Notification */}
      {notification && (
        <div style={{ position: 'fixed', top: 24, left: '50%', transform: 'translateX(-50%)', background: 'rgba(30,20,5,0.95)', border: '1px solid #8a6a2a', borderRadius: 6, padding: '8px 20px', zIndex: 99, fontSize: 14, color: '#ffe88a', pointerEvents: 'none' }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: '#1a1408', borderBottom: '2px solid #5a3a0a' }}>
        <span style={{ fontSize: 32 }}>{FACTION_BANNER[town.faction] ?? '🏰'}</span>
        <div>
          <div style={{ fontSize: 22, fontWeight: 'bold', letterSpacing: 1 }}>{town.name}</div>
          <div style={{ fontSize: 12, color: '#aaa', textTransform: 'capitalize' }}>{town.faction} · Day income: {town.buildings.has('capitol') ? '4000' : town.buildings.has('city_hall') ? '1000' : '500'} 🪙</div>
        </div>
        <div style={{ flex: 1 }} />
        {/* Resource bar */}
        <div style={{ display: 'flex', gap: 10, fontSize: 12, background: 'rgba(0,0,0,0.3)', padding: '4px 10px', borderRadius: 4 }}>
          {(Object.keys(RES_ICON) as (keyof Resources)[]).map((k) => (
            <span key={k}>{RES_ICON[k]}{resources[k] ?? 0}</span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT: Building list */}
        <div style={{ width: 260, overflowY: 'auto', borderRight: '1px solid #3a2a0a', background: '#110e06' }}>
          {(Object.entries(byCategory) as [BuildingDef['category'], BuildingDef[]][]).map(([cat, defs]) => (
            <div key={cat}>
              <div style={{ padding: '6px 12px', background: '#1a1408', fontSize: 11, color: '#888', letterSpacing: 1, textTransform: 'uppercase', borderBottom: '1px solid #2a1a04' }}>
                {CATEGORY_LABEL[cat]}
              </div>
              {defs.map((def) => {
                const built = town.buildings.has(def.id);
                const prereq = prereqsMet(def);
                const afford = canAfford(def.cost);
                const isSelected = selectedBuilding?.id === def.id;
                const dimmed = !built && (!prereq || !afford);
                return (
                  <div
                    key={def.id}
                    onClick={() => setSelectedBuilding(def)}
                    style={{
                      padding: '7px 12px',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: isSelected ? '#2a1e08' : 'transparent',
                      borderLeft: isSelected ? '3px solid #c8a050' : '3px solid transparent',
                      opacity: dimmed ? 0.5 : 1,
                      borderBottom: '1px solid rgba(90,58,10,0.2)',
                      transition: 'background 0.1s',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, color: built ? '#ffe090' : !prereq ? '#666' : '#ddd' }}>
                        {built && <span style={{ color: '#4aaa4a', marginRight: 4 }}>✓</span>}
                        {def.name}
                      </div>
                    </div>
                    {!built && (
                      <div style={{ fontSize: 10, whiteSpace: 'nowrap', marginLeft: 4 }}>
                        <CostDisplay cost={def.cost} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* CENTER: Building details */}
        <div style={{ flex: 1, padding: '20px 24px', overflowY: 'auto', borderRight: '1px solid #3a2a0a' }}>
          {selectedBuilding ? (
            <div>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{selectedBuilding.name}</div>
              <div style={{ fontSize: 13, color: '#bbb', marginBottom: 12, lineHeight: 1.5 }}>{selectedBuilding.description}</div>
              {selectedBuilding.effect && (
                <div style={{ fontSize: 13, color: '#88ccff', marginBottom: 12 }}>Effect: {selectedBuilding.effect}</div>
              )}
              <div style={{ marginBottom: 10, fontSize: 13 }}>
                <span style={{ color: '#888', marginRight: 8 }}>Cost:</span>
                <CostDisplay cost={selectedBuilding.cost} />
              </div>
              {selectedBuilding.requires && selectedBuilding.requires.length > 0 && (
                <div style={{ fontSize: 12, color: '#888', marginBottom: 12 }}>
                  Requires: {selectedBuilding.requires.join(', ')}
                </div>
              )}
              {town.buildings.has(selectedBuilding.id) ? (
                <div style={{ color: '#4aaa4a', fontSize: 14 }}>✓ Already built</div>
              ) : (
                <button
                  onClick={() => handleBuild(selectedBuilding)}
                  disabled={!prereqsMet(selectedBuilding) || !canAfford(selectedBuilding.cost)}
                  style={{
                    background: (!prereqsMet(selectedBuilding) || !canAfford(selectedBuilding.cost)) ? '#2a2218' : '#3a2808',
                    border: '1px solid #8a6020',
                    color: (!prereqsMet(selectedBuilding) || !canAfford(selectedBuilding.cost)) ? '#666' : '#f0c050',
                    borderRadius: 4,
                    padding: '7px 20px',
                    cursor: (!prereqsMet(selectedBuilding) || !canAfford(selectedBuilding.cost)) ? 'not-allowed' : 'pointer',
                    fontSize: 14,
                    fontFamily: 'serif',
                  }}
                >
                  🔨 Build
                </button>
              )}
            </div>
          ) : (
            <div style={{ color: '#555', fontSize: 14, marginTop: 30, textAlign: 'center' }}>
              Select a building to view details
            </div>
          )}
        </div>

        {/* RIGHT: Garrison & Recruit */}
        <div style={{ width: 240, overflowY: 'auto', padding: '12px 10px', borderRight: '1px solid #3a2a0a' }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Garrison</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
            {town.garrison.map((slot, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: slot.creatureId ? '#1e1408' : '#0e0c08',
                  border: '1px solid #3a2a0a',
                  borderRadius: 4,
                  padding: '4px 8px',
                  fontSize: 13,
                  minHeight: 28,
                }}
              >
                {slot.creatureId ? (
                  <>
                    <span>{factionEmojis[i] ?? '⚔️'}</span>
                    <span style={{ flex: 1, fontSize: 11 }}>{slot.creatureId}</span>
                    <span style={{ color: '#ffd700', fontWeight: 'bold' }}>{slot.count}</span>
                  </>
                ) : (
                  <span style={{ color: '#333', fontSize: 11 }}>— empty slot —</span>
                )}
              </div>
            ))}
          </div>

          <div style={{ fontSize: 12, color: '#888', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Recruit</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {Array.from({ length: 7 }, (_, i) => {
              const dwellId = `dwelling_${i + 1}` as BuildingId;
              const builtDwell = town.buildings.has(dwellId);
              if (!builtDwell) return null;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 18 }}>{factionEmojis[i]}</span>
                  <span style={{ flex: 1, fontSize: 11 }}>Tier {i + 1}</span>
                  <button
                    onClick={() => setRecruitTier(i + 1)}
                    style={{ background: '#2a3a18', border: '1px solid #4a6a28', color: '#acea70', borderRadius: 3, padding: '2px 8px', cursor: 'pointer', fontSize: 11, fontFamily: 'serif' }}
                  >
                    Recruit
                  </button>
                </div>
              );
            })}
          </div>

          {recruitTier !== null && (
            <div style={{ marginTop: 12, background: '#1a1408', border: '1px solid #5a4010', borderRadius: 4, padding: 10 }}>
              <div style={{ fontSize: 12, marginBottom: 6 }}>Recruit Tier {recruitTier}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {[1, 5, 10].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      if (store.recruitCreature) store.recruitCreature(town.id, `tier${recruitTier}`, n);
                      showNote(`Recruited ${n} tier ${recruitTier} units`);
                      setRecruitTier(null);
                    }}
                    style={{ background: '#2a3a18', border: '1px solid #4a6a28', color: '#acea70', borderRadius: 3, padding: '3px 10px', cursor: 'pointer', fontSize: 12, fontFamily: 'serif' }}
                  >
                    +{n}
                  </button>
                ))}
                <button onClick={() => setRecruitTier(null)} style={{ background: '#2a1a0a', border: '1px solid #5a2a0a', color: '#ff8888', borderRadius: 3, padding: '3px 8px', cursor: 'pointer', fontSize: 12, fontFamily: 'serif' }}>✕</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom row: Tavern + Mage Guild */}
      <div style={{ display: 'flex', borderTop: '2px solid #3a2a0a', background: '#0e0c06', minHeight: 90 }}>

        {/* Tavern */}
        <div style={{ flex: 1, padding: '8px 14px', borderRight: '1px solid #3a2a0a' }}>
          <div style={{ fontSize: 11, color: '#888', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>🍺 Tavern</div>
          {town.buildings.has('tavern') && tavernHeroes.length > 0 ? (
            <div style={{ display: 'flex', gap: 10 }}>
              {tavernHeroes.map((h) => (
                <button
                  key={h.name}
                  title={`Hire ${h.name}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1a1408', border: '1px solid #6a4a18', borderRadius: 4, padding: '5px 10px', cursor: 'pointer', color: '#e0d0b0', fontFamily: 'serif', fontSize: 13 }}
                >
                  <span style={{ fontSize: 22 }}>{h.portrait}</span>
                  <div>
                    <div>{h.name}</div>
                    <div style={{ fontSize: 10, color: '#888' }}>{h.faction} · 2500🪙</div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ color: '#555', fontSize: 12 }}>{town.buildings.has('tavern') ? 'No heroes available today.' : 'Build Tavern first.'}</div>
          )}
        </div>

        {/* Mage Guild */}
        <div style={{ flex: 1, padding: '8px 14px' }}>
          <div style={{ fontSize: 11, color: '#888', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>📚 Mage Guild {town.mageGuildLevel > 0 && `Lv${town.mageGuildLevel}`}</div>
          {showMage ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {mageSpells.slice(0, 8).map((spellId) => (
                <div
                  key={spellId}
                  style={{ background: '#1a102a', border: '1px solid #5a2a9a', borderRadius: 4, padding: '3px 9px', fontSize: 12, color: '#cc99ff' }}
                  title={spellId}
                >
                  🔮 {spellId}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#555', fontSize: 12 }}>Build Mage Guild to learn spells.</div>
          )}
        </div>
      </div>
    </div>
  );
}
