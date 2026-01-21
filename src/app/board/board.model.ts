import { Piece } from '../pieces/piece.model';

export type TileType = 'normal' | 'obstacle';

export interface Tile {
  x: number;
  y: number;
  type: TileType;
  walkable: boolean;
}

export interface Board {
  width: number;
  height: number;
  tiles: Tile[][];
  pieces: Piece[];
}
