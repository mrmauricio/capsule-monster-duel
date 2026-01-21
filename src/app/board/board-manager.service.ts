import { Injectable } from '@angular/core';
import { Board, Tile, TileType } from './board.model';
import { Piece } from '../pieces/piece.model';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../utils/constants';

@Injectable({
  providedIn: 'root'
})
export class BoardManagerService {
  private board: Board;

  constructor() {
    this.board = this.createBoard();
  }

  private createBoard(): Board {
    const tiles: Tile[][] = [];
    
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      tiles[y] = [];
      for (let x = 0; x < BOARD_WIDTH; x++) {
        tiles[y][x] = {
          x,
          y,
          type: 'normal',
          walkable: true
        };
      }
    }

    return {
      width: BOARD_WIDTH,
      height: BOARD_HEIGHT,
      tiles,
      pieces: []
    };
  }

  getBoard(): Board {
    return this.board;
  }

  isPositionValid(x: number, y: number): boolean {
    return x >= 0 && x < BOARD_WIDTH && y >= 0 && y < BOARD_HEIGHT;
  }

  isTileWalkable(x: number, y: number): boolean {
    if (!this.isPositionValid(x, y)) {
      return false;
    }
    return this.board.tiles[y][x].walkable;
  }

  isTileOccupied(x: number, y: number, pieces: Piece[]): boolean {
    return pieces.some(piece => piece.position.x === x && piece.position.y === y);
  }

  getTile(x: number, y: number): Tile | null {
    if (!this.isPositionValid(x, y)) {
      return null;
    }
    return this.board.tiles[y][x];
  }

  getValidMoveTiles(piece: Piece, allPieces: Piece[]): Array<{ x: number; y: number }> {
    const validTiles: Array<{ x: number; y: number }> = [];
    const { moveRange } = piece.stats;
    const { x, y } = piece.position;

    for (let dy = -moveRange; dy <= moveRange; dy++) {
      for (let dx = -moveRange; dx <= moveRange; dx++) {
        const newX = x + dx;
        const newY = y + dy;
        const distance = Math.abs(dx) + Math.abs(dy);

        if (distance <= moveRange && distance > 0) {
          if (this.isTileWalkable(newX, newY) && 
              !this.isTileOccupied(newX, newY, allPieces)) {
            validTiles.push({ x: newX, y: newY });
          }
        }
      }
    }

    return validTiles;
  }

  getValidAttackTiles(piece: Piece, allPieces: Piece[]): Array<{ x: number; y: number; target: Piece }> {
    const validTiles: Array<{ x: number; y: number; target: Piece }> = [];
    const { attackRange } = piece.stats;
    const { x, y } = piece.position;

    for (const target of allPieces) {
      if (target.owner === piece.owner) {
        continue; // Skip own pieces
      }

      const distance = Math.abs(target.position.x - x) + Math.abs(target.position.y - y);
      
      if (distance <= attackRange) {
        validTiles.push({
          x: target.position.x,
          y: target.position.y,
          target
        });
      }
    }

    return validTiles;
  }

  getAttackRangeTiles(piece: Piece): Array<{ x: number; y: number }> {
    const validTiles: Array<{ x: number; y: number }> = [];
    const { attackRange } = piece.stats;
    const { x, y } = piece.position;

    // Return all tiles within attack range (similar to move range)
    for (let dy = -attackRange; dy <= attackRange; dy++) {
      for (let dx = -attackRange; dx <= attackRange; dx++) {
        const newX = x + dx;
        const newY = y + dy;
        const distance = Math.abs(dx) + Math.abs(dy);

        if (distance <= attackRange && distance > 0) {
          if (this.isPositionValid(newX, newY)) {
            validTiles.push({ x: newX, y: newY });
          }
        }
      }
    }

    return validTiles;
  }
}
