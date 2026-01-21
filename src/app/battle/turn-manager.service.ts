import { Injectable, Injector } from '@angular/core';
import { GameStateService } from '../core/game-state.service';
import { EventBusService, GameEventType } from '../core/event-bus.service';
import { AIControllerService } from '../ai/ai-controller.service';
import { Player } from '../core/game-state.model';

@Injectable({
  providedIn: 'root'
})
export class TurnManagerService {
  private aiController: AIControllerService | null = null;

  constructor(
    private gameState: GameStateService,
    private eventBus: EventBusService,
    private injector: Injector
  ) {}

  endTurn(): void {
    const state = this.gameState.getState();
    
    if (state.gameOver) {
      return;
    }

    // Reset flags for current turn's pieces
    this.gameState.resetTurnFlags();

    // Switch turn
    const nextTurn: Player = state.currentTurn === 'player' ? 'cpu' : 'player';
    this.gameState.setCurrentTurn(nextTurn);
    this.gameState.setPhase('select');
    this.gameState.setSelectedPiece(null);

    this.eventBus.emit({
      type: GameEventType.TURN_CHANGED,
      data: { turn: nextTurn }
    });

    // If it's CPU's turn, trigger AI
    if (nextTurn === 'cpu') {
      // Lazy load AI controller to avoid circular dependency
      if (!this.aiController) {
        this.aiController = this.injector.get(AIControllerService);
      }
      setTimeout(() => {
        this.aiController!.executeTurn();
      }, 500); // Small delay for visual feedback
    }
  }

  canEndTurn(): boolean {
    const state = this.gameState.getState();
    
    // Player can end turn at any time during their turn
    return state.currentTurn === 'player' && !state.gameOver;
  }
}
