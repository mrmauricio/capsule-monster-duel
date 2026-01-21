import { Injectable } from '@angular/core';
import { Application, FederatedPointerEvent } from 'pixi.js';
import { GameStateService } from './game-state.service';
import { BoardManagerService } from '../board/board-manager.service';
import { PieceManagerService } from '../pieces/piece-manager.service';
import { ActionValidatorService } from '../battle/action-validator.service';
import { BattleSystemService } from '../battle/battle-system.service';
import { EventBusService, GameEventType } from './event-bus.service';
import { pixelToGrid } from '../utils/math-utils';
import { TILE_SIZE, BOARD_OFFSET_X, BOARD_OFFSET_Y } from '../utils/constants';
import { Piece } from '../pieces/piece.model';

@Injectable({
  providedIn: 'root'
})
export class InputHandlerService {
  private app: Application | null = null;
  private isInitialized = false;

  constructor(
    private gameState: GameStateService,
    private boardManager: BoardManagerService,
    private pieceManager: PieceManagerService,
    private actionValidator: ActionValidatorService,
    private battleSystem: BattleSystemService,
    private eventBus: EventBusService
  ) {}

  initialize(app: Application): void {
    if (this.isInitialized) return;
    
    this.app = app;
    this.app.stage.eventMode = 'static';
    if (this.app.screen) {
      this.app.stage.hitArea = this.app.screen;
    }
    
    // Handle pointerdown events (both left and right click)
    this.app.stage.addEventListener('pointerdown', (e: FederatedPointerEvent) => {
      // Check button property from native event (0 = left, 2 = right)
      const nativeEvent = e.nativeEvent as MouseEvent;
      const button = nativeEvent?.button ?? (e as any).button ?? 0;
      
      if (button === 0) {
        // Left click
        this.handleLeftClick(e);
      } else if (button === 2) {
        // Right click
        if (nativeEvent) {
          nativeEvent.preventDefault();
        }
        this.handleRightClick(e);
      }
    });

    // Prevent context menu on right click
    if (this.app.canvas) {
      this.app.canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });
    }

    this.isInitialized = true;
  }

  private handleLeftClick(event: FederatedPointerEvent): void {
    const state = this.gameState.getState();
    
    // Ignore input if it's CPU's turn or game is over
    if (state.currentTurn !== 'player' || state.gameOver) {
      return;
    }

    // Adjust for board offset
    const adjustedX = event.globalX - BOARD_OFFSET_X;
    const adjustedY = event.globalY - BOARD_OFFSET_Y;
    
    const gridPos = pixelToGrid(adjustedX, adjustedY, TILE_SIZE);
    
    // Check bounds
    if (gridPos.x < 0 || gridPos.x >= 8 || gridPos.y < 0 || gridPos.y >= 8) {
      return;
    }

    // Find piece at clicked position
    const clickedPiece = this.pieceManager.getPieceAt(gridPos.x, gridPos.y);
    const selectedPiece = state.selectedPiece;

    // If clicking on own piece, select it in move mode (if it can still move)
    if (clickedPiece && clickedPiece.owner === 'player' && !clickedPiece.hasMoved) {
      this.gameState.setSelectedPiece(clickedPiece);
      this.gameState.setSelectionMode('move');
      this.gameState.setPhase('select');
      this.gameState.setViewedPiece(clickedPiece); // Também visualiza a peça selecionada
      this.eventBus.emit({ type: GameEventType.PIECE_SELECTED, data: clickedPiece });
      return;
    }

    // If no piece selected, allow clicking on any piece to view it
    if (!selectedPiece) {
      if (clickedPiece) {
        // Visualiza a peça clicada (própria ou inimiga)
        this.gameState.setViewedPiece(clickedPiece);
        return;
      } else {
        // Clicou em espaço vazio, limpa a visualização
        this.gameState.setViewedPiece(null);
        return;
      }
    }

    // If in move mode, try to move
    if (state.selectionMode === 'move') {
      // If clicking on empty tile, try to move
      if (!clickedPiece) {
        if (this.actionValidator.canMove(selectedPiece, gridPos.x, gridPos.y)) {
          this.pieceManager.movePiece(selectedPiece.id, gridPos.x, gridPos.y);
          this.eventBus.emit({ 
            type: GameEventType.PIECE_MOVED, 
            data: { piece: selectedPiece, newPosition: gridPos } 
          });
          this.gameState.setSelectedPiece(null);
          this.gameState.setPhase('select');
          return;
        }
      }
    }

    // If in attack mode, allow left click to attack enemy pieces
    if (state.selectionMode === 'attack') {
      if (clickedPiece && clickedPiece.owner === 'cpu') {
        if (this.actionValidator.canAttack(selectedPiece, clickedPiece)) {
          this.battleSystem.attack(selectedPiece, clickedPiece);
          this.gameState.setSelectedPiece(null);
          this.gameState.setPhase('select');
          return;
        }
      }
    }

    // If clicking elsewhere, deselect but keep viewing if clicking on a piece
    if (clickedPiece) {
      this.gameState.setViewedPiece(clickedPiece);
    } else {
      this.gameState.setViewedPiece(null);
    }
    this.gameState.setSelectedPiece(null);
    this.gameState.setPhase('select');
  }

  private handleRightClick(event: FederatedPointerEvent): void {
    const state = this.gameState.getState();
    
    // Ignore input if it's CPU's turn or game is over
    if (state.currentTurn !== 'player' || state.gameOver) {
      return;
    }

    // Adjust for board offset
    const adjustedX = event.globalX - BOARD_OFFSET_X;
    const adjustedY = event.globalY - BOARD_OFFSET_Y;
    
    const gridPos = pixelToGrid(adjustedX, adjustedY, TILE_SIZE);
    
    // Check bounds
    if (gridPos.x < 0 || gridPos.x >= 8 || gridPos.y < 0 || gridPos.y >= 8) {
      return;
    }

    // Find piece at clicked position
    const clickedPiece = this.pieceManager.getPieceAt(gridPos.x, gridPos.y);
    const selectedPiece = state.selectedPiece;

    // If right-clicking on own piece, select it in attack mode (if it can still attack)
    if (clickedPiece && clickedPiece.owner === 'player' && !clickedPiece.hasAttacked) {
      this.gameState.setSelectedPiece(clickedPiece);
      this.gameState.setSelectionMode('attack');
      this.gameState.setPhase('select');
      this.gameState.setViewedPiece(clickedPiece); // Também visualiza a peça selecionada
      this.eventBus.emit({ type: GameEventType.PIECE_SELECTED, data: clickedPiece });
      return;
    }

    // If no piece selected, allow clicking on any piece to view it
    if (!selectedPiece) {
      if (clickedPiece) {
        // Visualiza a peça clicada (própria ou inimiga)
        this.gameState.setViewedPiece(clickedPiece);
        return;
      } else {
        // Clicou em espaço vazio, limpa a visualização
        this.gameState.setViewedPiece(null);
        return;
      }
    }

    // If in attack mode, try to attack
    if (state.selectionMode === 'attack') {
      // Check if clicking on a valid attack tile (where there's an enemy piece)
      if (clickedPiece && clickedPiece.owner === 'cpu') {
        if (this.actionValidator.canAttack(selectedPiece, clickedPiece)) {
          this.battleSystem.attack(selectedPiece, clickedPiece);
          this.gameState.setSelectedPiece(null);
          this.gameState.setPhase('select');
          return;
        }
      }
    }

    // If clicking elsewhere, deselect but keep viewing if clicking on a piece
    if (clickedPiece) {
      this.gameState.setViewedPiece(clickedPiece);
    } else {
      this.gameState.setViewedPiece(null);
    }
    this.gameState.setSelectedPiece(null);
    this.gameState.setPhase('select');
  }
}
