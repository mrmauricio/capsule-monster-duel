import { Injectable } from '@angular/core';
import { Piece } from '../pieces/piece.model';
import { BoardManagerService } from '../board/board-manager.service';
import { PieceManagerService } from '../pieces/piece-manager.service';
import { isWithinRange } from '../utils/math-utils';

@Injectable({
  providedIn: 'root'
})
export class ActionValidatorService {
  constructor(
    private boardManager: BoardManagerService,
    private pieceManager: PieceManagerService
  ) {}

  canMove(piece: Piece, targetX: number, targetY: number): boolean {
    // Check if piece has already moved
    if (piece.hasMoved) {
      return false;
    }

    // Check if target position is valid
    if (!this.boardManager.isPositionValid(targetX, targetY)) {
      return false;
    }

    // Check if tile is walkable
    if (!this.boardManager.isTileWalkable(targetX, targetY)) {
      return false;
    }

    // Check if tile is occupied
    const allPieces = this.pieceManager.getAllPieces();
    if (this.boardManager.isTileOccupied(targetX, targetY, allPieces)) {
      return false;
    }

    // Check if target is within move range
    const distance = Math.abs(targetX - piece.position.x) + Math.abs(targetY - piece.position.y);
    if (distance > piece.stats.moveRange) {
      return false;
    }

    return true;
  }

  canAttack(attacker: Piece, target: Piece): boolean {
    // Check if attacker has already attacked
    if (attacker.hasAttacked) {
      return false;
    }

    // Check if target is enemy
    if (attacker.owner === target.owner) {
      return false;
    }

    // Check if target is within attack range
    const distance = Math.abs(target.position.x - attacker.position.x) + 
                     Math.abs(target.position.y - attacker.position.y);
    
    if (distance > attacker.stats.attackRange) {
      return false;
    }

    return true;
  }

  getValidMoves(piece: Piece): Array<{ x: number; y: number }> {
    const allPieces = this.pieceManager.getAllPieces();
    return this.boardManager.getValidMoveTiles(piece, allPieces);
  }

  getValidAttacks(piece: Piece): Array<{ x: number; y: number; target: Piece }> {
    const allPieces = this.pieceManager.getAllPieces();
    return this.boardManager.getValidAttackTiles(piece, allPieces);
  }
}
