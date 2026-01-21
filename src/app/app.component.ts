import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameComponent } from './game/game.component';
import { PieceSelectionComponent } from './ui/piece-selection.component';
import { PieceType } from './pieces/piece.model';

@Component({
  selector: 'app-root',
  imports: [CommonModule, GameComponent, PieceSelectionComponent],
  template: `
    <app-piece-selection 
      *ngIf="!gameStarted" 
      (piecesSelected)="onPiecesSelected($event)">
    </app-piece-selection>
    <app-game 
      *ngIf="gameStarted" 
      [selectedPieces]="selectedPieces">
    </app-game>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100vh;
    }
  `]
})
export class AppComponent {
  gameStarted = false;
  selectedPieces: PieceType[] = [];

  onPiecesSelected(pieces: PieceType[]): void {
    this.selectedPieces = pieces;
    this.gameStarted = true;
  }
}
