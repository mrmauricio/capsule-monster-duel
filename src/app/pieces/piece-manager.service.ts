import { Injectable } from '@angular/core';
import { Piece, PieceType, PieceOwner } from './piece.model';
import { GameStateService } from '../core/game-state.service';
import { BoardManagerService } from '../board/board-manager.service';
import { EventBusService, GameEventType } from '../core/event-bus.service';
import { PieceConfigService } from './piece-config.service';

@Injectable({
  providedIn: 'root'
})
export class PieceManagerService {
  private pieceCounter = 0;

  constructor(
    private gameState: GameStateService,
    private boardManager: BoardManagerService,
    private eventBus: EventBusService,
    private pieceConfig: PieceConfigService
  ) {}

  createPiece(type: PieceType, owner: PieceOwner, x: number, y: number): Piece {
    const config = this.pieceConfig.getPieceConfig(type);
    const id = `piece-${++this.pieceCounter}`;

    return {
      id,
      type,
      owner,
      position: { x, y },
      stats: {
        hp: config.hp,
        maxHp: config.hp,
        attack: config.attack,
        defense: config.defense,
        moveRange: config.moveRange,
        attackRange: config.attackRange
      },
      hasMoved: false,
      hasAttacked: false
    };
  }

  initializePieces(selectedPlayerPieces?: PieceType[]): void {
    const playerPieces: Piece[] = [];
    const cpuPieces: Piece[] = [];

    // Use selected pieces if provided, otherwise use default
    const playerTypes: PieceType[] = selectedPlayerPieces || ['warrior', 'archer', 'mage', 'tank'];
    
    // Create player pieces on the bottom rows
    playerTypes.forEach((type, index) => {
      const x = index * 2;
      const y = 6;
      const piece = this.createPiece(type, 'player', x, y);
      playerPieces.push(piece);
    });

    // Create CPU pieces on the top rows (use same types as player for balance)
    // Or randomly select from available types
    const cpuTypes: PieceType[] = this.selectCpuPieces(playerTypes);
    cpuTypes.forEach((type, index) => {
      const x = index * 2;
      const y = 1;
      const piece = this.createPiece(type, 'cpu', x, y);
      cpuPieces.push(piece);
    });

    this.gameState.setPieces(playerPieces, cpuPieces);
  }

  private selectCpuPieces(playerPieces: PieceType[]): PieceType[] {
    // Select 5 random pieces from all available types for CPU
    const allTypes: PieceType[] = [
      'warrior', 'archer', 'mage', 'tank', 'assassin',
      'paladin', 'ranger', 'berserker', 'guardian', 'sorcerer'
    ];
    
    // Shuffle and pick 5
    const shuffled = [...allTypes].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5);
  }

  getPieceAt(x: number, y: number): Piece | null {
    const state = this.gameState.getState();
    const allPieces = [...state.playerPieces, ...state.cpuPieces];
    return allPieces.find(p => p.position.x === x && p.position.y === y) || null;
  }

  getPieceById(id: string): Piece | null {
    const state = this.gameState.getState();
    const allPieces = [...state.playerPieces, ...state.cpuPieces];
    return allPieces.find(p => p.id === id) || null;
  }

  movePiece(pieceId: string, newX: number, newY: number): boolean {
    const piece = this.getPieceById(pieceId);
    if (!piece) return false;

    if (piece.hasMoved) return false;

    const updatedPiece: Piece = {
      ...piece,
      position: { x: newX, y: newY },
      hasMoved: true
    };

    this.gameState.updatePiece(updatedPiece);
    return true;
  }

  getAllPieces(): Piece[] {
    const state = this.gameState.getState();
    return [...state.playerPieces, ...state.cpuPieces];
  }

  getPlayerPieces(): Piece[] {
    return this.gameState.getState().playerPieces;
  }

  getCpuPieces(): Piece[] {
    return this.gameState.getState().cpuPieces;
  }
}
