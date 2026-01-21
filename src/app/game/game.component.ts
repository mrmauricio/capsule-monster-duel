import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngineService } from '../core/game-engine.service';
import { GameStateService } from '../core/game-state.service';
import { PieceManagerService } from '../pieces/piece-manager.service';
import { GameHudComponent } from '../ui/game-hud.component';
import { GameOverComponent } from '../ui/game-over.component';
import { PieceType } from '../pieces/piece.model';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule, GameHudComponent, GameOverComponent],
  template: `
    <div class="game-container">
      <div #gameCanvas class="game-canvas"></div>
      <app-game-hud></app-game-hud>
      <app-game-over></app-game-over>
    </div>
  `,
  styles: [`
    .game-container {
      width: 100%;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      background: #1a252f;
      position: relative;
      padding: 20px;
      box-sizing: border-box;
    }

    .game-canvas {
      border: 2px solid #34495e;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      width: 800px;
      height: 800px;
      display: block;
      flex-shrink: 0;
    }
  `]
})
export class GameComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas', { static: false }) canvasRef!: ElementRef<HTMLDivElement>;
  @Input() selectedPieces: PieceType[] = [];

  constructor(
    private gameEngine: GameEngineService,
    private gameState: GameStateService,
    private pieceManager: PieceManagerService
  ) {}

  ngOnInit(): void {
    // Initialize game state with selected pieces
    if (this.selectedPieces.length === 5) {
      this.pieceManager.initializePieces(this.selectedPieces);
    } else {
      // Fallback to default if no pieces selected
      this.pieceManager.initializePieces();
    }
  }

  async ngAfterViewInit(): Promise<void> {
    // Wait for next tick to ensure ViewChild is initialized
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    
    if (this.canvasRef?.nativeElement) {
      await this.gameEngine.initialize(this.canvasRef.nativeElement);
    } else {
      console.error('Canvas element not found!');
    }
  }

  ngOnDestroy(): void {
    // Cleanup is handled by GameEngineService
  }
}
