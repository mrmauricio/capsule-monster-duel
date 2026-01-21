import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Piece } from '../pieces/piece.model';

@Component({
  selector: 'app-piece-info',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="piece-info" *ngIf="piece" [class.enemy-piece]="piece.owner === 'cpu'">
      <div class="piece-header">
        <h3>{{ piece.type | titlecase }}</h3>
        <span class="owner-badge" [class.enemy]="piece.owner === 'cpu'">
          {{ piece.owner === 'player' ? 'Player' : 'Enemy' }}
        </span>
      </div>
      <div class="stat-row">
        <span>HP:</span>
        <span>{{ piece.stats.hp }}/{{ piece.stats.maxHp }}</span>
      </div>
      <div class="stat-row">
        <span>Attack:</span>
        <span>{{ piece.stats.attack }}</span>
      </div>
      <div class="stat-row">
        <span>Defense:</span>
        <span>{{ piece.stats.defense }}</span>
      </div>
      <div class="stat-row">
        <span>Move Range:</span>
        <span>{{ piece.stats.moveRange }}</span>
      </div>
      <div class="stat-row">
        <span>Attack Range:</span>
        <span>{{ piece.stats.attackRange }}</span>
      </div>
      <div class="actions">
        <span *ngIf="piece.hasMoved" class="action-used">Moved</span>
        <span *ngIf="piece.hasAttacked" class="action-used">Attacked</span>
      </div>
    </div>
  `,
  styles: [`
    .piece-info {
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 15px;
      border-radius: 8px;
      min-width: 200px;
      outline: 2px solid rgba(52, 152, 219, 0.3);
    }

    .piece-info.enemy-piece {
      outline: 2px solid rgba(255, 100, 100, 0.5);
    }

    .piece-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    h3 {
      margin: 0;
      text-transform: capitalize;
    }

    .owner-badge {
      background: rgba(52, 152, 219, 0.3);
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .owner-badge.enemy {
      background: rgba(231, 76, 60, 0.3);
    }

    .stat-row {
      display: flex;
      justify-content: space-between;
      margin: 5px 0;
      font-size: 14px;
    }

    .actions {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.2);
    }

    .action-used {
      display: inline-block;
      background: rgba(255, 0, 0, 0.3);
      padding: 3px 8px;
      border-radius: 4px;
      margin-right: 5px;
      font-size: 12px;
    }
  `]
})
export class PieceInfoComponent {
  @Input() piece: Piece | null = null;
}
