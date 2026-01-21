export function manhattanDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

export function isWithinRange(x1: number, y1: number, x2: number, y2: number, range: number): boolean {
  return manhattanDistance(x1, y1, x2, y2) <= range;
}

export function gridToPixel(gridX: number, gridY: number, tileSize: number): { x: number; y: number } {
  return {
    x: gridX * tileSize + tileSize / 2,
    y: gridY * tileSize + tileSize / 2
  };
}

export function pixelToGrid(pixelX: number, pixelY: number, tileSize: number): { x: number; y: number } {
  return {
    x: Math.floor(pixelX / tileSize),
    y: Math.floor(pixelY / tileSize)
  };
}
