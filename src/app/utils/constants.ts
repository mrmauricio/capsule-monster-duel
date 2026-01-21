export const BOARD_WIDTH = 8;
export const BOARD_HEIGHT = 8;
export const TILE_SIZE = 64;
export const CANVAS_SIZE = 800;
export const BOARD_PIXEL_SIZE = BOARD_WIDTH * TILE_SIZE;
export const BOARD_OFFSET_X = (CANVAS_SIZE - BOARD_PIXEL_SIZE) / 2;
export const BOARD_OFFSET_Y = (CANVAS_SIZE - BOARD_PIXEL_SIZE) / 2;

export const GAME_PHASES = {
  SELECT: 'select',
  MOVE: 'move',
  ATTACK: 'attack',
  WAITING: 'waiting'
} as const;

export const PLAYERS = {
  PLAYER: 'player',
  CPU: 'cpu'
} as const;
