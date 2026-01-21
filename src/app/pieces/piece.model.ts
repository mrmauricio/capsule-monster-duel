export type PieceType = 'warrior' | 'archer' | 'mage' | 'tank' | 'assassin' | 'paladin' | 'ranger' | 'berserker' | 'guardian' | 'sorcerer';
export type PieceOwner = 'player' | 'cpu';

export interface PieceStats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  moveRange: number;
  attackRange: number;
}

export interface Piece {
  id: string;
  type: PieceType;
  owner: PieceOwner;
  position: { x: number; y: number };
  stats: PieceStats;
  hasMoved: boolean;
  hasAttacked: boolean;
}
