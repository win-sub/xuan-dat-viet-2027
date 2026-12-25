import type Phaser from 'phaser';
import { PAL } from './palette';
import {
  createSurface,
  drawCouplet,
  drawIsoBox,
  drawIsoDiamond,
  drawLantern,
  drawShadowEllipse,
  px,
  speckleRect
} from './pixelCanvas';
import { TILE_H, TILE_W } from '../iso';

function createTile(
  scene: Phaser.Scene,
  key: string,
  fill: string,
  edge: string,
  accentA: string,
  accentB: string,
  seed: number,
  extra?: (ctx: CanvasRenderingContext2D) => void
): void {
  const s = createSurface(TILE_W, TILE_H + 6);
  const cx = TILE_W / 2;
  const cy = TILE_H / 2;

  // Lớp viền cạnh dưới 3D nhẹ cho gạch/đá nổi khối
  drawIsoDiamond(s.ctx, cx, cy + 4, TILE_W, TILE_H, edge);
  drawIsoDiamond(s.ctx, cx, cy, TILE_W, TILE_H, fill, edge);

  // Clip dither vào đúng hình thoi
  s.ctx.save();
  s.ctx.beginPath();
  s.ctx.moveTo(cx, 0);
  s.ctx.lineTo(TILE_W, cy);
  s.ctx.lineTo(cx, TILE_H);
  s.ctx.lineTo(0, cy);
  s.ctx.closePath();
  s.ctx.clip();
  speckleRect(s.ctx, 0, 0, TILE_W, TILE_H, accentA, seed, 0.08);
  speckleRect(s.ctx, 0, 0, TILE_W, TILE_H, accentB, seed + 77, 0.05);
  extra?.(s.ctx);
  s.ctx.restore();

  scene.textures.addCanvas(key, s.canvas);
}

export function registerAllTiles(scene: Phaser.Scene): void {
  createTile(scene, 'tile_grass', PAL.grassMid, PAL.grassDark, PAL.grassLight, PAL.grassDark, 11, (ctx) => {
    px(ctx, 20, 14, 2, 2, PAL.grassLight);
    px(ctx, 36, 20, 2, 2, PAL.grassLight);
    px(ctx, 44, 12, 1, 2, PAL.leafDark);
  });

  createTile(scene, 'tile_stone', PAL.stoneMid, PAL.stoneDark, PAL.stoneLight, PAL.stoneDark, 23, (ctx) => {
    // Mạch đá lát quảng trường kiểu phố cổ
    ctx.strokeStyle = PAL.stoneDark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
    ctx.stroke();
  });

  createTile(scene, 'tile_road', PAL.roadMid, PAL.roadDark, PAL.roadLight, PAL.roadDark, 31, (ctx) => {
    px(ctx, 24, 14, 6, 2, PAL.roadLight);
    px(ctx, 38, 19, 5, 2, PAL.roadDark);
  });

  createTile(scene, 'tile_brick', PAL.brickMid, PAL.brickDark, PAL.brickLight, PAL.brickDark, 43, (ctx) => {
    // Sân gạch đỏ Bát Tràng
    ctx.strokeStyle = PAL.brickDark;
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
    ctx.stroke();
  });

  createTile(scene, 'tile_water', PAL.waterMid, PAL.waterDark, PAL.waterLight, PAL.waterDark, 59, (ctx) => {
    px(ctx, 18, 12, 8, 1, '#9ad7e0');
    px(ctx, 34, 21, 9, 1, '#9ad7e0');
    px(ctx, 26, 17, 5, 1, PAL.waterDark);
  });

  createTile(scene, 'tile_bridge', '#9c6842', '#5b3920', '#ba8558', '#6b4328', 71, (ctx) => {
    for (let i = 4; i < TILE_W - 4; i += 8) {
      px(ctx, i, 0, 1, TILE_H, '#5b3920');
    }
  });

  createTile(scene, 'tile_wood_floor', '#8f5d38', '#4f301a', '#b37d52', '#643d22', 83, (ctx) => {
    ctx.strokeStyle = '#5a361d';
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(64, 16);
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.stroke();
  });

  createTile(scene, 'tile_temple_floor', '#a89f90', '#6d6458', '#ccc2b2', '#82786a', 97, (ctx) => {
    ctx.strokeStyle = '#756a5d';
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
    ctx.stroke();
  });

  createTile(scene, 'tile_tile_red', '#b84b3e', '#6d2621', '#d97661', '#8a322b', 101, (ctx) => {
    ctx.strokeStyle = '#7e2a24';
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
    ctx.stroke();
  });
}

