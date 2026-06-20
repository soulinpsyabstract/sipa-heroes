import { CreatureStats } from '../types';

export const CREATURES: Record<string, CreatureStats> = {

  // ==================== CASTLE ====================

  pikeman: {
    id: 'pikeman', name: 'Pikeman', faction: 'castle', tier: 1,
    attack: 4, defense: 5, damageMin: 1, damageMax: 3, health: 10, speed: 4,
    cost: { gold: 60 }, upgraded: false, baseId: 'pikeman',
  },
  halberdier: {
    id: 'halberdier', name: 'Halberdier', faction: 'castle', tier: 1,
    attack: 6, defense: 5, damageMin: 2, damageMax: 3, health: 10, speed: 5,
    cost: { gold: 75 }, upgraded: true, baseId: 'pikeman',
  },
  archer: {
    id: 'archer', name: 'Archer', faction: 'castle', tier: 2,
    attack: 6, defense: 3, damageMin: 2, damageMax: 3, health: 10, speed: 4,
    shots: 12,
    cost: { gold: 100 }, upgraded: false, baseId: 'archer',
  },
  marksman: {
    id: 'marksman', name: 'Marksman', faction: 'castle', tier: 2,
    attack: 6, defense: 3, damageMin: 2, damageMax: 3, health: 10, speed: 6,
    shots: 24,
    cost: { gold: 150 }, upgraded: true, baseId: 'archer',
  },
  griffin: {
    id: 'griffin', name: 'Griffin', faction: 'castle', tier: 3,
    attack: 8, defense: 8, damageMin: 3, damageMax: 7, health: 25, speed: 6,
    flying: true,
    cost: { gold: 200 }, upgraded: false, baseId: 'griffin',
  },
  royal_griffin: {
    id: 'royal_griffin', name: 'Royal Griffin', faction: 'castle', tier: 3,
    attack: 9, defense: 9, damageMin: 3, damageMax: 7, health: 25, speed: 9,
    flying: true,
    cost: { gold: 240 }, upgraded: true, baseId: 'griffin',
  },
  swordsman: {
    id: 'swordsman', name: 'Swordsman', faction: 'castle', tier: 4,
    attack: 10, defense: 12, damageMin: 6, damageMax: 9, health: 35, speed: 5,
    cost: { gold: 300 }, upgraded: false, baseId: 'swordsman',
  },
  crusader: {
    id: 'crusader', name: 'Crusader', faction: 'castle', tier: 4,
    attack: 12, defense: 12, damageMin: 6, damageMax: 9, health: 35, speed: 6,
    cost: { gold: 350 }, upgraded: true, baseId: 'swordsman',
  },
  monk: {
    id: 'monk', name: 'Monk', faction: 'castle', tier: 5,
    attack: 12, defense: 7, damageMin: 10, damageMax: 12, health: 30, speed: 5,
    shots: 12,
    cost: { gold: 400 }, upgraded: false, baseId: 'monk',
  },
  zealot: {
    id: 'zealot', name: 'Zealot', faction: 'castle', tier: 5,
    attack: 12, defense: 10, damageMin: 10, damageMax: 12, health: 30, speed: 7,
    shots: 24,
    cost: { gold: 500 }, upgraded: true, baseId: 'monk',
  },
  cavalier: {
    id: 'cavalier', name: 'Cavalier', faction: 'castle', tier: 6,
    attack: 15, defense: 15, damageMin: 15, damageMax: 25, health: 100, speed: 7,
    cost: { gold: 1000 }, upgraded: false, baseId: 'cavalier',
  },
  champion: {
    id: 'champion', name: 'Champion', faction: 'castle', tier: 6,
    attack: 16, defense: 16, damageMin: 20, damageMax: 25, health: 100, speed: 9,
    cost: { gold: 1200 }, upgraded: true, baseId: 'cavalier',
  },
  angel: {
    id: 'angel', name: 'Angel', faction: 'castle', tier: 7,
    attack: 20, defense: 20, damageMin: 25, damageMax: 50, health: 200, speed: 12,
    flying: true,
    cost: { gold: 3000, resource: { type: 'gem', amount: 1 } },
    upgraded: false, baseId: 'angel',
  },
  archangel: {
    id: 'archangel', name: 'Archangel', faction: 'castle', tier: 7,
    attack: 30, defense: 30, damageMin: 30, damageMax: 50, health: 250, speed: 18,
    flying: true,
    spells: ['resurrection'],
    cost: { gold: 5000, resource: { type: 'gem', amount: 1 } },
    upgraded: true, baseId: 'angel',
  },

  // ==================== RAMPART ====================

  centaur: {
    id: 'centaur', name: 'Centaur', faction: 'rampart', tier: 1,
    attack: 5, defense: 3, damageMin: 2, damageMax: 3, health: 8, speed: 6,
    shots: 8,
    cost: { gold: 70 }, upgraded: false, baseId: 'centaur',
  },
  centaur_captain: {
    id: 'centaur_captain', name: 'Centaur Captain', faction: 'rampart', tier: 1,
    attack: 6, defense: 4, damageMin: 2, damageMax: 3, health: 10, speed: 7,
    shots: 16,
    cost: { gold: 90 }, upgraded: true, baseId: 'centaur',
  },
  dwarf: {
    id: 'dwarf', name: 'Dwarf', faction: 'rampart', tier: 2,
    attack: 6, defense: 7, damageMin: 2, damageMax: 4, health: 20, speed: 4,
    cost: { gold: 125 }, upgraded: false, baseId: 'dwarf',
  },
  battle_dwarf: {
    id: 'battle_dwarf', name: 'Battle Dwarf', faction: 'rampart', tier: 2,
    attack: 7, defense: 7, damageMin: 2, damageMax: 4, health: 20, speed: 5,
    cost: { gold: 175 }, upgraded: true, baseId: 'dwarf',
  },
  wood_elf: {
    id: 'wood_elf', name: 'Wood Elf', faction: 'rampart', tier: 3,
    attack: 9, defense: 5, damageMin: 3, damageMax: 5, health: 15, speed: 6,
    shots: 24,
    cost: { gold: 200 }, upgraded: false, baseId: 'wood_elf',
  },
  grand_elf: {
    id: 'grand_elf', name: 'Grand Elf', faction: 'rampart', tier: 3,
    attack: 9, defense: 5, damageMin: 3, damageMax: 5, health: 15, speed: 7,
    shots: 32,
    cost: { gold: 250 }, upgraded: true, baseId: 'wood_elf',
  },
  pegasus: {
    id: 'pegasus', name: 'Pegasus', faction: 'rampart', tier: 4,
    attack: 9, defense: 9, damageMin: 5, damageMax: 9, health: 35, speed: 7,
    flying: true,
    cost: { gold: 350 }, upgraded: false, baseId: 'pegasus',
  },
  silver_pegasus: {
    id: 'silver_pegasus', name: 'Silver Pegasus', faction: 'rampart', tier: 4,
    attack: 10, defense: 10, damageMin: 5, damageMax: 9, health: 35, speed: 10,
    flying: true,
    cost: { gold: 400 }, upgraded: true, baseId: 'pegasus',
  },
  dendroid_guard: {
    id: 'dendroid_guard', name: 'Dendroid Guard', faction: 'rampart', tier: 5,
    attack: 9, defense: 12, damageMin: 10, damageMax: 14, health: 55, speed: 3,
    cost: { gold: 350 }, upgraded: false, baseId: 'dendroid_guard',
  },
  dendroid_soldier: {
    id: 'dendroid_soldier', name: 'Dendroid Soldier', faction: 'rampart', tier: 5,
    attack: 12, defense: 12, damageMin: 10, damageMax: 14, health: 65, speed: 4,
    cost: { gold: 400 }, upgraded: true, baseId: 'dendroid_guard',
  },
  unicorn: {
    id: 'unicorn', name: 'Unicorn', faction: 'rampart', tier: 6,
    attack: 15, defense: 15, damageMin: 15, damageMax: 25, health: 90, speed: 8,
    cost: { gold: 1000 }, upgraded: false, baseId: 'unicorn',
  },
  war_unicorn: {
    id: 'war_unicorn', name: 'War Unicorn', faction: 'rampart', tier: 6,
    attack: 17, defense: 17, damageMin: 15, damageMax: 25, health: 95, speed: 9,
    cost: { gold: 1100 }, upgraded: true, baseId: 'unicorn',
  },
  green_dragon: {
    id: 'green_dragon', name: 'Green Dragon', faction: 'rampart', tier: 7,
    attack: 23, defense: 23, damageMin: 30, damageMax: 50, health: 160, speed: 9,
    flying: true,
    cost: { gold: 4000, resource: { type: 'crystal', amount: 2 } },
    upgraded: false, baseId: 'green_dragon',
  },
  gold_dragon: {
    id: 'gold_dragon', name: 'Gold Dragon', faction: 'rampart', tier: 7,
    attack: 27, defense: 27, damageMin: 35, damageMax: 55, health: 200, speed: 11,
    flying: true,
    cost: { gold: 5000, resource: { type: 'crystal', amount: 2 } },
    upgraded: true, baseId: 'green_dragon',
  },

  // ==================== TOWER ====================

  gremlin: {
    id: 'gremlin', name: 'Gremlin', faction: 'tower', tier: 1,
    attack: 3, defense: 3, damageMin: 1, damageMax: 2, health: 4, speed: 4,
    shots: 8,
    cost: { gold: 30 }, upgraded: false, baseId: 'gremlin',
  },
  master_gremlin: {
    id: 'master_gremlin', name: 'Master Gremlin', faction: 'tower', tier: 1,
    attack: 4, defense: 4, damageMin: 2, damageMax: 3, health: 6, speed: 5,
    shots: 16,
    cost: { gold: 45 }, upgraded: true, baseId: 'gremlin',
  },
  stone_gargoyle: {
    id: 'stone_gargoyle', name: 'Stone Gargoyle', faction: 'tower', tier: 2,
    attack: 6, defense: 6, damageMin: 3, damageMax: 4, health: 11, speed: 6,
    flying: true,
    cost: { gold: 125 }, upgraded: false, baseId: 'stone_gargoyle',
  },
  obsidian_gargoyle: {
    id: 'obsidian_gargoyle', name: 'Obsidian Gargoyle', faction: 'tower', tier: 2,
    attack: 7, defense: 7, damageMin: 3, damageMax: 4, health: 11, speed: 8,
    flying: true,
    cost: { gold: 175 }, upgraded: true, baseId: 'stone_gargoyle',
  },
  stone_golem: {
    id: 'stone_golem', name: 'Stone Golem', faction: 'tower', tier: 3,
    attack: 7, defense: 10, damageMin: 4, damageMax: 5, health: 30, speed: 3,
    cost: { gold: 225 }, upgraded: false, baseId: 'stone_golem',
  },
  iron_golem: {
    id: 'iron_golem', name: 'Iron Golem', faction: 'tower', tier: 3,
    attack: 9, defense: 12, damageMin: 5, damageMax: 7, health: 35, speed: 4,
    cost: { gold: 275 }, upgraded: true, baseId: 'stone_golem',
  },
  mage: {
    id: 'mage', name: 'Mage', faction: 'tower', tier: 4,
    attack: 11, defense: 7, damageMin: 7, damageMax: 9, health: 25, speed: 5,
    shots: 12,
    cost: { gold: 400 }, upgraded: false, baseId: 'mage',
  },
  arch_mage: {
    id: 'arch_mage', name: 'Arch Mage', faction: 'tower', tier: 4,
    attack: 12, defense: 8, damageMin: 7, damageMax: 9, health: 25, speed: 7,
    shots: 24,
    cost: { gold: 500 }, upgraded: true, baseId: 'mage',
  },
  genie: {
    id: 'genie', name: 'Genie', faction: 'tower', tier: 5,
    attack: 10, defense: 9, damageMin: 14, damageMax: 16, health: 50, speed: 9,
    flying: true,
    cost: { gold: 600, resource: { type: 'gem', amount: 1 } },
    upgraded: false, baseId: 'genie',
  },
  master_genie: {
    id: 'master_genie', name: 'Master Genie', faction: 'tower', tier: 5,
    attack: 12, defense: 10, damageMin: 14, damageMax: 16, health: 50, speed: 12,
    flying: true,
    cost: { gold: 750, resource: { type: 'gem', amount: 1 } },
    upgraded: true, baseId: 'genie',
  },
  naga: {
    id: 'naga', name: 'Naga', faction: 'tower', tier: 6,
    attack: 16, defense: 13, damageMin: 20, damageMax: 25, health: 100, speed: 6,
    cost: { gold: 1500, resource: { type: 'gem', amount: 1 } },
    upgraded: false, baseId: 'naga',
  },
  naga_queen: {
    id: 'naga_queen', name: 'Naga Queen', faction: 'tower', tier: 6,
    attack: 19, defense: 16, damageMin: 25, damageMax: 30, health: 110, speed: 7,
    cost: { gold: 1750, resource: { type: 'gem', amount: 1 } },
    upgraded: true, baseId: 'naga',
  },
  giant: {
    id: 'giant', name: 'Giant', faction: 'tower', tier: 7,
    attack: 23, defense: 23, damageMin: 40, damageMax: 60, health: 200, speed: 6,
    cost: { gold: 3000, resource: { type: 'gem', amount: 2 } },
    upgraded: false, baseId: 'giant',
  },
  titan: {
    id: 'titan', name: 'Titan', faction: 'tower', tier: 7,
    attack: 25, defense: 25, damageMin: 40, damageMax: 60, health: 300, speed: 7,
    shots: 12,
    cost: { gold: 5000, resource: { type: 'gem', amount: 2 } },
    upgraded: true, baseId: 'giant',
  },

  // ==================== INFERNO ====================

  imp: {
    id: 'imp', name: 'Imp', faction: 'inferno', tier: 1,
    attack: 2, defense: 2, damageMin: 1, damageMax: 3, health: 4, speed: 5,
    flying: true,
    cost: { gold: 40 }, upgraded: false, baseId: 'imp',
  },
  familiar: {
    id: 'familiar', name: 'Familiar', faction: 'inferno', tier: 1,
    attack: 4, defense: 4, damageMin: 1, damageMax: 3, health: 6, speed: 7,
    flying: true,
    cost: { gold: 60 }, upgraded: true, baseId: 'imp',
  },
  gog: {
    id: 'gog', name: 'Gog', faction: 'inferno', tier: 2,
    attack: 6, defense: 4, damageMin: 2, damageMax: 5, health: 13, speed: 5,
    shots: 8,
    cost: { gold: 125 }, upgraded: false, baseId: 'gog',
  },
  magog: {
    id: 'magog', name: 'Magog', faction: 'inferno', tier: 2,
    attack: 7, defense: 4, damageMin: 2, damageMax: 6, health: 13, speed: 6,
    shots: 8,
    cost: { gold: 150 }, upgraded: true, baseId: 'gog',
  },
  hell_hound: {
    id: 'hell_hound', name: 'Hell Hound', faction: 'inferno', tier: 3,
    attack: 9, defense: 5, damageMin: 4, damageMax: 6, health: 25, speed: 7,
    cost: { gold: 200 }, upgraded: false, baseId: 'hell_hound',
  },
  cerberus: {
    id: 'cerberus', name: 'Cerberus', faction: 'inferno', tier: 3,
    attack: 10, defense: 6, damageMin: 4, damageMax: 6, health: 25, speed: 9,
    cost: { gold: 250 }, upgraded: true, baseId: 'hell_hound',
  },
  demon: {
    id: 'demon', name: 'Demon', faction: 'inferno', tier: 4,
    attack: 9, defense: 9, damageMin: 5, damageMax: 10, health: 35, speed: 5,
    cost: { gold: 350 }, upgraded: false, baseId: 'demon',
  },
  horned_demon: {
    id: 'horned_demon', name: 'Horned Demon', faction: 'inferno', tier: 4,
    attack: 11, defense: 11, damageMin: 5, damageMax: 10, health: 40, speed: 6,
    cost: { gold: 400 }, upgraded: true, baseId: 'demon',
  },
  pit_fiend: {
    id: 'pit_fiend', name: 'Pit Fiend', faction: 'inferno', tier: 5,
    attack: 13, defense: 13, damageMin: 12, damageMax: 20, health: 70, speed: 7,
    cost: { gold: 700, resource: { type: 'sulfur', amount: 1 } },
    upgraded: false, baseId: 'pit_fiend',
  },
  pit_lord: {
    id: 'pit_lord', name: 'Pit Lord', faction: 'inferno', tier: 5,
    attack: 16, defense: 16, damageMin: 12, damageMax: 20, health: 100, speed: 8,
    cost: { gold: 1000, resource: { type: 'sulfur', amount: 1 } },
    upgraded: true, baseId: 'pit_fiend',
  },
  efreet: {
    id: 'efreet', name: 'Efreet', faction: 'inferno', tier: 6,
    attack: 16, defense: 12, damageMin: 20, damageMax: 30, health: 120, speed: 8,
    flying: true,
    cost: { gold: 1500, resource: { type: 'sulfur', amount: 1 } },
    upgraded: false, baseId: 'efreet',
  },
  efreet_sultan: {
    id: 'efreet_sultan', name: 'Efreet Sultan', faction: 'inferno', tier: 6,
    attack: 18, defense: 14, damageMin: 20, damageMax: 30, health: 120, speed: 11,
    flying: true,
    cost: { gold: 1800, resource: { type: 'sulfur', amount: 1 } },
    upgraded: true, baseId: 'efreet',
  },
  devil: {
    id: 'devil', name: 'Devil', faction: 'inferno', tier: 7,
    attack: 25, defense: 25, damageMin: 30, damageMax: 45, health: 200, speed: 17,
    flying: true,
    cost: { gold: 5000, resource: { type: 'sulfur', amount: 1 } },
    upgraded: false, baseId: 'devil',
  },
  arch_devil: {
    id: 'arch_devil', name: 'Arch Devil', faction: 'inferno', tier: 7,
    attack: 27, defense: 27, damageMin: 30, damageMax: 50, health: 200, speed: 17,
    flying: true,
    cost: { gold: 6666, resource: { type: 'sulfur', amount: 1 } },
    upgraded: true, baseId: 'devil',
  },

  // ==================== NECROPOLIS ====================

  skeleton: {
    id: 'skeleton', name: 'Skeleton', faction: 'necropolis', tier: 1,
    attack: 5, defense: 4, damageMin: 1, damageMax: 3, health: 6, speed: 4,
    undead: true,
    cost: { gold: 60 }, upgraded: false, baseId: 'skeleton',
  },
  skeleton_warrior: {
    id: 'skeleton_warrior', name: 'Skeleton Warrior', faction: 'necropolis', tier: 1,
    attack: 6, defense: 6, damageMin: 1, damageMax: 3, health: 6, speed: 5,
    undead: true,
    cost: { gold: 85 }, upgraded: true, baseId: 'skeleton',
  },
  walking_dead: {
    id: 'walking_dead', name: 'Walking Dead', faction: 'necropolis', tier: 2,
    attack: 5, defense: 5, damageMin: 2, damageMax: 3, health: 15, speed: 3,
    undead: true,
    cost: { gold: 100 }, upgraded: false, baseId: 'walking_dead',
  },
  zombie: {
    id: 'zombie', name: 'Zombie', faction: 'necropolis', tier: 2,
    attack: 5, defense: 5, damageMin: 2, damageMax: 4, health: 20, speed: 4,
    undead: true,
    cost: { gold: 125 }, upgraded: true, baseId: 'walking_dead',
  },
  wight: {
    id: 'wight', name: 'Wight', faction: 'necropolis', tier: 3,
    attack: 7, defense: 7, damageMin: 3, damageMax: 5, health: 18, speed: 5,
    flying: true, undead: true,
    cost: { gold: 200 }, upgraded: false, baseId: 'wight',
  },
  wraith: {
    id: 'wraith', name: 'Wraith', faction: 'necropolis', tier: 3,
    attack: 8, defense: 8, damageMin: 3, damageMax: 5, health: 18, speed: 7,
    flying: true, undead: true,
    cost: { gold: 250 }, upgraded: true, baseId: 'wight',
  },
  vampire: {
    id: 'vampire', name: 'Vampire', faction: 'necropolis', tier: 4,
    attack: 10, defense: 9, damageMin: 5, damageMax: 8, health: 30, speed: 6,
    flying: true, undead: true,
    cost: { gold: 360 }, upgraded: false, baseId: 'vampire',
  },
  vampire_lord: {
    id: 'vampire_lord', name: 'Vampire Lord', faction: 'necropolis', tier: 4,
    attack: 10, defense: 10, damageMin: 5, damageMax: 8, health: 40, speed: 9,
    flying: true, undead: true,
    spells: ['life_drain'],
    cost: { gold: 500 }, upgraded: true, baseId: 'vampire',
  },
  lich: {
    id: 'lich', name: 'Lich', faction: 'necropolis', tier: 5,
    attack: 13, defense: 10, damageMin: 11, damageMax: 15, health: 30, speed: 6,
    shots: 12, undead: true,
    cost: { gold: 550, resource: { type: 'mercury', amount: 1 } },
    upgraded: false, baseId: 'lich',
  },
  power_lich: {
    id: 'power_lich', name: 'Power Lich', faction: 'necropolis', tier: 5,
    attack: 17, defense: 13, damageMin: 11, damageMax: 15, health: 40, speed: 7,
    shots: 24, undead: true,
    cost: { gold: 700, resource: { type: 'mercury', amount: 1 } },
    upgraded: true, baseId: 'lich',
  },
  black_knight: {
    id: 'black_knight', name: 'Black Knight', faction: 'necropolis', tier: 6,
    attack: 16, defense: 16, damageMin: 15, damageMax: 30, health: 150, speed: 6,
    undead: true,
    cost: { gold: 1500, resource: { type: 'mercury', amount: 1 } },
    upgraded: false, baseId: 'black_knight',
  },
  dread_knight: {
    id: 'dread_knight', name: 'Dread Knight', faction: 'necropolis', tier: 6,
    attack: 18, defense: 18, damageMin: 15, damageMax: 30, health: 150, speed: 9,
    undead: true,
    cost: { gold: 2000, resource: { type: 'mercury', amount: 1 } },
    upgraded: true, baseId: 'black_knight',
  },
  bone_dragon: {
    id: 'bone_dragon', name: 'Bone Dragon', faction: 'necropolis', tier: 7,
    attack: 17, defense: 15, damageMin: 25, damageMax: 50, health: 150, speed: 9,
    flying: true, undead: true,
    cost: { gold: 3000, resource: { type: 'mercury', amount: 2 } },
    upgraded: false, baseId: 'bone_dragon',
  },
  ghost_dragon: {
    id: 'ghost_dragon', name: 'Ghost Dragon', faction: 'necropolis', tier: 7,
    attack: 19, defense: 17, damageMin: 25, damageMax: 50, health: 200, speed: 11,
    flying: true, undead: true,
    cost: { gold: 4000, resource: { type: 'mercury', amount: 2 } },
    upgraded: true, baseId: 'bone_dragon',
  },

  // ==================== DUNGEON ====================

  troglodyte: {
    id: 'troglodyte', name: 'Troglodyte', faction: 'dungeon', tier: 1,
    attack: 4, defense: 3, damageMin: 1, damageMax: 3, health: 5, speed: 4,
    cost: { gold: 50 }, upgraded: false, baseId: 'troglodyte',
  },
  infernal_troglodyte: {
    id: 'infernal_troglodyte', name: 'Infernal Troglodyte', faction: 'dungeon', tier: 1,
    attack: 5, defense: 5, damageMin: 1, damageMax: 4, health: 7, speed: 5,
    cost: { gold: 75 }, upgraded: true, baseId: 'troglodyte',
  },
  harpy: {
    id: 'harpy', name: 'Harpy', faction: 'dungeon', tier: 2,
    attack: 6, defense: 5, damageMin: 2, damageMax: 3, health: 14, speed: 6,
    flying: true,
    cost: { gold: 130 }, upgraded: false, baseId: 'harpy',
  },
  harpy_hag: {
    id: 'harpy_hag', name: 'Harpy Hag', faction: 'dungeon', tier: 2,
    attack: 7, defense: 7, damageMin: 2, damageMax: 4, health: 14, speed: 6,
    flying: true,
    cost: { gold: 170 }, upgraded: true, baseId: 'harpy',
  },
  beholder: {
    id: 'beholder', name: 'Beholder', faction: 'dungeon', tier: 3,
    attack: 8, defense: 6, damageMin: 4, damageMax: 6, health: 19, speed: 5,
    shots: 8,
    cost: { gold: 200 }, upgraded: false, baseId: 'beholder',
  },
  evil_eye: {
    id: 'evil_eye', name: 'Evil Eye', faction: 'dungeon', tier: 3,
    attack: 9, defense: 7, damageMin: 4, damageMax: 6, health: 19, speed: 6,
    shots: 16,
    cost: { gold: 250 }, upgraded: true, baseId: 'beholder',
  },
  medusa: {
    id: 'medusa', name: 'Medusa', faction: 'dungeon', tier: 4,
    attack: 12, defense: 9, damageMin: 6, damageMax: 10, health: 35, speed: 5,
    shots: 8,
    cost: { gold: 330 }, upgraded: false, baseId: 'medusa',
  },
  medusa_queen: {
    id: 'medusa_queen', name: 'Medusa Queen', faction: 'dungeon', tier: 4,
    attack: 13, defense: 10, damageMin: 6, damageMax: 10, health: 35, speed: 6,
    shots: 16,
    cost: { gold: 380 }, upgraded: true, baseId: 'medusa',
  },
  minotaur: {
    id: 'minotaur', name: 'Minotaur', faction: 'dungeon', tier: 5,
    attack: 14, defense: 12, damageMin: 12, damageMax: 20, health: 50, speed: 6,
    cost: { gold: 500 }, upgraded: false, baseId: 'minotaur',
  },
  minotaur_king: {
    id: 'minotaur_king', name: 'Minotaur King', faction: 'dungeon', tier: 5,
    attack: 15, defense: 15, damageMin: 12, damageMax: 20, health: 60, speed: 7,
    cost: { gold: 600 }, upgraded: true, baseId: 'minotaur',
  },
  manticore: {
    id: 'manticore', name: 'Manticore', faction: 'dungeon', tier: 6,
    attack: 15, defense: 13, damageMin: 14, damageMax: 28, health: 115, speed: 8,
    flying: true,
    cost: { gold: 1500, resource: { type: 'sulfur', amount: 1 } },
    upgraded: false, baseId: 'manticore',
  },
  scorpicore: {
    id: 'scorpicore', name: 'Scorpicore', faction: 'dungeon', tier: 6,
    attack: 17, defense: 15, damageMin: 14, damageMax: 28, health: 115, speed: 11,
    flying: true,
    cost: { gold: 1800, resource: { type: 'sulfur', amount: 1 } },
    upgraded: true, baseId: 'manticore',
  },
  red_dragon: {
    id: 'red_dragon', name: 'Red Dragon', faction: 'dungeon', tier: 7,
    attack: 25, defense: 25, damageMin: 35, damageMax: 55, health: 180, speed: 11,
    flying: true,
    cost: { gold: 4000, resource: { type: 'sulfur', amount: 2 } },
    upgraded: false, baseId: 'red_dragon',
  },
  black_dragon: {
    id: 'black_dragon', name: 'Black Dragon', faction: 'dungeon', tier: 7,
    attack: 32, defense: 32, damageMin: 40, damageMax: 60, health: 300, speed: 14,
    flying: true,
    cost: { gold: 5000, resource: { type: 'sulfur', amount: 2 } },
    upgraded: true, baseId: 'red_dragon',
  },

  // ==================== STRONGHOLD ====================

  goblin: {
    id: 'goblin', name: 'Goblin', faction: 'stronghold', tier: 1,
    attack: 3, defense: 3, damageMin: 1, damageMax: 2, health: 5, speed: 5,
    cost: { gold: 40 }, upgraded: false, baseId: 'goblin',
  },
  hobgoblin: {
    id: 'hobgoblin', name: 'Hobgoblin', faction: 'stronghold', tier: 1,
    attack: 5, defense: 4, damageMin: 1, damageMax: 3, health: 5, speed: 6,
    cost: { gold: 50 }, upgraded: true, baseId: 'goblin',
  },
  wolf_rider: {
    id: 'wolf_rider', name: 'Wolf Rider', faction: 'stronghold', tier: 2,
    attack: 6, defense: 3, damageMin: 3, damageMax: 5, health: 18, speed: 6,
    cost: { gold: 100 }, upgraded: false, baseId: 'wolf_rider',
  },
  wolf_raider: {
    id: 'wolf_raider', name: 'Wolf Raider', faction: 'stronghold', tier: 2,
    attack: 7, defense: 5, damageMin: 3, damageMax: 6, health: 20, speed: 8,
    cost: { gold: 130 }, upgraded: true, baseId: 'wolf_rider',
  },
  orc: {
    id: 'orc', name: 'Orc', faction: 'stronghold', tier: 3,
    attack: 9, defense: 4, damageMin: 3, damageMax: 5, health: 20, speed: 4,
    shots: 8,
    cost: { gold: 150 }, upgraded: false, baseId: 'orc',
  },
  orc_chieftain: {
    id: 'orc_chieftain', name: 'Orc Chieftain', faction: 'stronghold', tier: 3,
    attack: 9, defense: 5, damageMin: 3, damageMax: 5, health: 25, speed: 5,
    shots: 16,
    cost: { gold: 200 }, upgraded: true, baseId: 'orc',
  },
  ogre: {
    id: 'ogre', name: 'Ogre', faction: 'stronghold', tier: 4,
    attack: 13, defense: 7, damageMin: 7, damageMax: 14, health: 75, speed: 4,
    cost: { gold: 300 }, upgraded: false, baseId: 'ogre',
  },
  ogre_mage: {
    id: 'ogre_mage', name: 'Ogre Mage', faction: 'stronghold', tier: 4,
    attack: 13, defense: 7, damageMin: 7, damageMax: 14, health: 75, speed: 5,
    cost: { gold: 400 }, upgraded: true, baseId: 'ogre',
  },
  roc: {
    id: 'roc', name: 'Roc', faction: 'stronghold', tier: 5,
    attack: 13, defense: 11, damageMin: 14, damageMax: 20, health: 80, speed: 7,
    flying: true,
    cost: { gold: 600 }, upgraded: false, baseId: 'roc',
  },
  thunderbird: {
    id: 'thunderbird', name: 'Thunderbird', faction: 'stronghold', tier: 5,
    attack: 14, defense: 12, damageMin: 14, damageMax: 20, health: 80, speed: 9,
    flying: true,
    cost: { gold: 700 }, upgraded: true, baseId: 'roc',
  },
  cyclops: {
    id: 'cyclops', name: 'Cyclops', faction: 'stronghold', tier: 6,
    attack: 17, defense: 13, damageMin: 21, damageMax: 35, health: 170, speed: 6,
    shots: 2,
    cost: { gold: 1500, resource: { type: 'crystal', amount: 1 } },
    upgraded: false, baseId: 'cyclops',
  },
  cyclops_king: {
    id: 'cyclops_king', name: 'Cyclops King', faction: 'stronghold', tier: 6,
    attack: 17, defense: 14, damageMin: 21, damageMax: 35, health: 170, speed: 7,
    shots: 4,
    cost: { gold: 1700, resource: { type: 'crystal', amount: 1 } },
    upgraded: true, baseId: 'cyclops',
  },
  behemoth: {
    id: 'behemoth', name: 'Behemoth', faction: 'stronghold', tier: 7,
    attack: 17, defense: 17, damageMin: 30, damageMax: 50, health: 300, speed: 6,
    cost: { gold: 3000 }, upgraded: false, baseId: 'behemoth',
  },
  ancient_behemoth: {
    id: 'ancient_behemoth', name: 'Ancient Behemoth', faction: 'stronghold', tier: 7,
    attack: 19, defense: 19, damageMin: 30, damageMax: 50, health: 400, speed: 8,
    cost: { gold: 4500 }, upgraded: true, baseId: 'behemoth',
  },

  // ==================== FORTRESS ====================

  gnoll: {
    id: 'gnoll', name: 'Gnoll', faction: 'fortress', tier: 1,
    attack: 4, defense: 5, damageMin: 1, damageMax: 4, health: 6, speed: 4,
    cost: { gold: 50 }, upgraded: false, baseId: 'gnoll',
  },
  gnoll_marauder: {
    id: 'gnoll_marauder', name: 'Gnoll Marauder', faction: 'fortress', tier: 1,
    attack: 6, defense: 5, damageMin: 2, damageMax: 5, health: 8, speed: 5,
    cost: { gold: 70 }, upgraded: true, baseId: 'gnoll',
  },
  lizardman: {
    id: 'lizardman', name: 'Lizardman', faction: 'fortress', tier: 2,
    attack: 6, defense: 6, damageMin: 2, damageMax: 4, health: 10, speed: 4,
    shots: 6,
    cost: { gold: 100 }, upgraded: false, baseId: 'lizardman',
  },
  lizard_warrior: {
    id: 'lizard_warrior', name: 'Lizard Warrior', faction: 'fortress', tier: 2,
    attack: 7, defense: 6, damageMin: 2, damageMax: 4, health: 10, speed: 5,
    shots: 12,
    cost: { gold: 130 }, upgraded: true, baseId: 'lizardman',
  },
  serpent_fly: {
    id: 'serpent_fly', name: 'Serpent Fly', faction: 'fortress', tier: 3,
    attack: 9, defense: 9, damageMin: 2, damageMax: 5, health: 15, speed: 9,
    flying: true,
    cost: { gold: 200 }, upgraded: false, baseId: 'serpent_fly',
  },
  dragon_fly: {
    id: 'dragon_fly', name: 'Dragon Fly', faction: 'fortress', tier: 3,
    attack: 10, defense: 10, damageMin: 2, damageMax: 8, health: 20, speed: 11,
    flying: true,
    cost: { gold: 240 }, upgraded: true, baseId: 'serpent_fly',
  },
  basilisk: {
    id: 'basilisk', name: 'Basilisk', faction: 'fortress', tier: 4,
    attack: 11, defense: 9, damageMin: 6, damageMax: 12, health: 45, speed: 5,
    cost: { gold: 350 }, upgraded: false, baseId: 'basilisk',
  },
  greater_basilisk: {
    id: 'greater_basilisk', name: 'Greater Basilisk', faction: 'fortress', tier: 4,
    attack: 12, defense: 10, damageMin: 6, damageMax: 12, health: 50, speed: 6,
    cost: { gold: 425 }, upgraded: true, baseId: 'basilisk',
  },
  gorgon: {
    id: 'gorgon', name: 'Gorgon', faction: 'fortress', tier: 5,
    attack: 10, defense: 14, damageMin: 12, damageMax: 20, health: 70, speed: 5,
    cost: { gold: 500, resource: { type: 'sulfur', amount: 1 } },
    upgraded: false, baseId: 'gorgon',
  },
  mighty_gorgon: {
    id: 'mighty_gorgon', name: 'Mighty Gorgon', faction: 'fortress', tier: 5,
    attack: 12, defense: 16, damageMin: 12, damageMax: 20, health: 70, speed: 6,
    cost: { gold: 650, resource: { type: 'sulfur', amount: 1 } },
    upgraded: true, baseId: 'gorgon',
  },
  wyvern: {
    id: 'wyvern', name: 'Wyvern', faction: 'fortress', tier: 6,
    attack: 14, defense: 14, damageMin: 14, damageMax: 24, health: 130, speed: 9,
    flying: true,
    cost: { gold: 1100, resource: { type: 'sulfur', amount: 1 } },
    upgraded: false, baseId: 'wyvern',
  },
  wyvern_monarch: {
    id: 'wyvern_monarch', name: 'Wyvern Monarch', faction: 'fortress', tier: 6,
    attack: 16, defense: 16, damageMin: 14, damageMax: 24, health: 130, speed: 11,
    flying: true,
    cost: { gold: 1300, resource: { type: 'sulfur', amount: 1 } },
    upgraded: true, baseId: 'wyvern',
  },
  hydra: {
    id: 'hydra', name: 'Hydra', faction: 'fortress', tier: 7,
    attack: 16, defense: 16, damageMin: 20, damageMax: 40, health: 350, speed: 4,
    cost: { gold: 3000 }, upgraded: false, baseId: 'hydra',
  },
  chaos_hydra: {
    id: 'chaos_hydra', name: 'Chaos Hydra', faction: 'fortress', tier: 7,
    attack: 18, defense: 18, damageMin: 20, damageMax: 40, health: 400, speed: 5,
    cost: { gold: 4000 }, upgraded: true, baseId: 'hydra',
  },

  // ==================== CONFLUX ====================

  pixie: {
    id: 'pixie', name: 'Pixie', faction: 'conflux', tier: 1,
    attack: 3, defense: 3, damageMin: 1, damageMax: 3, health: 3, speed: 7,
    flying: true,
    cost: { gold: 30 }, upgraded: false, baseId: 'pixie',
  },
  sprite: {
    id: 'sprite', name: 'Sprite', faction: 'conflux', tier: 1,
    attack: 4, defense: 4, damageMin: 1, damageMax: 4, health: 4, speed: 9,
    flying: true,
    cost: { gold: 50 }, upgraded: true, baseId: 'pixie',
  },
  air_elemental: {
    id: 'air_elemental', name: 'Air Elemental', faction: 'conflux', tier: 2,
    attack: 7, defense: 7, damageMin: 2, damageMax: 8, health: 18, speed: 9,
    flying: true,
    cost: { gold: 150 }, upgraded: false, baseId: 'air_elemental',
  },
  storm_elemental: {
    id: 'storm_elemental', name: 'Storm Elemental', faction: 'conflux', tier: 2,
    attack: 8, defense: 8, damageMin: 2, damageMax: 9, health: 22, speed: 10,
    flying: true,
    cost: { gold: 200 }, upgraded: true, baseId: 'air_elemental',
  },
  water_elemental: {
    id: 'water_elemental', name: 'Water Elemental', faction: 'conflux', tier: 3,
    attack: 8, defense: 8, damageMin: 4, damageMax: 6, health: 24, speed: 6,
    cost: { gold: 200 }, upgraded: false, baseId: 'water_elemental',
  },
  ice_elemental: {
    id: 'ice_elemental', name: 'Ice Elemental', faction: 'conflux', tier: 3,
    attack: 9, defense: 9, damageMin: 4, damageMax: 7, health: 28, speed: 7,
    cost: { gold: 250 }, upgraded: true, baseId: 'water_elemental',
  },
  fire_elemental: {
    id: 'fire_elemental', name: 'Fire Elemental', faction: 'conflux', tier: 4,
    attack: 10, defense: 8, damageMin: 5, damageMax: 9, health: 30, speed: 6,
    cost: { gold: 300 }, upgraded: false, baseId: 'fire_elemental',
  },
  energy_elemental: {
    id: 'energy_elemental', name: 'Energy Elemental', faction: 'conflux', tier: 4,
    attack: 11, defense: 10, damageMin: 5, damageMax: 10, health: 30, speed: 7,
    cost: { gold: 375 }, upgraded: true, baseId: 'fire_elemental',
  },
  earth_elemental: {
    id: 'earth_elemental', name: 'Earth Elemental', faction: 'conflux', tier: 5,
    attack: 11, defense: 11, damageMin: 8, damageMax: 14, health: 60, speed: 4,
    cost: { gold: 400 }, upgraded: false, baseId: 'earth_elemental',
  },
  magma_elemental: {
    id: 'magma_elemental', name: 'Magma Elemental', faction: 'conflux', tier: 5,
    attack: 13, defense: 13, damageMin: 8, damageMax: 14, health: 70, speed: 5,
    cost: { gold: 500 }, upgraded: true, baseId: 'earth_elemental',
  },
  psychic_elemental: {
    id: 'psychic_elemental', name: 'Psychic Elemental', faction: 'conflux', tier: 6,
    attack: 14, defense: 14, damageMin: 20, damageMax: 30, health: 130, speed: 7,
    flying: true,
    cost: { gold: 1000, resource: { type: 'gem', amount: 1 } },
    upgraded: false, baseId: 'psychic_elemental',
  },
  magic_elemental: {
    id: 'magic_elemental', name: 'Magic Elemental', faction: 'conflux', tier: 6,
    attack: 16, defense: 16, damageMin: 20, damageMax: 30, health: 130, speed: 8,
    flying: true,
    cost: { gold: 1200, resource: { type: 'gem', amount: 1 } },
    upgraded: true, baseId: 'psychic_elemental',
  },
  firebird: {
    id: 'firebird', name: 'Firebird', faction: 'conflux', tier: 7,
    attack: 20, defense: 20, damageMin: 25, damageMax: 50, health: 200, speed: 13,
    flying: true,
    cost: { gold: 4500, resource: { type: 'mercury', amount: 1 } },
    upgraded: false, baseId: 'firebird',
  },
  phoenix: {
    id: 'phoenix', name: 'Phoenix', faction: 'conflux', tier: 7,
    attack: 24, defense: 24, damageMin: 25, damageMax: 60, health: 250, speed: 16,
    flying: true,
    spells: ['rebirth'],
    cost: { gold: 6000, resource: { type: 'mercury', amount: 1 } },
    upgraded: true, baseId: 'firebird',
  },
};
