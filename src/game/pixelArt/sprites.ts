import type Phaser from 'phaser';
import type { Direction } from '../../types/game';
import { PAL } from './palette';
import { createSurface, drawShadowEllipse, px } from './pixelCanvas';

interface CharacterPalette {
  robeLight: string;
  robeMid: string;
  robeDark: string;
  trim: string;
  pants: string;
  hair: string;
  hairHi: string;
  skin: string;
  hat?: 'none' | 'khan_xep' | 'non_la' | 'khan_mo_qua' | 'headband' | 'monk';
  beard?: boolean;
  apron?: string;
}

const HERO_PAL: CharacterPalette = {
  robeLight: '#e94f47',
  robeMid: PAL.redMid,
  robeDark: PAL.redDark,
  trim: PAL.goldBright,
  pants: '#f0dfbe',
  hair: PAL.hairDark,
  hairHi: PAL.hairHighlight,
  skin: PAL.skinLight,
  hat: 'headband'
};

export const NPC_PALETTES: Record<string, CharacterPalette> = {
  npc_ong_do: {
    robeLight: '#4e5d73',
    robeMid: '#374457',
    robeDark: '#232c39',
    trim: PAL.goldMid,
    pants: '#e8dec9',
    hair: '#dad4c8',
    hairHi: '#ffffff',
    skin: PAL.skinMid,
    hat: 'khan_xep',
    beard: true
  },
  npc_banh_chung: {
    robeLight: '#5a946a',
    robeMid: '#3d704d',
    robeDark: '#264d33',
    trim: '#f4e4bc',
    pants: '#342b29',
    hair: PAL.hairDark,
    hairHi: PAL.hairHighlight,
    skin: PAL.skinLight,
    hat: 'khan_mo_qua',
    apron: '#f2e6cf'
  },
  npc_li_xi: {
    robeLight: '#f0b946',
    robeMid: '#cc8f24',
    robeDark: '#996414',
    trim: PAL.redBright,
    pants: '#572221',
    hair: PAL.hairDark,
    hairHi: PAL.hairHighlight,
    skin: PAL.skinLight,
    hat: 'none'
  },
  npc_quan_an: {
    robeLight: '#b85b3a',
    robeMid: '#8f4128',
    robeDark: '#632a19',
    trim: PAL.goldMid,
    pants: '#322b2b',
    hair: PAL.hairDark,
    hairHi: PAL.hairHighlight,
    skin: PAL.skinMid,
    apron: '#f4ebd8',
    hat: 'none'
  },
  npc_su_thay: {
    robeLight: '#9c7858',
    robeMid: '#7c5c40',
    robeDark: '#59402b',
    trim: '#d2b48c',
    pants: '#59402b',
    hair: '#d5a888',
    hairHi: '#e6c1a6',
    skin: PAL.skinMid,
    hat: 'monk'
  },
  npc_ban_hoa: {
    robeLight: '#ec82a1',
    robeMid: '#cb5d7f',
    robeDark: '#9c3d5d',
    trim: PAL.goldBright,
    pants: '#f4ead6',
    hair: PAL.hairDark,
    hairHi: PAL.hairHighlight,
    skin: PAL.skinLight,
    hat: 'non_la'
  },
  npc_be_trai: {
    robeLight: '#4993c9',
    robeMid: '#2e6fa0',
    robeDark: '#1e4b6e',
    trim: PAL.goldBright,
    pants: '#2c2932',
    hair: PAL.hairDark,
    hairHi: PAL.hairHighlight,
    skin: PAL.skinLight,
    hat: 'none'
  },
  npc_bao_ve: {
    robeLight: '#7b583d',
    robeMid: '#5e412c',
    robeDark: '#422c1d',
    trim: PAL.goldMid,
    pants: '#2f2927',
    hair: '#c8c2b7',
    hairHi: '#efeae0',
    skin: PAL.skinMid,
    hat: 'khan_xep'
  }
};

