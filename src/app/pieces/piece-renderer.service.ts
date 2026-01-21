import { Injectable } from '@angular/core';
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { GameStateService } from '../core/game-state.service';
import { gridToPixel } from '../utils/math-utils';
import { TILE_SIZE, BOARD_OFFSET_X, BOARD_OFFSET_Y } from '../utils/constants';
import { Piece, PieceType } from './piece.model';

@Injectable({
  providedIn: 'root'
})
export class PieceRendererService {
  private container: Container | null = null;
  private pieceSprites: Map<string, Graphics> = new Map();
  private pieceLabels: Map<string, Text> = new Map();
  private isInitialized = false;

  private readonly pieceColors: Record<PieceType, number> = {
    warrior: 0xe74c3c,      // Red
    archer: 0x3498db,        // Blue
    mage: 0x9b59b6,          // Purple
    tank: 0x95a5a6,          // Gray
    assassin: 0x2c3e50,       // Dark blue-gray
    paladin: 0xf39c12,       // Orange
    ranger: 0x1abc9c,        // Turquoise
    berserker: 0xc0392b,     // Dark red
    guardian: 0x34495e,      // Dark gray-blue
    sorcerer: 0xe91e63       // Pink
  };

  constructor(private gameState: GameStateService) {}

  initialize(parentContainer: Container): void {
    if (this.isInitialized) return;

    console.log('Initializing piece renderer...');
    
    this.container = new Container();
    
    // Apply offset to center the pieces (same as board)
    this.container.x = BOARD_OFFSET_X;
    this.container.y = BOARD_OFFSET_Y;
    
    parentContainer.addChild(this.container);

    this.setupStateSubscription();
    console.log('Piece renderer initialized, pieces:', this.gameState.getState().playerPieces.length, 'player,', this.gameState.getState().cpuPieces.length, 'cpu');

    this.isInitialized = true;
  }

  private setupStateSubscription(): void {
    // Render immediately with current state
    const initialState = this.gameState.getState();
    this.renderPieces(initialState.playerPieces, initialState.cpuPieces, initialState.selectedPiece);
    
    // Subscribe to state changes
    this.gameState.state$.subscribe(state => {
      this.renderPieces(state.playerPieces, state.cpuPieces, state.selectedPiece);
    });
  }

  private renderPieces(playerPieces: Piece[], cpuPieces: Piece[], selectedPiece: Piece | null): void {
    if (!this.container) return;

    // Remove old sprites
    this.pieceSprites.forEach(sprite => sprite.destroy());
    this.pieceLabels.forEach(label => label.destroy());
    this.pieceSprites.clear();
    this.pieceLabels.clear();

    // Render player pieces
    playerPieces.forEach(piece => {
      this.createPieceSprite(piece, selectedPiece?.id === piece.id);
    });

    // Render CPU pieces
    cpuPieces.forEach(piece => {
      this.createPieceSprite(piece, false);
    });
  }

  private createPieceSprite(piece: Piece, isSelected: boolean): void {
    if (!this.container) return;

    const pixelPos = gridToPixel(piece.position.x, piece.position.y, TILE_SIZE);
    const color = piece.owner === 'player' 
      ? this.pieceColors[piece.type] 
      : 0x7f8c8d; // Gray for CPU

    // Create piece circle
    const sprite = new Graphics();
    sprite
      .circle(0, 0, TILE_SIZE / 3)
      .fill({ color, alpha: 0.9 })
      .stroke({ width: isSelected ? 4 : 2, color: isSelected ? 0xf39c12 : 0xffffff });
    
    sprite.x = pixelPos.x;
    sprite.y = pixelPos.y;
    
    this.container.addChild(sprite);
    this.pieceSprites.set(piece.id, sprite);

    // Create HP label
    const hpText = `${piece.stats.hp}/${piece.stats.maxHp}`;
    const labelStyle = new TextStyle({
      fontSize: 12,
      fill: 0xffffff,
      stroke: { color: 0x000000, width: 2 },
      align: 'center'
    });
    
    const label = new Text({ text: hpText, style: labelStyle });
    label.x = pixelPos.x;
    label.y = pixelPos.y - TILE_SIZE / 4;
    label.anchor.set(0.5);
    
    this.container.addChild(label);
    this.pieceLabels.set(piece.id, label);
  }

  update(): void {
    // Called every frame, can be used for animations
  }
}
