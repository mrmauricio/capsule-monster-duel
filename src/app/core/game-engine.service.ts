import { Injectable, ElementRef, OnDestroy } from '@angular/core';
import { Application, Container } from 'pixi.js';
import { GameStateService } from './game-state.service';
import { BoardRendererService } from '../board/board-renderer.service';
import { PieceRendererService } from '../pieces/piece-renderer.service';
import { InputHandlerService } from './input-handler.service';
import { TILE_SIZE } from '../utils/constants';

@Injectable({
  providedIn: 'root'
})
export class GameEngineService implements OnDestroy {
  private app: Application | null = null;
  private gameContainer: Container | null = null;
  private isInitialized = false;

  constructor(
    private gameState: GameStateService,
    private boardRenderer: BoardRendererService,
    private pieceRenderer: PieceRendererService,
    private inputHandler: InputHandlerService
  ) {}

  async initialize(canvasElement: HTMLElement): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log('Initializing PixiJS application...');
      
      // Create PixiJS application
      this.app = new Application();
      await this.app.init({
        width: 800,
        height: 800,
        backgroundColor: 0x2c3e50,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true
      });

      console.log('PixiJS app initialized, canvas:', this.app.canvas);

      // Append canvas to DOM
      if (this.app.canvas) {
        canvasElement.appendChild(this.app.canvas);
        console.log('Canvas appended to DOM');
      } else {
        console.error('Canvas is null!');
        return;
      }

      // Create main container
      this.gameContainer = new Container();
      this.app.stage.addChild(this.gameContainer);
      console.log('Game container created');

      // Initialize renderers
      this.boardRenderer.initialize(this.gameContainer);
      console.log('Board renderer initialized');
      
      this.pieceRenderer.initialize(this.gameContainer);
      console.log('Piece renderer initialized');
      
      // Initialize input handler
      this.inputHandler.initialize(this.app);
      console.log('Input handler initialized');

      // Setup game loop using app ticker
      this.app.ticker.add(() => {
        this.update();
      });

      this.isInitialized = true;
      console.log('Game engine fully initialized');
    } catch (error) {
      console.error('Error initializing game engine:', error);
      throw error;
    }
  }

  private update(): void {
    // Update renderers
    this.boardRenderer.update();
    this.pieceRenderer.update();
  }

  render(): void {
    if (this.app) {
      this.app.render();
    }
  }

  resize(width: number, height: number): void {
    if (this.app) {
      this.app.renderer.resize(width, height);
    }
  }

  ngOnDestroy(): void {
    if (this.app) {
      this.app.ticker.stop();
      this.app.destroy(true, { children: true, texture: true });
    }
    
    this.isInitialized = false;
  }

  getApp(): Application | null {
    return this.app;
  }

  getGameContainer(): Container | null {
    return this.gameContainer;
  }
}