/**
 * Vẽ 1 frame nhân vật pixel art (32x44) chuẩn tỷ lệ chibi 2.5D như bản concept:
 * tóc buộc cao gọn, áo dài/áo Tết có khuy vàng, bóng chân rõ, animation tay chân thật.
 */
function drawCharFrame(
  ctx: CanvasRenderingContext2D,
  dir: Direction,
  legSwing: number,
  bobY: number,
  armRaise: boolean,
  p: CharacterPalette
): void {
  const cx = 16;
  const footY = 40;

  // Bóng dưới chân
  drawShadowEllipse(ctx, cx, footY + 1, 8, 3);

  const by = bobY;

  // Chân / giày
  const leftLegOff = dir === 'left' || dir === 'right' ? legSwing * 2 : legSwing;
  const rightLegOff = -leftLegOff;

  // Quần lụa + giày vải
  px(ctx, cx - 5 + (dir === 'left' || dir === 'right' ? leftLegOff : 0), footY - 8 + by + (dir === 'down' || dir === 'up' ? Math.max(0, leftLegOff) : 0), 4, 7, p.pants);
  px(ctx, cx - 5 + (dir === 'left' || dir === 'right' ? leftLegOff : 0), footY - 2 + by + (dir === 'down' || dir === 'up' ? Math.max(0, leftLegOff) : 0), 4, 3, PAL.ink);
  px(ctx, cx + 1 + (dir === 'left' || dir === 'right' ? rightLegOff : 0), footY - 8 + by + (dir === 'down' || dir === 'up' ? Math.max(0, rightLegOff) : 0), 4, 7, p.pants);
  px(ctx, cx + 1 + (dir === 'left' || dir === 'right' ? rightLegOff : 0), footY - 2 + by + (dir === 'down' || dir === 'up' ? Math.max(0, rightLegOff) : 0), 4, 3, PAL.ink);

  // Tà áo dài Tết (viền ink -> bóng -> thân -> highlight -> viền vàng)
  px(ctx, cx - 7, 23 + by, 14, 12, PAL.ink);
  px(ctx, cx - 6, 24 + by, 12, 10, p.robeMid);
  px(ctx, cx - 6, 24 + by, 4, 9, p.robeLight);
  px(ctx, cx + 3, 24 + by, 3, 10, p.robeDark);

  // Viền vàng gấu áo & dải giữa áo Tết
  px(ctx, cx - 6, 33 + by, 12, 1, p.trim);
  if (dir === 'down') {
    px(ctx, cx - 1, 24 + by, 2, 9, p.trim);
    px(ctx, cx - 3, 27 + by, 2, 1, p.trim);
    px(ctx, cx + 1, 27 + by, 2, 1, p.trim);
    px(ctx, cx - 5, 23 + by, 10, 2, p.trim);
  }
  if (p.apron && dir !== 'up') {
    px(ctx, cx - 4, 26 + by, 8, 8, p.apron);
    px(ctx, cx - 4, 26 + by, 8, 1, PAL.ink);
  }

  // Tay (vung ngược nhịp chân hoặc giơ tương tác)
  const lArmY = armRaise ? 19 + by : 24 + by - legSwing;
  const rArmY = armRaise ? 18 + by : 24 + by + legSwing;
  if (dir === 'left') {
    px(ctx, cx - 3, rArmY, 4, 7, PAL.ink);
    px(ctx, cx - 2, rArmY + 1, 2, 5, p.robeLight);
    px(ctx, cx - 2, rArmY + 5, 2, 2, p.skin);
  } else if (dir === 'right') {
    px(ctx, cx - 1, lArmY, 4, 7, PAL.ink);
    px(ctx, cx, lArmY + 1, 2, 5, p.robeLight);
    px(ctx, cx, lArmY + 5, 2, 2, p.skin);
  } else {
    px(ctx, cx - 9, lArmY, 3, 7, PAL.ink);
    px(ctx, cx - 8, lArmY + 1, 2, 5, p.robeLight);
    px(ctx, cx - 8, lArmY + 5, 2, 2, p.skin);
    px(ctx, cx + 6, rArmY, 3, 7, PAL.ink);
    px(ctx, cx + 6, rArmY + 1, 2, 5, p.robeDark);
    px(ctx, cx + 6, rArmY + 5, 2, 2, p.skin);
  }

  // Cổ
  px(ctx, cx - 2, 21 + by, 4, 3, p.skin);

  // Đầu (chibi cân đối, viền ink gọn)
  px(ctx, cx - 8, 8 + by, 16, 14, PAL.ink);
  if (dir === 'up') {
    px(ctx, cx - 7, 9 + by, 14, 12, p.hair);
    px(ctx, cx - 5, 10 + by, 10, 4, p.hairHi);
  } else {
    px(ctx, cx - 7, 9 + by, 14, 12, p.skin);
    // Má hồng nhẹ
    if (dir === 'down') {
      px(ctx, cx - 5, 18 + by, 2, 1, '#ee9b96');
      px(ctx, cx + 3, 18 + by, 2, 1, '#ee9b96');
      // Mắt pixel có điểm sáng
      px(ctx, cx - 4, 15 + by, 2, 3, PAL.ink);
      px(ctx, cx - 4, 15 + by, 1, 1, '#ffffff');
      px(ctx, cx + 2, 15 + by, 2, 3, PAL.ink);
      px(ctx, cx + 2, 15 + by, 1, 1, '#ffffff');
      // Miệng mỉm cười
      px(ctx, cx - 1, 19 + by, 2, 1, '#a95854');
    } else if (dir === 'left') {
      px(ctx, cx - 5, 15 + by, 2, 3, PAL.ink);
      px(ctx, cx - 5, 15 + by, 1, 1, '#ffffff');
      px(ctx, cx - 6, 18 + by, 2, 1, '#ee9b96');
    } else {
      px(ctx, cx + 3, 15 + by, 2, 3, PAL.ink);
      px(ctx, cx + 4, 15 + by, 1, 1, '#ffffff');
      px(ctx, cx + 4, 18 + by, 2, 1, '#ee9b96');
    }

    // Râu cho ông đồ
    if (p.beard && dir !== 'up') {
      px(ctx, cx - 2, 20 + by, 4, 4, '#f1ede4');
      px(ctx, cx - 1, 24 + by, 2, 2, '#d8d2c6');
    }
  }

  // Tóc / phụ kiện đầu
  if (p.hat !== 'monk') {
    if (dir === 'down') {
      px(ctx, cx - 8, 6 + by, 16, 6, PAL.ink);
      px(ctx, cx - 7, 7 + by, 14, 5, p.hair);
      px(ctx, cx - 5, 8 + by, 8, 2, p.hairHi);
      // Tóc mai
      px(ctx, cx - 7, 11 + by, 2, 7, p.hair);
      px(ctx, cx + 5, 11 + by, 2, 7, p.hair);
    } else if (dir === 'up') {
      px(ctx, cx - 8, 6 + by, 16, 8, PAL.ink);
      px(ctx, cx - 7, 7 + by, 14, 10, p.hair);
      px(ctx, cx - 5, 8 + by, 9, 2, p.hairHi);
    } else if (dir === 'left') {
      px(ctx, cx - 7, 6 + by, 15, 6, PAL.ink);
      px(ctx, cx - 6, 7 + by, 13, 5, p.hair);
      px(ctx, cx + 1, 11 + by, 6, 9, p.hair);
      // Đuôi tóc buộc cao phía sau
      px(ctx, cx + 7, 10 + by, 4, 7, PAL.ink);
      px(ctx, cx + 8, 11 + by, 2, 5, p.hair);
    } else {
      px(ctx, cx - 8, 6 + by, 15, 6, PAL.ink);
      px(ctx, cx - 7, 7 + by, 13, 5, p.hair);
      px(ctx, cx - 7, 11 + by, 6, 9, p.hair);
      px(ctx, cx - 11, 10 + by, 4, 7, PAL.ink);
      px(ctx, cx - 10, 11 + by, 2, 5, p.hair);
    }
  } else {
    px(ctx, cx - 4, 9 + by, 6, 2, '#f9dfc8');
  }

  // Các loại mũ/khăn truyền thống Việt Nam
  if (p.hat === 'headband') {
    px(ctx, cx - 5, 8 + by, 10, 2, PAL.redBright);
    px(ctx, cx - 1, 8 + by, 2, 2, PAL.goldBright);
    if (dir === 'up' || dir === 'down') {
      // Búi tóc/đuôi ngựa buộc dây đỏ giống nhân vật concept
      px(ctx, cx + 6, 8 + by, 4, 6, PAL.ink);
      px(ctx, cx + 7, 9 + by, 2, 4, p.hair);
      px(ctx, cx + 6, 9 + by, 1, 2, PAL.redBright);
    }
  } else if (p.hat === 'khan_xep') {
    px(ctx, cx - 8, 4 + by, 16, 6, PAL.ink);
    px(ctx, cx - 7, 5 + by, 14, 4, '#2f2933');
    px(ctx, cx - 7, 6 + by, 14, 1, '#584e5e');
    px(ctx, cx - 7, 8 + by, 14, 1, PAL.goldMid);
  } else if (p.hat === 'khan_mo_qua') {
    px(ctx, cx - 8, 5 + by, 16, 4, '#2d2326');
    px(ctx, cx - 3, 4 + by, 6, 2, '#4a3a3f');
  } else if (p.hat === 'non_la') {
    ctx.beginPath();
    ctx.moveTo(cx, 0 + by);
    ctx.lineTo(cx + 12, 10 + by);
    ctx.lineTo(cx - 12, 10 + by);
    ctx.closePath();
    ctx.fillStyle = '#ebd498';
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
    px(ctx, cx - 8, 7 + by, 16, 1, '#c7a967');
  }
}

