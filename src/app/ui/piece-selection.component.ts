import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PieceType } from '../pieces/piece.model';
import { PieceConfigService, PieceStats } from '../pieces/piece-config.service';

interface PieceOption {
  type: PieceType;
  stats: PieceStats;
}

@Component({
  selector: 'app-piece-selection',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="selection-container">
      <div class="selection-header">
        <h1>Escolha suas 5 peças</h1>
        <p class="selection-count">{{ selectedPieces.length }} / 5 selecionadas</p>
      </div>
      
      <div class="pieces-grid">
        <div 
          *ngFor="let piece of availablePieces" 
          class="piece-card"
          [class.selected]="isSelected(piece.type)"
          [class.disabled]="!isSelected(piece.type) && selectedPieces.length >= 5"
          (click)="togglePiece(piece.type)">
          <div class="piece-header">
            <h3>{{ piece.type | titlecase }}</h3>
            <span *ngIf="isSelected(piece.type)" class="checkmark">✓</span>
          </div>
          <div class="piece-stats">
            <div class="stat">
              <span class="stat-label">HP:</span>
              <span class="stat-value">{{ piece.stats.hp }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">Ataque:</span>
              <span class="stat-value">{{ piece.stats.attack }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">Defesa:</span>
              <span class="stat-value">{{ piece.stats.defense }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">Movimento:</span>
              <span class="stat-value">{{ piece.stats.moveRange }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">Alcance:</span>
              <span class="stat-value">{{ piece.stats.attackRange }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="selection-footer">
        <button 
          class="start-button"
          [disabled]="selectedPieces.length !== 5"
          (click)="startGame()">
          Iniciar Jogo
        </button>
      </div>
    </div>
  `,
  styles: [`
    .selection-container {
      width: 100%;
      min-height: 100vh;
      background: linear-gradient(135deg, #1a252f 0%, #2c3e50 100%);
      padding: 40px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      color: white;
    }

    .selection-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .selection-header h1 {
      font-size: 2.5rem;
      margin: 0 0 10px 0;
      color: #ecf0f1;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    }

    .selection-count {
      font-size: 1.2rem;
      color: #bdc3c7;
      margin: 0;
    }

    .pieces-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      max-width: 1200px;
      width: 100%;
      margin-bottom: 40px;
    }

    .piece-card {
      background: rgba(52, 73, 94, 0.8);
      border: 2px solid #34495e;
      border-radius: 12px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
    }

    .piece-card:hover:not(.disabled) {
      transform: translateY(-5px);
      border-color: #3498db;
      box-shadow: 0 8px 20px rgba(52, 152, 219, 0.3);
    }

    .piece-card.selected {
      border-color: #2ecc71;
      background: rgba(46, 204, 113, 0.2);
      box-shadow: 0 0 20px rgba(46, 204, 113, 0.5);
    }

    .piece-card.disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .piece-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }

    .piece-header h3 {
      margin: 0;
      font-size: 1.3rem;
      color: #ecf0f1;
      text-transform: capitalize;
    }

    .checkmark {
      color: #2ecc71;
      font-size: 1.5rem;
      font-weight: bold;
    }

    .piece-stats {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .stat {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
    }

    .stat-label {
      color: #bdc3c7;
    }

    .stat-value {
      color: #ecf0f1;
      font-weight: bold;
    }

    .selection-footer {
      display: flex;
      justify-content: center;
    }

    .start-button {
      background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
      color: white;
      border: none;
      padding: 15px 40px;
      font-size: 1.2rem;
      font-weight: bold;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4);
    }

    .start-button:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(46, 204, 113, 0.6);
    }

    .start-button:disabled {
      background: #7f8c8d;
      cursor: not-allowed;
      opacity: 0.6;
    }

    @media (max-width: 768px) {
      .pieces-grid {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 15px;
      }

      .selection-header h1 {
        font-size: 2rem;
      }
    }
  `]
})
export class PieceSelectionComponent implements OnInit {
  @Output() piecesSelected = new EventEmitter<PieceType[]>();

  availablePieces: PieceOption[] = [];
  selectedPieces: PieceType[] = [];

  constructor(private pieceConfig: PieceConfigService) {}

  ngOnInit(): void {
    this.loadAvailablePieces();
  }

  private loadAvailablePieces(): void {
    const pieceTypes = this.pieceConfig.getAllPieceTypes();
    const configs = this.pieceConfig.getAllConfigs();

    this.availablePieces = pieceTypes.map(type => ({
      type,
      stats: configs[type]
    }));
  }

  togglePiece(type: PieceType): void {
    if (this.selectedPieces.length >= 5 && !this.isSelected(type)) {
      return;
    }

    const index = this.selectedPieces.indexOf(type);
    if (index > -1) {
      this.selectedPieces.splice(index, 1);
    } else {
      this.selectedPieces.push(type);
    }
  }

  isSelected(type: PieceType): boolean {
    return this.selectedPieces.includes(type);
  }

  startGame(): void {
    if (this.selectedPieces.length === 5) {
      this.piecesSelected.emit([...this.selectedPieces]);
    }
  }
}
