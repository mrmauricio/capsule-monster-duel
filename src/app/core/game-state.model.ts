import { Piece } from '../pieces/piece.model';

export type GamePhase = 'select' | 'move' | 'attack' | 'waiting';
export type Player = 'player' | 'cpu';
export type SelectionMode = 'move' | 'attack';

export interface GameState {
  currentTurn: Player;
  phase: GamePhase;
  selectedPiece: Piece | null;
  viewedPiece: Piece | null; // Peça sendo visualizada (apenas para ver informações)
  selectionMode: SelectionMode; // 'move' para azul, 'attack' para laranja
  playerPieces: Piece[];
  cpuPieces: Piece[];
  gameOver: boolean;
  winner: Player | null;
}
