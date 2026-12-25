import { PAL } from './palette';

export interface PixelSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

export function createSurface(w: number, h: number): PixelSurface {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

/** Vẽ hình chữ nhật pixel nguyên */
export function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

/** Vẽ hình thoi Isometric 2:1 chuẩn (cx, topY là đỉnh trên cùng) */
export function drawIsoDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  fill: string,
  outline?: string
): void {
  const hw = Math.floor(w / 2);
  const hh = Math.floor(h / 2);
  ctx.beginPath();
  ctx.moveTo(cx, cy - hh);
  ctx.lineTo(cx + hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx - hw, cy);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/**
 * Vẽ khối hộp 2.5D Isometric pixel-crisp (dùng cho bệ đá, tường, bàn gỗ, mái hiên).
 * originX, originY là góc dưới cùng trước mặt (mũi nhọn đáy hình thoi).
 */
export function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  baseBottomY: number,
  halfW: number,
  halfD: number,
  height: number,
  topCol: string,
  leftCol: string,
  rightCol: string,
  outlineCol: string = PAL.ink
): void {
  // 4 điểm mặt đáy
  const bBot = { x: centerX, y: baseBottomY };
  const bLeft = { x: centerX - halfW, y: baseBottomY - halfD };
  const bRight = { x: centerX + halfW, y: baseBottomY - halfD };
  const bTop = { x: centerX, y: baseBottomY - halfD * 2 };

  // Mặt trái
  ctx.beginPath();
  ctx.moveTo(bLeft.x, bLeft.y);
  ctx.lineTo(bBot.x, bBot.y);
  ctx.lineTo(bBot.x, bBot.y - height);
  ctx.lineTo(bLeft.x, bLeft.y - height);
  ctx.closePath();
  ctx.fillStyle = leftCol;
  ctx.fill();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Mặt phải
  ctx.beginPath();
  ctx.moveTo(bBot.x, bBot.y);
  ctx.lineTo(bRight.x, bRight.y);
  ctx.lineTo(bRight.x, bRight.y - height);
  ctx.lineTo(bBot.x, bBot.y - height);
  ctx.closePath();
  ctx.fillStyle = rightCol;
  ctx.fill();
  ctx.strokeStyle = outlineCol;
  ctx.stroke();

  // Mặt trên
  ctx.beginPath();
  ctx.moveTo(bTop.x, bTop.y - height);
  ctx.lineTo(bRight.x, bRight.y - height);
  ctx.lineTo(bBot.x, bBot.y - height);
  ctx.lineTo(bLeft.x, bLeft.y - height);
  ctx.closePath();
  ctx.fillStyle = topCol;
  ctx.fill();
  ctx.strokeStyle = outlineCol;
  ctx.stroke();
}

/** Vẽ bóng elip có dither nhẹ dưới chân nhân vật / cây / đồ nội thất */
export function drawShadowEllipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number): void {
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(Math.floor(cx), Math.floor(cy), rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Vẽ đèn lồng đỏ Việt Nam mini có tua vàng */
export function drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  const w = Math.max(4, Math.round(6 * scale));
  const h = Math.max(5, Math.round(7 * scale));
  px(ctx, x, y - 3, 1, 3, PAL.ink);
  px(ctx, x - Math.floor(w / 2) + 1, y, w - 2, 1, PAL.goldDark);
  px(ctx, x - Math.floor(w / 2), y + 1, w, h - 2, PAL.redBright);
  px(ctx, x - Math.floor(w / 2) + 1, y + 2, 1, h - 4, PAL.goldBright);
  px(ctx, x - Math.floor(w / 2) + 1, y + h - 1, w - 2, 1, PAL.goldMid);
  px(ctx, x, y + h, 1, 3, PAL.goldMid);
}

/** Vẽ cặp câu đối đỏ hai bên cửa */
export function drawCouplet(ctx: CanvasRenderingContext2D, x: number, y: number, h: number): void {
  px(ctx, x, y, 4, h, PAL.ink);
  px(ctx, x + 1, y + 1, 2, h - 2, PAL.redBright);
  for (let i = 2; i < h - 2; i += 3) {
    px(ctx, x + 1, y + i, 2, 1, PAL.goldBright);
  }
}

/** Dither speckle tạo texture bề mặt đất / ngói thay vì màu phẳng */
export function speckleRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  seed: number,
  density = 0.08
): void {
  ctx.fillStyle = color;
  let s = seed >>> 0;
  const count = Math.floor(w * h * density);
  for (let i = 0; i < count; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const ox = s % w;
    s = (s * 1664525 + 1013904223) >>> 0;
    const oy = s % h;
    ctx.fillRect(Math.floor(x + ox), Math.floor(y + oy), 1, 1);
  }
}