import { Injectable } from '@angular/core';
import { Container, Graphics, Ticker } from 'pixi.js';
import { BoardManagerService } from './board-manager.service';
import { GameStateService } from '../core/game-state.service';
import { PieceManagerService } from '../pieces/piece-manager.service';
import { gridToPixel } from '../utils/math-utils';
import { TILE_SIZE, BOARD_WIDTH, BOARD_HEIGHT, BOARD_OFFSET_X, BOARD_OFFSET_Y } from '../utils/constants';

@Injectable({
  providedIn: 'root'
})
export class BoardRendererService {
  private container: Container | null = null;
  private boardGraphics: Graphics | null = null;
  private highlightGraphics: Graphics | null = null;
  private isInitialized = false;

  constructor(
    private boardManager: BoardManagerService,
    private gameState: GameStateService,
    private pieceManager: PieceManagerService
  ) {}

  initialize(parentContainer: Container): void {
    if (this.isInitialized) return;

    console.log('Initializing board renderer...');
    
    this.container = new Container();
    
    // Apply offset to center the board on canvas
    this.container.x = BOARD_OFFSET_X;
    this.container.y = BOARD_OFFSET_Y;
    
    parentContainer.addChild(this.container);

    // Create board graphics
    this.boardGraphics = new Graphics();
    this.container.addChild(this.boardGraphics);

    // Create highlight graphics (for valid moves/attacks)
    this.highlightGraphics = new Graphics();
    this.container.addChild(this.highlightGraphics);

    this.renderBoard();
    console.log('Board rendered');
    
    this.setupStateSubscription();

    this.isInitialized = true;
  }

  private setupStateSubscription(): void {
    this.gameState.state$.subscribe(() => {
      this.updateHighlights();
    });
  }

  private renderBoard(): void {
    if (!this.boardGraphics) return;

    this.boardGraphics.clear();

    // Draw tiles
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const isEven = (x + y) % 2 === 0;
        const color = isEven ? 0x34495e : 0x2c3e50;
        
        // Draw filled rectangle with border
        this.boardGraphics
          .rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE)
          .fill(color)
          .stroke({ width: 1, color: 0x1a252f });
      }
    }
  }

  private updateHighlights(): void {
    if (!this.highlightGraphics) return;

    this.highlightGraphics.clear();

    const state = this.gameState.getState();
    const selectedPiece = state.selectedPiece;

    if (!selectedPiece || state.currentTurn !== 'player') {
      return;
    }

    const allPieces = [...state.playerPieces, ...state.cpuPieces];

    // Show highlights based on selection mode
    if (state.selectionMode === 'move' && !selectedPiece.hasMoved) {
      // Show blue highlights for valid move tiles (full tile highlight)
      const validMoves = this.boardManager.getValidMoveTiles(selectedPiece, allPieces);
      validMoves.forEach(tile => {
        const x = tile.x * TILE_SIZE;
        const y = tile.y * TILE_SIZE;
        this.highlightGraphics!
          .rect(x, y, TILE_SIZE, TILE_SIZE)
          .fill({ color: 0x3498db, alpha: 0.4 }); // Azul para movimento
      });
    } else if (state.selectionMode === 'attack' && !selectedPiece.hasAttacked) {
      // Show orange highlights for all attack range tiles (full tile highlight)
      const attackRangeTiles = this.boardManager.getAttackRangeTiles(selectedPiece);
      attackRangeTiles.forEach(tile => {
        const x = tile.x * TILE_SIZE;
        const y = tile.y * TILE_SIZE;
        this.highlightGraphics!
          .rect(x, y, TILE_SIZE, TILE_SIZE)
          .fill({ color: 0xff8800, alpha: 0.4 }); // Laranja para ataque
      });
    }
  }

  update(): void {
    // Called every frame, can be used for animations
  }
}
