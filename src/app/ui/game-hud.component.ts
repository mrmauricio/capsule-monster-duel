import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService } from '../core/game-state.service';
import { TurnManagerService } from '../battle/turn-manager.service';
import { PieceInfoComponent } from './piece-info.component';
import { Subscription } from 'rxjs';
import { GameState } from '../core/game-state.model';

@Component({
  selector: 'app-game-hud',
  standalone: true,
  imports: [CommonModule, PieceInfoComponent],
  template: `
    <div class="hud-container">
      <div class="hud-section">
        <h3>Turn: {{ currentTurn | titlecase }}</h3>
        <p>Phase: {{ phase | titlecase }}</p>
      </div>
      
      <div class="hud-section">
        <h4>Player Pieces: {{ playerPiecesCount }}</h4>
        <h4>CPU Pieces: {{ cpuPiecesCount }}</h4>
      </div>

      <div class="hud-section">
        <button 
          *ngIf="canEndTurn" 
          (click)="endTurn()"
          class="end-turn-btn">
          End Turn
        </button>
      </div>
    </div>

    <div class="piece-info-container" *ngIf="viewedPiece">
      <app-piece-info [piece]="viewedPiece"></app-piece-info>
    </div>
  `,
  styles: [`
    .hud-container {
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 15px;
      border-radius: 8px;
      min-width: 200px;
      font-family: Arial, sans-serif;
    }

    .hud-section {
      margin-bottom: 15px;
      padding-bottom: 15px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }

    .hud-section:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    h3, h4 {
      margin: 0 0 5px 0;
      font-size: 14px;
    }

    p {
      margin: 3px 0;
      font-size: 12px;
    }

    .end-turn-btn {
      background: #3498db;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      font-weight: bold;
      width: 100%;
    }

    .end-turn-btn:hover {
      background: #2980b9;
    }

    .end-turn-btn:active {
      background: #21618c;
    }

    .piece-info-container {
      position: absolute;
      top: 235px;
      right: 10px;
      z-index: 10;
    }
  `]
})
export class GameHudComponent implements OnInit, OnDestroy {
  currentTurn = 'player';
  phase = 'select';
  playerPiecesCount = 0;
  cpuPiecesCount = 0;
  viewedPiece: any = null;
  canEndTurn = false;

  private subscription?: Subscription;

  constructor(
    private gameState: GameStateService,
    private turnManager: TurnManagerService
  ) {}

  ngOnInit(): void {
    this.subscription = this.gameState.state$.subscribe(state => {
      this.updateFromState(state);
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private updateFromState(state: GameState): void {
    this.currentTurn = state.currentTurn;
    this.phase = state.phase;
    this.playerPiecesCount = state.playerPieces.length;
    this.cpuPiecesCount = state.cpuPieces.length;
    this.viewedPiece = state.viewedPiece;
    this.canEndTurn = this.turnManager.canEndTurn();
  }

  endTurn(): void {
    this.turnManager.endTurn();
  }
}