/**
 * Vẽ mái ngói Việt Nam 2.5D có gờ ngói sọc đều và bờ nóc cong nhẹ đầu đao.
 */
function drawVietnameseRoof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  halfW: number,
  halfD: number,
  ridgeLen: number,
  lightCol: string,
  midCol: string,
  darkCol: string,
  trimCol: string
): void {
  const ridgeY = topY;
  // Mái dốc phía trước trái (hướng sáng)
  ctx.beginPath();
  ctx.moveTo(cx - ridgeLen / 2, ridgeY);
  ctx.lineTo(cx + ridgeLen / 2, ridgeY);
  ctx.lineTo(cx + halfW, ridgeY + halfD);
  ctx.lineTo(cx - halfW, ridgeY + halfD);
  ctx.closePath();
  ctx.fillStyle = lightCol;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Mái hông phải đậm màu tạo chiều sâu
  ctx.beginPath();
  ctx.moveTo(cx + ridgeLen / 2, ridgeY);
  ctx.lineTo(cx + halfW + 10, ridgeY + halfD - 6);
  ctx.lineTo(cx + halfW, ridgeY + halfD + 4);
  ctx.closePath();
  ctx.fillStyle = darkCol;
  ctx.fill();
  ctx.stroke();

  // Mái hông trái
  ctx.beginPath();
  ctx.moveTo(cx - ridgeLen / 2, ridgeY);
  ctx.lineTo(cx - halfW - 10, ridgeY + halfD - 6);
  ctx.lineTo(cx - halfW, ridgeY + halfD + 4);
  ctx.closePath();
  ctx.fillStyle = midCol;
  ctx.fill();
  ctx.stroke();

  // Sọc từng hàng ngói âm dương
  const stripes = Math.max(6, Math.floor((halfW * 2) / 9));
  for (let i = 1; i < stripes; i++) {
    const t = i / stripes;
    const xTop = cx - ridgeLen / 2 + ridgeLen * t;
    const xBot = cx - halfW + halfW * 2 * t;
    ctx.strokeStyle = i % 2 === 0 ? darkCol : midCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xTop, ridgeY + 2);
    ctx.lineTo(xBot, ridgeY + halfD - 1);
    ctx.stroke();
  }

  // Viền diềm mái
  px(ctx, cx - halfW - 2, ridgeY + halfD - 2, halfW * 2 + 4, 4, trimCol);
  px(ctx, cx - halfW - 2, ridgeY + halfD + 2, halfW * 2 + 4, 2, PAL.ink);

  // Bờ nóc cong nhẹ kiểu mái đình / nhà Việt Nam
  px(ctx, cx - ridgeLen / 2 - 2, ridgeY - 3, ridgeLen + 4, 4, trimCol);
  px(ctx, cx - ridgeLen / 2 - 6, ridgeY - 6, 6, 4, trimCol);
  px(ctx, cx + ridgeLen / 2, ridgeY - 6, 6, 4, trimCol);
  px(ctx, cx - 3, ridgeY - 7, 6, 5, PAL.goldMid);
}

