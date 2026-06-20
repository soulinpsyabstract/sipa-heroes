import { Spell } from '../types';

export const SPELLS: Record<string, Spell> = {

  // ==================== FIRE MAGIC ====================

  magic_arrow: {
    id: 'magic_arrow', name: 'Magic Arrow', school: 'fire', level: 1,
    manaCost: 5, target: 'unit', duration: 0,
    effect: { type: 'damage', value: 10 },
  },
  curse: {
    id: 'curse', name: 'Curse', school: 'fire', level: 1,
    manaCost: 6, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'damageMax', modifier: -1 },
  },
  blind: {
    id: 'blind', name: 'Blind', school: 'fire', level: 2,
    manaCost: 10, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'speed', modifier: -100 },
  },
  misfortune: {
    id: 'misfortune', name: 'Misfortune', school: 'fire', level: 2,
    manaCost: 12, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'attack', modifier: -3 },
  },
  fireball: {
    id: 'fireball', name: 'Fireball', school: 'fire', level: 3,
    manaCost: 15, target: 'tile', duration: 0,
    effect: { type: 'damage', value: 60 },
  },
  inferno: {
    id: 'inferno', name: 'Inferno', school: 'fire', level: 4,
    manaCost: 16, target: 'tile', duration: 0,
    effect: { type: 'damage', value: 100 },
  },
  armageddon: {
    id: 'armageddon', name: 'Armageddon', school: 'fire', level: 4,
    manaCost: 24, target: 'all_enemies', duration: 0,
    effect: { type: 'damage', value: 50 },
  },
  meteor_shower: {
    id: 'meteor_shower', name: 'Meteor Shower', school: 'fire', level: 4,
    manaCost: 16, target: 'tile', duration: 0,
    effect: { type: 'damage', value: 100 },
  },
  berserk: {
    id: 'berserk', name: 'Berserk', school: 'fire', level: 5,
    manaCost: 25, target: 'unit', duration: 1,
    effect: { type: 'debuff', stat: 'attack', modifier: 0 },
  },
  fire_shield: {
    id: 'fire_shield', name: 'Fire Shield', school: 'fire', level: 4,
    manaCost: 16, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 5 },
  },
  sorrow: {
    id: 'sorrow', name: 'Sorrow', school: 'fire', level: 3,
    manaCost: 11, target: 'unit', duration: 2,
    effect: { type: 'debuff', stat: 'attack', modifier: -4 },
  },
  death_ripple: {
    id: 'death_ripple', name: 'Death Ripple', school: 'fire', level: 2,
    manaCost: 10, target: 'all_enemies', duration: 0,
    effect: { type: 'damage', value: 10 },
  },

  // ==================== AIR MAGIC ====================

  haste: {
    id: 'haste', name: 'Haste', school: 'air', level: 1,
    manaCost: 6, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'speed', modifier: 3 },
  },
  view_air: {
    id: 'view_air', name: 'View Air', school: 'air', level: 1,
    manaCost: 2, target: 'self', duration: 0,
    effect: { type: 'utility' },
  },
  dispel: {
    id: 'dispel', name: 'Dispel', school: 'air', level: 1,
    manaCost: 5, target: 'unit', duration: 0,
    effect: { type: 'utility' },
  },
  disrupting_ray: {
    id: 'disrupting_ray', name: 'Disrupting Ray', school: 'air', level: 2,
    manaCost: 10, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'defense', modifier: -3 },
  },
  air_shield: {
    id: 'air_shield', name: 'Air Shield', school: 'air', level: 2,
    manaCost: 7, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 4 },
  },
  lightning_bolt: {
    id: 'lightning_bolt', name: 'Lightning Bolt', school: 'air', level: 2,
    manaCost: 10, target: 'unit', duration: 0,
    effect: { type: 'damage', value: 25 },
  },
  anti_magic: {
    id: 'anti_magic', name: 'Anti-Magic', school: 'air', level: 3,
    manaCost: 15, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 0 },
  },
  teleport: {
    id: 'teleport', name: 'Teleport', school: 'air', level: 3,
    manaCost: 15, target: 'unit', duration: 0,
    effect: { type: 'utility' },
  },
  chain_lightning: {
    id: 'chain_lightning', name: 'Chain Lightning', school: 'air', level: 4,
    manaCost: 24, target: 'unit', duration: 0,
    effect: { type: 'damage', value: 40 },
  },
  dimension_door: {
    id: 'dimension_door', name: 'Dimension Door', school: 'air', level: 5,
    manaCost: 25, target: 'tile', duration: 0,
    effect: { type: 'utility' },
  },
  fly: {
    id: 'fly', name: 'Fly', school: 'air', level: 5,
    manaCost: 20, target: 'self', duration: 1,
    effect: { type: 'utility' },
  },
  magic_mirror: {
    id: 'magic_mirror', name: 'Magic Mirror', school: 'air', level: 5,
    manaCost: 25, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 2 },
  },
  forgetfulness: {
    id: 'forgetfulness', name: 'Forgetfulness', school: 'air', level: 2,
    manaCost: 8, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'shots', modifier: -100 },
  },
  precision: {
    id: 'precision', name: 'Precision', school: 'air', level: 1,
    manaCost: 4, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'attack', modifier: 3 },
  },
  visions: {
    id: 'visions', name: 'Visions', school: 'air', level: 1,
    manaCost: 4, target: 'tile', duration: 0,
    effect: { type: 'utility' },
  },

  // ==================== WATER MAGIC ====================

  bless: {
    id: 'bless', name: 'Bless', school: 'water', level: 1,
    manaCost: 5, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'damageMin', modifier: 1 },
  },
  cure: {
    id: 'cure', name: 'Cure', school: 'water', level: 1,
    manaCost: 6, target: 'unit', duration: 0,
    effect: { type: 'heal', value: 5 },
  },
  summon_boat: {
    id: 'summon_boat', name: 'Summon Boat', school: 'water', level: 1,
    manaCost: 8, target: 'self', duration: 0,
    effect: { type: 'utility' },
  },
  ice_bolt: {
    id: 'ice_bolt', name: 'Ice Bolt', school: 'water', level: 2,
    manaCost: 8, target: 'unit', duration: 0,
    effect: { type: 'damage', value: 20 },
  },
  weakness: {
    id: 'weakness', name: 'Weakness', school: 'water', level: 2,
    manaCost: 8, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'attack', modifier: -3 },
  },
  scuttle_boat: {
    id: 'scuttle_boat', name: 'Scuttle Boat', school: 'water', level: 2,
    manaCost: 8, target: 'tile', duration: 0,
    effect: { type: 'utility' },
  },
  frost_ring: {
    id: 'frost_ring', name: 'Frost Ring', school: 'water', level: 3,
    manaCost: 12, target: 'tile', duration: 0,
    effect: { type: 'damage', value: 30 },
  },
  protection: {
    id: 'protection', name: 'Protection', school: 'water', level: 3,
    manaCost: 10, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 6 },
  },
  water_walk: {
    id: 'water_walk', name: 'Water Walk', school: 'water', level: 4,
    manaCost: 12, target: 'self', duration: 1,
    effect: { type: 'utility' },
  },
  resurrect: {
    id: 'resurrect', name: 'Resurrect', school: 'water', level: 4,
    manaCost: 20, target: 'unit', duration: 0,
    effect: { type: 'heal', value: 50 },
  },
  animate_dead: {
    id: 'animate_dead', name: 'Animate Dead', school: 'water', level: 4,
    manaCost: 15, target: 'unit', duration: 0,
    effect: { type: 'heal', value: 40 },
  },
  clone: {
    id: 'clone', name: 'Clone', school: 'water', level: 5,
    manaCost: 24, target: 'unit', duration: 3,
    effect: { type: 'summon' },
  },
  town_portal: {
    id: 'town_portal', name: 'Town Portal', school: 'water', level: 5,
    manaCost: 16, target: 'self', duration: 0,
    effect: { type: 'utility' },
  },
  prayer: {
    id: 'prayer', name: 'Prayer', school: 'water', level: 3,
    manaCost: 12, target: 'all_allies', duration: 3,
    effect: { type: 'buff', stat: 'attack', modifier: 2 },
  },

  // ==================== EARTH MAGIC ====================

  slow: {
    id: 'slow', name: 'Slow', school: 'earth', level: 1,
    manaCost: 6, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'speed', modifier: -2 },
  },
  stone_skin: {
    id: 'stone_skin', name: 'Stone Skin', school: 'earth', level: 1,
    manaCost: 5, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 3 },
  },
  view_earth: {
    id: 'view_earth', name: 'View Earth', school: 'earth', level: 1,
    manaCost: 2, target: 'self', duration: 0,
    effect: { type: 'utility' },
  },
  quicksand: {
    id: 'quicksand', name: 'Quicksand', school: 'earth', level: 2,
    manaCost: 8, target: 'tile', duration: 3,
    effect: { type: 'debuff', stat: 'speed', modifier: -100 },
  },
  shield: {
    id: 'shield', name: 'Shield', school: 'earth', level: 1,
    manaCost: 5, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'defense', modifier: 3 },
  },
  earthquake: {
    id: 'earthquake', name: 'Earthquake', school: 'earth', level: 3,
    manaCost: 12, target: 'all_enemies', duration: 0,
    effect: { type: 'damage', value: 20 },
  },
  land_mine: {
    id: 'land_mine', name: 'Land Mine', school: 'earth', level: 3,
    manaCost: 18, target: 'tile', duration: 5,
    effect: { type: 'damage', value: 25 },
  },
  force_field: {
    id: 'force_field', name: 'Force Field', school: 'earth', level: 3,
    manaCost: 12, target: 'tile', duration: 2,
    effect: { type: 'utility' },
  },
  implosion: {
    id: 'implosion', name: 'Implosion', school: 'earth', level: 4,
    manaCost: 30, target: 'unit', duration: 0,
    effect: { type: 'damage', value: 200 },
  },
  resurrection: {
    id: 'resurrection', name: 'Resurrection', school: 'earth', level: 5,
    manaCost: 20, target: 'unit', duration: 0,
    effect: { type: 'heal', value: 50 },
  },
  summon_earth_elemental: {
    id: 'summon_earth_elemental', name: 'Summon Earth Elemental', school: 'earth', level: 5,
    manaCost: 25, target: 'tile', duration: 0,
    effect: { type: 'summon' },
  },
  summon_fire_elemental: {
    id: 'summon_fire_elemental', name: 'Summon Fire Elemental', school: 'fire', level: 5,
    manaCost: 25, target: 'tile', duration: 0,
    effect: { type: 'summon' },
  },
  summon_water_elemental: {
    id: 'summon_water_elemental', name: 'Summon Water Elemental', school: 'water', level: 5,
    manaCost: 25, target: 'tile', duration: 0,
    effect: { type: 'summon' },
  },
  summon_air_elemental: {
    id: 'summon_air_elemental', name: 'Summon Air Elemental', school: 'air', level: 5,
    manaCost: 25, target: 'tile', duration: 0,
    effect: { type: 'summon' },
  },
  hypnotize: {
    id: 'hypnotize', name: 'Hypnotize', school: 'water', level: 2,
    manaCost: 12, target: 'unit', duration: 3,
    effect: { type: 'debuff', stat: 'attack', modifier: 0 },
  },
  slayer: {
    id: 'slayer', name: 'Slayer', school: 'fire', level: 2,
    manaCost: 10, target: 'unit', duration: 3,
    effect: { type: 'buff', stat: 'attack', modifier: 8 },
  },
};
