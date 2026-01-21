import { Piece } from '../pieces/piece.model';
import { ActionValidatorService } from '../battle/action-validator.service';

export interface AIDecision {
  piece: Piece;
  action: 'move' | 'attack' | 'skip';
  targetPosition?: { x: number; y: number };
  targetPiece?: Piece;
}

export class AIStrategies {
  static simpleStrategy(
    pieces: Piece[],
    enemyPieces: Piece[],
    validator: ActionValidatorService
  ): AIDecision | null {
    // Find piece that can attack
    for (const piece of pieces) {
      if (piece.hasAttacked) continue;

      const validAttacks = validator.getValidAttacks(piece);
      if (validAttacks.length > 0) {
        // Attack the weakest enemy
        const weakestTarget = validAttacks.reduce((weakest, current) => {
          if (!weakest) return current.target;
          return current.target.stats.hp < weakest.stats.hp ? current.target : weakest;
        }, validAttacks[0].target);

        return {
          piece,
          action: 'attack',
          targetPiece: weakestTarget
        };
      }
    }

    // If no attack available, try to move closer to enemy
    for (const piece of pieces) {
      if (piece.hasMoved) continue;

      const validMoves = validator.getValidMoves(piece);
      if (validMoves.length === 0) continue;

      // Find closest enemy
      let closestEnemy: Piece | null = null;
      let closestDistance = Infinity;

      for (const enemy of enemyPieces) {
        const distance = Math.abs(enemy.position.x - piece.position.x) + 
                        Math.abs(enemy.position.y - piece.position.y);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestEnemy = enemy;
        }
      }

      if (closestEnemy) {
        // Move towards closest enemy
        const bestMove = validMoves.reduce((best, current) => {
          if (!best) return current;
          
          const bestDist = Math.abs(closestEnemy.position.x - best.x) + 
                          Math.abs(closestEnemy.position.y - best.y);
          const currentDist = Math.abs(closestEnemy.position.x - current.x) + 
                             Math.abs(closestEnemy.position.y - current.y);
          
          return currentDist < bestDist ? current : best;
        }, null as { x: number; y: number } | null);

        if (bestMove) {
          return {
            piece,
            action: 'move',
            targetPosition: bestMove
          };
        }
      }
    }

    return null;
  }
}