/** Vẽ công trình 2.5D Isometric Việt Nam hoàn chỉnh nhiều lớp */
function makeBuildingTexture(
  scene: Phaser.Scene,
  key: string,
  options: {
    roofStyle: 'red' | 'blue' | 'temple';
    wallColor: string;
    wallSide: string;
    signColor: string;
    accentColor: string;
    hasSteam?: boolean;
    hasPagoda?: boolean;
  }
): void {
  const w = 188;
  const h = 172;
  const s = createSurface(w, h);
  const ctx = s.ctx;
  const cx = w / 2;
  const baseY = h - 22;

  // Bóng đổ rộng dưới chân nhà
  drawShadowEllipse(ctx, cx + 6, baseY - 2, 74, 26);

  // Nền đá tam cấp
  drawIsoBox(ctx, cx, baseY + 4, 68, 28, 8, PAL.stoneLight, PAL.stoneMid, PAL.stoneDark);

  // Thân nhà tường vàng/kem Việt Nam
  drawIsoBox(ctx, cx, baseY - 4, 58, 24, 54, PAL.wallCream, options.wallColor, options.wallSide);

  // Cột gỗ lim mặt tiền
  px(ctx, cx - 44, baseY - 70, 5, 48, PAL.woodDark);
  px(ctx, cx - 22, baseY - 64, 4, 44, PAL.woodDark);
  px(ctx, cx - 1, baseY - 58, 5, 50, PAL.woodDark);

  // Cửa gỗ chính mở nhẹ phát ánh sáng vàng ấm bên trong
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 38, baseY - 46);
  ctx.lineTo(cx - 14, baseY - 34);
  ctx.lineTo(cx - 14, baseY - 8);
  ctx.lineTo(cx - 38, baseY - 20);
  ctx.closePath();
  ctx.fillStyle = PAL.woodDark;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();

  // Ánh đèn ấm trong cửa
  ctx.beginPath();
  ctx.moveTo(cx - 35, baseY - 43);
  ctx.lineTo(cx - 17, baseY - 34);
  ctx.lineTo(cx - 17, baseY - 12);
  ctx.lineTo(cx - 35, baseY - 21);
  ctx.closePath();
  ctx.fillStyle = '#f8c86a';
  ctx.fill();
  px(ctx, cx - 28, baseY - 32, 3, 18, PAL.woodMid);
  ctx.restore();

  // Cửa sổ song gỗ bên phải
  ctx.beginPath();
  ctx.moveTo(cx + 16, baseY - 34);
  ctx.lineTo(cx + 40, baseY - 46);
  ctx.lineTo(cx + 40, baseY - 28);
  ctx.lineTo(cx + 16, baseY - 16);
  ctx.closePath();
  ctx.fillStyle = '#f5bf5b';
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Câu đối đỏ hai bên cửa
  drawCouplet(ctx, cx - 44, baseY - 50, 22);
  drawCouplet(ctx, cx - 10, baseY - 38, 22);

  // Bảng hiệu gỗ sơn son thếp vàng
  px(ctx, cx - 42, baseY - 66, 34, 10, PAL.ink);
  px(ctx, cx - 41, baseY - 65, 32, 8, options.signColor);
  px(ctx, cx - 37, baseY - 62, 24, 2, PAL.goldBright);

  // Mái ngói chính
  if (options.roofStyle === 'blue') {
    drawVietnameseRoof(ctx, cx, baseY - 110, 74, 42, 66, PAL.roofBlueLight, PAL.roofBlueMid, PAL.roofBlueDark, '#9aa8b8');
  } else if (options.roofStyle === 'temple') {
    drawVietnameseRoof(ctx, cx, baseY - 102, 76, 38, 70, PAL.roofLight, PAL.roofMid, PAL.roofDark, PAL.goldMid);
    drawVietnameseRoof(ctx, cx, baseY - 134, 52, 28, 42, PAL.roofLight, PAL.roofMid, PAL.roofDark, PAL.goldBright);
  } else {
    drawVietnameseRoof(ctx, cx, baseY - 106, 74, 42, 66, PAL.roofLight, PAL.roofMid, PAL.roofDark, PAL.roofTrim);
  }

  // Hai đèn lồng đỏ treo dưới mái hiên
  drawLantern(ctx, cx - 48, baseY - 60, 1.1);
  drawLantern(ctx, cx + 6, baseY - 46, 1.1);

  // Chậu hoa mai / hoa cúc nhỏ đặt trước hiên
  px(ctx, cx - 54, baseY - 16, 10, 8, PAL.brickMid);
  px(ctx, cx - 55, baseY - 17, 12, 2, PAL.brickLight);
  px(ctx, cx - 55, baseY - 25, 12, 8, PAL.leafMid);
  px(ctx, cx - 53, baseY - 24, 3, 3, options.accentColor);
  px(ctx, cx - 48, baseY - 22, 3, 3, options.accentColor);

  // Biểu tượng nhỏ trên mái/cửa để dễ phân biệt công trình
  if (options.hasPagoda) {
    px(ctx, cx + 44, baseY - 130, 16, 30, PAL.brickMid);
    drawVietnameseRoof(ctx, cx + 52, baseY - 138, 16, 9, 10, PAL.roofLight, PAL.roofMid, PAL.roofDark, PAL.goldMid);
  }

  scene.textures.addCanvas(key, s.canvas);
}

