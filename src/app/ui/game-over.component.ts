import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService } from '../core/game-state.service';
import { Subscription } from 'rxjs';
import { GameState } from '../core/game-state.model';

@Component({
  selector: 'app-game-over',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-over-overlay" *ngIf="gameOver">
      <div class="game-over-content">
        <h1>{{ winnerText }}</h1>
        <p>{{ message }}</p>
        <button (click)="restart()" class="restart-btn">Play Again</button>
      </div>
    </div>
  `,
  styles: [`
    .game-over-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .game-over-content {
      background: #2c3e50;
      color: white;
      padding: 40px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    }

    h1 {
      margin: 0 0 20px 0;
      font-size: 48px;
      text-transform: uppercase;
    }

    p {
      margin: 0 0 30px 0;
      font-size: 18px;
    }

    .restart-btn {
      background: #3498db;
      color: white;
      border: none;
      padding: 15px 30px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .restart-btn:hover {
      background: #2980b9;
    }

    .restart-btn:active {
      background: #21618c;
    }
  `]
})
export class GameOverComponent implements OnInit, OnDestroy {
  gameOver = false;
  winner: 'player' | 'cpu' | null = null;

  private subscription?: Subscription;

  constructor(private gameState: GameStateService) {}

  ngOnInit(): void {
    this.subscription = this.gameState.state$.subscribe(state => {
      this.gameOver = state.gameOver;
      this.winner = state.winner;
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  get winnerText(): string {
    if (this.winner === 'player') {
      return 'You Win!';
    } else if (this.winner === 'cpu') {
      return 'You Lose!';
    }
    return 'Game Over';
  }

  get message(): string {
    if (this.winner === 'player') {
      return 'Congratulations! You defeated all enemy pieces!';
    } else if (this.winner === 'cpu') {
      return 'All your pieces have been defeated. Better luck next time!';
    }
    return '';
  }

  restart(): void {
    // Reload the page to restart the game
    window.location.reload();
  }
}
