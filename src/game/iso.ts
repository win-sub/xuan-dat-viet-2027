/**
 * Toán học Isometric 2:1 chuẩn Pixel Art (góc chiếu 30° giả lập 64x32)
 * Giúp toàn bộ tile, công trình, cây cối, nhân vật và collision khớp 100%.
 */
export const TILE_W = 64;
export const TILE_H = 32;

export interface IsoPoint {
  x: number;
  y: number;
}

export function gridToWorld(gx: number, gy: number, originX = 0, originY = 0): IsoPoint {
  return {
    x: Math.round(originX + (gx - gy) * (TILE_W / 2)),
    y: Math.round(originY + (gx + gy) * (TILE_H / 2))
  };
}

export function worldToGrid(wx: number, wy: number, originX = 0, originY = 0): IsoPoint {
  const dx = wx - originX;
  const dy = wy - originY;
  const gx = (dx / (TILE_W / 2) + dy / (TILE_H / 2)) / 2;
  const gy = (dy / (TILE_H / 2) - dx / (TILE_W / 2)) / 2;
  return { x: gx, y: gy };
}

/** Khóa sắp xếp chiều sâu Isometric (vật thể càng gần phía trước màn hình vẽ sau) */
export function depthOf(gx: number, gy: number, bias = 0): number {
  return (gx + gy) * 100 + bias;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function distGrid(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}