/** Vẽ cây mai vàng / cây đào hồng 2.5D pixel-art rực rỡ có bóng đổ */
function makeBlossomTree(
  scene: Phaser.Scene,
  key: string,
  blossomLight: string,
  blossomMid: string,
  blossomDark: string,
  size: 'hero' | 'normal',
  withLanterns: boolean
): void {
  const w = size === 'hero' ? 148 : 96;
  const h = size === 'hero' ? 156 : 108;
  const s = createSurface(w, h);
  const ctx = s.ctx;
  const cx = w / 2;
  const baseY = h - 18;

  drawShadowEllipse(ctx, cx, baseY + 2, size === 'hero' ? 46 : 26, size === 'hero' ? 18 : 11);

  if (size === 'hero') {
    // Bồn gạch tròn trung tâm quảng trường dưới gốc đại mai
    drawIsoBox(ctx, cx, baseY + 8, 42, 18, 10, PAL.grassMid, PAL.stoneMid, PAL.stoneDark);
    drawIsoDiamond(ctx, cx, baseY - 2, 74, 30, PAL.grassLight, PAL.grassDark);
  }

  // Thân cây sần sùi nhiều nhánh
  const tw = size === 'hero' ? 18 : 10;
  px(ctx, cx - tw / 2, baseY - (size === 'hero' ? 68 : 44), tw, size === 'hero' ? 68 : 44, PAL.ink);
  px(ctx, cx - tw / 2 + 2, baseY - (size === 'hero' ? 66 : 42), tw - 4, size === 'hero' ? 64 : 40, PAL.woodMid);
  px(ctx, cx - tw / 2 + 2, baseY - (size === 'hero' ? 66 : 42), 3, size === 'hero' ? 60 : 38, PAL.woodLight);

  // Tán hoa nhiều cụm pixel clusters
  const clusters =
    size === 'hero'
      ? [
          { x: cx - 36, y: baseY - 76, r: 22 },
          { x: cx + 34, y: baseY - 74, r: 22 },
          { x: cx - 22, y: baseY - 102, r: 24 },
          { x: cx + 24, y: baseY - 100, r: 24 },
          { x: cx, y: baseY - 114, r: 28 },
          { x: cx, y: baseY - 78, r: 26 }
        ]
      : [
          { x: cx - 18, y: baseY - 52, r: 15 },
          { x: cx + 18, y: baseY - 50, r: 15 },
          { x: cx, y: baseY - 68, r: 19 },
          { x: cx, y: baseY - 50, r: 16 }
        ];

  // Đổ viền ink -> bóng -> thân -> highlight
  clusters.forEach((c) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r + 2, 0, Math.PI * 2);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
  });
  clusters.forEach((c) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fillStyle = blossomDark;
    ctx.fill();
  });
  clusters.forEach((c) => {
    ctx.beginPath();
    ctx.arc(c.x - 2, c.y - 3, c.r - 3, 0, Math.PI * 2);
    ctx.fillStyle = blossomMid;
    ctx.fill();
  });
  clusters.forEach((c) => {
    ctx.beginPath();
    ctx.arc(c.x - 4, c.y - 6, c.r - 9, 0, Math.PI * 2);
    ctx.fillStyle = blossomLight;
    ctx.fill();
  });

  if (withLanterns) {
    drawLantern(ctx, cx - 34, baseY - 60, 1);
    drawLantern(ctx, cx + 32, baseY - 58, 1);
    drawLantern(ctx, cx - 12, baseY - 64, 0.9);
    drawLantern(ctx, cx + 14, baseY - 66, 0.9);
  }

  scene.textures.addCanvas(key, s.canvas);
}

