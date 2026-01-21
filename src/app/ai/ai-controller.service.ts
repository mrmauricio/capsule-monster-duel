import { Injectable } from '@angular/core';
import { GameStateService } from '../core/game-state.service';
import { PieceManagerService } from '../pieces/piece-manager.service';
import { ActionValidatorService } from '../battle/action-validator.service';
import { BattleSystemService } from '../battle/battle-system.service';
import { TurnManagerService } from '../battle/turn-manager.service';
import { EventBusService, GameEventType } from '../core/event-bus.service';
import { AIStrategies, AIDecision } from './ai-strategies';

@Injectable({
  providedIn: 'root'
})
export class AIControllerService {
  private isExecuting = false;

  constructor(
    private gameState: GameStateService,
    private pieceManager: PieceManagerService,
    private actionValidator: ActionValidatorService,
    private battleSystem: BattleSystemService,
    private turnManager: TurnManagerService,
    private eventBus: EventBusService
  ) {}

  async executeTurn(): Promise<void> {
    const state = this.gameState.getState();
    
    if (state.currentTurn !== 'cpu' || state.gameOver || this.isExecuting) {
      return;
    }

    this.isExecuting = true;

    try {
      // Execute AI actions until all pieces have acted or no more actions available
      let actionsExecuted = 0;
      const maxActions = 10; // Safety limit

      while (actionsExecuted < maxActions) {
        // Get fresh state on each iteration to ensure we have updated piece states
        const currentState = this.gameState.getState();
        const cpuPieces = currentState.cpuPieces;
        const playerPieces = currentState.playerPieces;

        // Check if all pieces have completed both actions (moved AND attacked) or have no more actions available
        const allPiecesDone = cpuPieces.every(p => {
          // A piece is done if it has both moved and attacked, or has no valid actions available
          const hasMovedOrCantMove = p.hasMoved || this.actionValidator.getValidMoves(p).length === 0;
          const hasAttackedOrCantAttack = p.hasAttacked || this.actionValidator.getValidAttacks(p).length === 0;
          return hasMovedOrCantMove && hasAttackedOrCantAttack;
        });
        
        if (allPiecesDone) {
          break;
        }

        // Get decision from AI strategy
        const decision = AIStrategies.simpleStrategy(
          cpuPieces,
          playerPieces,
          this.actionValidator
        );

        if (!decision) {
          break; // No more valid actions
        }

        // Execute decision
        await this.executeDecision(decision);
        actionsExecuted++;

        // Small delay between actions for visual feedback
        await this.delay(300);
      }

      // End CPU turn
      await this.delay(500);
      this.turnManager.endTurn();
    } finally {
      this.isExecuting = false;
    }
  }

  private async executeDecision(decision: AIDecision): Promise<void> {
    // Get fresh piece state from game state to ensure we have the latest hasMoved/hasAttacked flags
    const currentPiece = this.pieceManager.getPieceById(decision.piece.id);
    if (!currentPiece) {
      return; // Piece no longer exists
    }

    // Verify the piece can still perform this action
    if (decision.action === 'attack' && decision.targetPiece) {
      if (currentPiece.hasAttacked) {
        return; // Piece already attacked this turn
      }
      // Get fresh target piece state
      const currentTarget = this.pieceManager.getPieceById(decision.targetPiece.id);
      if (!currentTarget) {
        return; // Target no longer exists
      }
      this.battleSystem.attack(currentPiece, currentTarget);
      this.eventBus.emit({
        type: GameEventType.PIECE_ATTACKED,
        data: { attacker: currentPiece, defender: currentTarget }
      });
    } else if (decision.action === 'move' && decision.targetPosition) {
      if (currentPiece.hasMoved) {
        return; // Piece already moved this turn
      }
      this.pieceManager.movePiece(
        currentPiece.id,
        decision.targetPosition.x,
        decision.targetPosition.y
      );
      this.eventBus.emit({
        type: GameEventType.PIECE_MOVED,
        data: { 
          piece: currentPiece, 
          newPosition: decision.targetPosition 
        }
      });
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
