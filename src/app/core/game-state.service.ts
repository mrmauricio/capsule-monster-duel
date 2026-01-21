import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { GameState, GamePhase, Player } from './game-state.model';
import { Piece } from '../pieces/piece.model';

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  private initialState: GameState = {
    currentTurn: 'player',
    phase: 'select',
    selectedPiece: null,
    viewedPiece: null,
    selectionMode: 'move',
    playerPieces: [],
    cpuPieces: [],
    gameOver: false,
    winner: null
  };

  private stateSubject = new BehaviorSubject<GameState>(this.initialState);
  public state$: Observable<GameState> = this.stateSubject.asObservable();

  getState(): GameState {
    return this.stateSubject.value;
  }

  updateState(updates: Partial<GameState>): void {
    const currentState = this.stateSubject.value;
    this.stateSubject.next({ ...currentState, ...updates });
  }

  setSelectedPiece(piece: Piece | null): void {
    this.updateState({ selectedPiece: piece });
  }

  setViewedPiece(piece: Piece | null): void {
    this.updateState({ viewedPiece: piece });
  }

  setSelectionMode(mode: 'move' | 'attack'): void {
    this.updateState({ selectionMode: mode });
  }

  setPhase(phase: GamePhase): void {
    this.updateState({ phase });
  }

  setCurrentTurn(turn: Player): void {
    this.updateState({ currentTurn: turn });
  }

  setPieces(playerPieces: Piece[], cpuPieces: Piece[]): void {
    this.updateState({ playerPieces, cpuPieces });
  }

  updatePiece(piece: Piece): void {
    const state = this.getState();
    const allPieces = [...state.playerPieces, ...state.cpuPieces];
    const index = allPieces.findIndex(p => p.id === piece.id);
    
    if (index === -1) return;

    const isPlayerPiece = state.playerPieces.some(p => p.id === piece.id);
    
    const updates: Partial<GameState> = {};
    if (isPlayerPiece) {
      const playerPieces = state.playerPieces.map(p => p.id === piece.id ? piece : p);
      updates.playerPieces = playerPieces;
    } else {
      const cpuPieces = state.cpuPieces.map(p => p.id === piece.id ? piece : p);
      updates.cpuPieces = cpuPieces;
    }
    
    // Se a peça visualizada foi atualizada, atualiza também a visualização
    if (state.viewedPiece?.id === piece.id) {
      updates.viewedPiece = piece;
    }
    // Se a peça selecionada foi atualizada, atualiza também a seleção
    if (state.selectedPiece?.id === piece.id) {
      updates.selectedPiece = piece;
    }
    
    this.updateState(updates);
  }

  removePiece(pieceId: string): void {
    const state = this.getState();
    const playerPieces = state.playerPieces.filter(p => p.id !== pieceId);
    const cpuPieces = state.cpuPieces.filter(p => p.id !== pieceId);
    
    // Se a peça visualizada foi removida, limpa a visualização
    const updates: Partial<GameState> = { playerPieces, cpuPieces };
    if (state.viewedPiece?.id === pieceId) {
      updates.viewedPiece = null;
    }
    if (state.selectedPiece?.id === pieceId) {
      updates.selectedPiece = null;
    }
    
    this.updateState(updates);
    
    // Check for game over
    if (playerPieces.length === 0) {
      this.updateState({ gameOver: true, winner: 'cpu' });
    } else if (cpuPieces.length === 0) {
      this.updateState({ gameOver: true, winner: 'player' });
    }
  }

  resetTurnFlags(): void {
    const state = this.getState();
    const pieces = state.currentTurn === 'player' ? state.playerPieces : state.cpuPieces;
    const updatedPieces = pieces.map(p => ({ ...p, hasMoved: false, hasAttacked: false }));
    
    if (state.currentTurn === 'player') {
      this.updateState({ playerPieces: updatedPieces });
    } else {
      this.updateState({ cpuPieces: updatedPieces });
    }
  }

  reset(): void {
    this.stateSubject.next({ ...this.initialState });
  }
}