export function registerAllBuildingsAndProps(scene: Phaser.Scene): void {
  makeBuildingTexture(scene, 'bld_banh_chung', {
    roofStyle: 'blue',
    wallColor: PAL.wallYellow,
    wallSide: PAL.wallYellowDark,
    signColor: '#2f6d46',
    accentColor: PAL.maiMid,
    hasSteam: true
  });

  makeBuildingTexture(scene, 'bld_ong_do', {
    roofStyle: 'blue',
    wallColor: '#e8c486',
    wallSide: '#b08646',
    signColor: PAL.redDark,
    accentColor: PAL.daoMid
  });

  makeBuildingTexture(scene, 'bld_li_xi', {
    roofStyle: 'red',
    wallColor: '#f0cc8e',
    wallSide: '#b88c49',
    signColor: PAL.redBright,
    accentColor: PAL.goldBright
  });

  makeBuildingTexture(scene, 'bld_quan_an', {
    roofStyle: 'red',
    wallColor: PAL.wallYellow,
    wallSide: PAL.wallYellowDark,
    signColor: '#7a331d',
    accentColor: PAL.maiBright,
    hasSteam: true
  });

  makeBuildingTexture(scene, 'bld_chua', {
    roofStyle: 'temple',
    wallColor: '#e6c57a',
    wallSide: '#b08b41',
    signColor: PAL.redDark,
    accentColor: PAL.maiMid,
    hasPagoda: true
  });

  // Nhà dân trang trí tạo mật độ khu phố
  makeBuildingTexture(scene, 'bld_house_deco', {
    roofStyle: 'red',
    wallColor: '#e2d0b1',
    wallSide: '#b39e7c',
    signColor: PAL.woodMid,
    accentColor: PAL.daoLight
  });

  // Cổng làng đầu phố Tết
  {
    const s = createSurface(196, 134);
    const ctx = s.ctx;
    const cx = 98;
    const by = 118;
    drawShadowEllipse(ctx, cx, by - 4, 72, 16);
    // 2 trụ cột gạch đỏ vàng
    drawIsoBox(ctx, cx - 50, by, 14, 7, 72, PAL.wallYellow, PAL.redMid, PAL.redDark);
    drawIsoBox(ctx, cx + 50, by, 14, 7, 72, PAL.wallYellow, PAL.redMid, PAL.redDark);
    // Hoành phi giữa
    px(ctx, cx - 54, by - 82, 108, 22, PAL.ink);
    px(ctx, cx - 52, by - 80, 104, 18, PAL.redMid);
    px(ctx, cx - 48, by - 76, 96, 10, PAL.goldMid);
    px(ctx, cx - 44, by - 74, 88, 6, PAL.redDark);
    // Mái tam quan
    drawVietnameseRoof(ctx, cx, by - 110, 74, 28, 64, PAL.roofLight, PAL.roofMid, PAL.roofDark, PAL.goldMid);
    drawLantern(ctx, cx - 38, by - 60, 1.2);
    drawLantern(ctx, cx + 38, by - 60, 1.2);
    scene.textures.addCanvas('prop_village_gate', s.canvas);
  }

  // Sạp chợ hoa ngoài trời
  {
    const s = createSurface(112, 92);
    const ctx = s.ctx;
    const cx = 56;
    const by = 78;
    drawShadowEllipse(ctx, cx, by, 42, 14);
    drawIsoBox(ctx, cx, by, 38, 16, 18, PAL.woodLight, PAL.woodMid, PAL.woodDark);
    // Các chậu hoa mai, đào, cúc, quất bày dày đặc
    const pots = [
      { x: cx - 22, y: by - 22, c: PAL.maiBright },
      { x: cx - 4, y: by - 26, c: PAL.daoMid },
      { x: cx + 16, y: by - 20, c: '#f29f24' },
      { x: cx + 2, y: by - 12, c: PAL.maiMid }
    ];
    pots.forEach((p) => {
      px(ctx, p.x - 5, p.y, 10, 7, PAL.brickMid);
      px(ctx, p.x - 6, p.y - 9, 12, 10, PAL.leafMid);
      px(ctx, p.x - 4, p.y - 7, 4, 4, p.c);
      px(ctx, p.x + 1, p.y - 5, 3, 3, PAL.maiBright);
    });
    // Cột gỗ & mái che vải đỏ sọc vàng
    px(ctx, cx - 34, by - 60, 4, 44, PAL.woodDark);
    px(ctx, cx + 30, by - 60, 4, 44, PAL.woodDark);
    drawVietnameseRoof(ctx, cx, by - 72, 48, 20, 42, PAL.redBright, PAL.redMid, PAL.redDark, PAL.goldBright);
    drawLantern(ctx, cx - 24, by - 50, 0.9);
    drawLantern(ctx, cx + 24, by - 50, 0.9);
    scene.textures.addCanvas('prop_flower_stall', s.canvas);
  }

  // Cây đại mai vàng trung tâm & cây mai/đào thường
  makeBlossomTree(scene, 'prop_mai_hero', PAL.maiBright, PAL.maiMid, PAL.maiDark, 'hero', true);
  makeBlossomTree(scene, 'prop_mai_tree', PAL.maiBright, PAL.maiMid, PAL.maiDark, 'normal', false);
  makeBlossomTree(scene, 'prop_dao_tree', PAL.daoLight, PAL.daoMid, PAL.daoDark, 'normal', false);

  // Chậu quất cảnh Tết
  {
    const s = createSurface(42, 48);
    const ctx = s.ctx;
    drawShadowEllipse(ctx, 21, 41, 13, 5);
    px(ctx, 13, 30, 16, 11, PAL.ink);
    px(ctx, 14, 31, 14, 9, PAL.brickMid);
    px(ctx, 12, 29, 18, 3, PAL.brickLight);
    ctx.beginPath();
    ctx.arc(21, 18, 13, 0, Math.PI * 2);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(21, 18, 11, 0, Math.PI * 2);
    ctx.fillStyle = PAL.leafMid;
    ctx.fill();
    // Quả quất cam vàng
    const fruits = [
      [16, 14],
      [25, 13],
      [21, 20],
      [14, 22],
      [27, 21]
    ];
    fruits.forEach(([fx, fy]) => px(ctx, fx, fy, 4, 4, '#f59c23'));
    scene.textures.addCanvas('prop_kumquat', s.canvas);
  }

  // Cột đèn lồng phố
  {
    const s = createSurface(28, 66);
    const ctx = s.ctx;
    drawShadowEllipse(ctx, 14, 60, 8, 3);
    px(ctx, 12, 16, 4, 44, PAL.woodDark);
    px(ctx, 12, 16, 14, 3, PAL.woodMid);
    drawLantern(ctx, 22, 19, 1.1);
    scene.textures.addCanvas('prop_lantern_post', s.canvas);
  }

  // Lá sen & hoa sen trên hồ
  {
    const s = createSurface(48, 28);
    const ctx = s.ctx;
    ctx.beginPath();
    ctx.ellipse(24, 15, 14, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = PAL.leafMid;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(21, 14, 9, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = PAL.leafLight;
    ctx.fill();
    // Bông sen hồng
    px(ctx, 22, 8, 6, 5, PAL.lotusPink);
    px(ctx, 24, 6, 3, 3, '#ffd2e0');
    px(ctx, 24, 10, 2, 2, PAL.goldBright);
    scene.textures.addCanvas('prop_lotus', s.canvas);
  }

  // Đồ nội thất cắt lớp 2.5D dùng trong InteriorScene
  const furniture = [
    { key: 'furn_table_banh', w: 72, h: 52, draw: (c: CanvasRenderingContext2D) => {
      drawIsoBox(c, 36, 46, 28, 12, 18, PAL.woodLight, PAL.woodMid, PAL.woodDark);
      // Lá dong + nếp + bánh chưng đặt trên bàn
      px(c, 22, 18, 20, 8, '#3f8a4c');
      px(c, 28, 16, 12, 8, '#2d6e38');
      px(c, 30, 17, 8, 6, '#e8e0cf');
      px(c, 42, 20, 12, 8, '#387842');
    }},
    { key: 'furn_pot_banh', w: 64, h: 64, draw: (c: CanvasRenderingContext2D) => {
      // Bếp gạch đỏ & nồi đồng luộc bánh chưng bốc khói
      drawIsoBox(c, 32, 58, 24, 12, 20, PAL.brickLight, PAL.brickMid, PAL.brickDark);
      px(c, 22, 46, 18, 9, '#1f1717');
      px(c, 25, 48, 12, 5, '#f26a2e');
      px(c, 28, 49, 6, 4, '#ffd25a');
      drawIsoBox(c, 32, 38, 18, 9, 16, '#87939c', '#5e6870', '#3d454d');
    }},
    { key: 'furn_desk_ong_do', w: 78, h: 56, draw: (c: CanvasRenderingContext2D) => {
      drawIsoBox(c, 39, 50, 30, 13, 20, PAL.woodLight, PAL.woodMid, PAL.woodDark);
      // Tờ giấy đỏ & nghiên mực đen
      px(c, 24, 18, 22, 11, PAL.redBright);
      px(c, 27, 21, 16, 2, PAL.goldBright);
      px(c, 49, 20, 7, 5, PAL.ink);
    }},
    { key: 'furn_altar_chua', w: 96, h: 78, draw: (c: CanvasRenderingContext2D) => {
      drawIsoBox(c, 48, 70, 38, 16, 26, PAL.redMid, PAL.redDark, '#4e1314');
      px(c, 24, 38, 48, 4, PAL.goldMid);
      // Lư hương đồng & 2 chân nến
      px(c, 40, 26, 16, 12, PAL.goldDark);
      px(c, 42, 24, 12, 4, PAL.goldBright);
      px(c, 26, 26, 5, 12, PAL.redBright);
      px(c, 27, 22, 3, 4, PAL.maiBright);
      px(c, 66, 26, 5, 12, PAL.redBright);
      px(c, 67, 22, 3, 4, PAL.maiBright);
    }},
    { key: 'furn_shelf_lixi', w: 80, h: 74, draw: (c: CanvasRenderingContext2D) => {
      drawIsoBox(c, 40, 68, 30, 12, 46, PAL.woodLight, PAL.woodMid, PAL.woodDark);
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 4; k++) {
          px(c, 18 + k * 11, 20 + r * 12, 8, 9, PAL.redBright);
          px(c, 20 + k * 11, 23 + r * 12, 4, 2, PAL.goldBright);
        }
      }
    }},
    { key: 'furn_counter_quan', w: 86, h: 60, draw: (c: CanvasRenderingContext2D) => {
      drawIsoBox(c, 43, 54, 34, 14, 22, PAL.woodLight, PAL.woodMid, PAL.woodDark);
      // Mâm cỗ Tết nhỏ
      px(c, 22, 20, 16, 9, '#3e8449');
      px(c, 42, 18, 12, 8, '#f2ecd8');
      px(c, 44, 20, 8, 4, '#c45b2d');
      px(c, 58, 22, 10, 7, PAL.goldBright);
    }},
    { key: 'furn_exit_mat', w: 64, h: 36, draw: (c: CanvasRenderingContext2D) => {
      drawIsoDiamond(c, 32, 18, 52, 26, PAL.redMid, PAL.goldBright);
      drawIsoDiamond(c, 32, 18, 38, 18, PAL.redDark, PAL.goldMid);
    }}
  ];

  furniture.forEach((f) => {
    const s = createSurface(f.w, f.h);
    f.draw(s.ctx);
    scene.textures.addCanvas(f.key, s.canvas);
  });
}