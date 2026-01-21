import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export enum GameEventType {
  PIECE_SELECTED = 'piece_selected',
  PIECE_MOVED = 'piece_moved',
  PIECE_ATTACKED = 'piece_attacked',
  TURN_CHANGED = 'turn_changed',
  GAME_OVER = 'game_over',
  PIECE_DESTROYED = 'piece_destroyed'
}

export interface GameEvent {
  type: GameEventType;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class EventBusService {
  private eventSubject = new Subject<GameEvent>();

  emit(event: GameEvent): void {
    this.eventSubject.next(event);
  }

  on(): Observable<GameEvent> {
    return this.eventSubject.asObservable();
  }
}