function registerCharSheet(scene: Phaser.Scene, key: string, pal: CharacterPalette): void {
  const dirs: Direction[] = ['down', 'up', 'left', 'right'];
  const frameW = 32;
  const frameH = 44;

  dirs.forEach((dir) => {
    // 2 idle frames
    [0, 1].forEach((i) => {
      const s = createSurface(frameW, frameH);
      drawCharFrame(s.ctx, dir, 0, i === 1 ? 1 : 0, false, pal);
      scene.textures.addCanvas(`${key}_${dir}_idle_${i}`, s.canvas);
    });
    // 4 walk frames
    const walkSwing = [0, 1, 0, -1];
    walkSwing.forEach((sw, i) => {
      const s = createSurface(frameW, frameH);
      drawCharFrame(s.ctx, dir, sw, i % 2 === 1 ? -1 : 0, false, pal);
      scene.textures.addCanvas(`${key}_${dir}_walk_${i}`, s.canvas);
    });
    // 4 run frames
    walkSwing.forEach((sw, i) => {
      const s = createSurface(frameW, frameH);
      drawCharFrame(s.ctx, dir, sw * 2, i % 2 === 1 ? -2 : 0, false, pal);
      scene.textures.addCanvas(`${key}_${dir}_run_${i}`, s.canvas);
    });
    // interact & celebrate
    const si = createSurface(frameW, frameH);
    drawCharFrame(si.ctx, dir, 0, 1, true, pal);
    scene.textures.addCanvas(`${key}_${dir}_interact`, si.canvas);

    const sc = createSurface(frameW, frameH);
    drawCharFrame(sc.ctx, dir, 0, -3, true, pal);
    scene.textures.addCanvas(`${key}_${dir}_celebrate`, sc.canvas);
  });
}

export function registerAllCharacters(scene: Phaser.Scene): void {
  registerCharSheet(scene, 'hero', HERO_PAL);
  Object.entries(NPC_PALETTES).forEach(([key, pal]) => {
    registerCharSheet(scene, key, pal);
  });
}