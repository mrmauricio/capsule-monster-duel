import { Injectable } from '@angular/core';
import { PieceType } from './piece.model';

export interface PieceStats {
  hp: number;
  attack: number;
  defense: number;
  moveRange: number;
  attackRange: number;
}

@Injectable({
  providedIn: 'root'
})
export class PieceConfigService {
  private readonly configCache: Record<PieceType, PieceStats> = {
    warrior: { hp: 100, attack: 30, defense: 10, moveRange: 2, attackRange: 1 },
    archer: { hp: 80, attack: 25, defense: 5, moveRange: 2, attackRange: 3 },
    mage: { hp: 70, attack: 35, defense: 5, moveRange: 1, attackRange: 2 },
    tank: { hp: 150, attack: 20, defense: 20, moveRange: 1, attackRange: 1 },
    assassin: { hp: 60, attack: 40, defense: 3, moveRange: 3, attackRange: 1 },
    paladin: { hp: 120, attack: 25, defense: 15, moveRange: 2, attackRange: 1 },
    ranger: { hp: 75, attack: 28, defense: 8, moveRange: 3, attackRange: 2 },
    berserker: { hp: 90, attack: 38, defense: 4, moveRange: 2, attackRange: 1 },
    guardian: { hp: 140, attack: 22, defense: 18, moveRange: 1, attackRange: 1 },
    sorcerer: { hp: 65, attack: 42, defense: 3, moveRange: 1, attackRange: 3 }
  };

  getPieceConfig(type: PieceType): PieceStats {
    return this.configCache[type];
  }

  getAllPieceTypes(): PieceType[] {
    return [
      'warrior', 'archer', 'mage', 'tank', 'assassin',
      'paladin', 'ranger', 'berserker', 'guardian', 'sorcerer'
    ];
  }

  getAllConfigs(): Record<PieceType, PieceStats> {
    return this.configCache;
  }
}
