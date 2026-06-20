import { TerrainType } from '../types';

export interface TerrainDef {
  id: TerrainType;
  name: string;
  color: string;     // hex color for canvas rendering
  moveCost: number;  // movement points to enter (1.0 = normal)
  passable: boolean;
}

export const TERRAIN: Record<TerrainType, TerrainDef> = {
  grass: {
    id: 'grass',
    name: 'Grass',
    color: '#4a7c4e',
    moveCost: 1.0,
    passable: true,
  },
  dirt: {
    id: 'dirt',
    name: 'Dirt',
    color: '#8b6914',
    moveCost: 1.0,
    passable: true,
  },
  sand: {
    id: 'sand',
    name: 'Sand',
    color: '#c8a84b',
    moveCost: 1.5,
    passable: true,
  },
  snow: {
    id: 'snow',
    name: 'Snow',
    color: '#d8e8f0',
    moveCost: 1.5,
    passable: true,
  },
  swamp: {
    id: 'swamp',
    name: 'Swamp',
    color: '#3d5c3a',
    moveCost: 2.0,
    passable: true,
  },
  lava: {
    id: 'lava',
    name: 'Lava',
    color: '#8b1a00',
    moveCost: 1.75,
    passable: true,
  },
  wasteland: {
    id: 'wasteland',
    name: 'Wasteland',
    color: '#7a5c3a',
    moveCost: 1.5,
    passable: true,
  },
  highlands: {
    id: 'highlands',
    name: 'Highlands',
    color: '#6b8c52',
    moveCost: 1.25,
    passable: true,
  },
  underground: {
    id: 'underground',
    name: 'Underground',
    color: '#2a1a2a',
    moveCost: 1.0,
    passable: true,
  },
  water: {
    id: 'water',
    name: 'Water',
    color: '#1a5276',
    moveCost: 0.0,   // impassable on foot, requires ship
    passable: false,
  },
  rock: {
    id: 'rock',
    name: 'Rock',
    color: '#4a4a4a',
    moveCost: 0.0,   // impassable
    passable: false,
  },
};
