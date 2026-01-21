import { Injectable } from '@angular/core';
import { Piece } from '../pieces/piece.model';
import { GameStateService } from '../core/game-state.service';
import { EventBusService, GameEventType } from '../core/event-bus.service';

@Injectable({
  providedIn: 'root'
})
export class BattleSystemService {
  constructor(
    private gameState: GameStateService,
    private eventBus: EventBusService
  ) {}

  attack(attacker: Piece, defender: Piece): void {
    // Calculate damage
    const damage = Math.max(1, attacker.stats.attack - defender.stats.defense);
    
    // Apply damage
    const newHp = Math.max(0, defender.stats.hp - damage);
    const updatedDefender: Piece = {
      ...defender,
      stats: {
        ...defender.stats,
        hp: newHp
      },
      hasAttacked: false // Defender doesn't attack back automatically
    };

    // Mark attacker as having attacked
    const updatedAttacker: Piece = {
      ...attacker,
      hasAttacked: true
    };

    this.gameState.updatePiece(updatedAttacker);
    this.gameState.updatePiece(updatedDefender);

    // Emit attack event
    this.eventBus.emit({
      type: GameEventType.PIECE_ATTACKED,
      data: { attacker, defender, damage }
    });

    // Check if defender is destroyed
    if (newHp <= 0) {
      this.destroyPiece(defender);
    }
  }

  destroyPiece(piece: Piece): void {
    this.gameState.removePiece(piece.id);
    this.eventBus.emit({
      type: GameEventType.PIECE_DESTROYED,
      data: { piece }
    });
  }

  calculateDamage(attacker: Piece, defender: Piece): number {
    return Math.max(1, attacker.stats.attack - defender.stats.defense);
  }
}
