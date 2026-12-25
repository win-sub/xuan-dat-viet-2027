import Phaser from 'phaser';
import { INTERIORS, NPCS } from '../../data/worldData';
import type { BuildingId, Direction, NPCDef, NearbyPrompt, VirtualInput } from '../../types/game';
import { festivalAudio } from '../audio';
import { clamp, depthOf, distGrid, gridToWorld } from '../iso';
import { registerAllCharacters } from '../pixelArt/sprites';
import { registerAllBuildingsAndProps, registerAllTiles } from '../pixelArt/tilesAndProps';

export interface InteriorCallbacks {
  onNearbyChange: (prompt: NearbyPrompt | null) => void;
  onOpenStation: (id: BuildingId) => void;
  onTalkNPC: (npc: NPCDef) => void;
  onExitInterior: () => void;
}

/**
 * Không gian nội thất cắt lớp 2.5D Isometric thật sự cho từng công trình.
 * Người chơi bước vào vẫn điều khiển nhân vật đi lại, nói chuyện NPC,
 * lại gần bàn/kệ/lư hương nhấn [E] để dùng chức năng hoặc ra thảm cửa về phố.
 */
export class InteriorScene extends Phaser.Scene {
  private buildingId: Exclude<BuildingId, 'cho_hoa'>;
  private callbacks: InteriorCallbacks;
  private solidTiles = new Set<string>();
  private originX = 0;
  private originY = 120;

  private player!: Phaser.GameObjects.Sprite;
  private playerGx = 4;
  private playerGy = 6;
  private playerDir: Direction = 'up';
  private animClock = 0;
  private stepTimer = 0;
  private frozen = false;
  private virtualInput: VirtualInput = { dx: 0, dy: 0, run: false };
  private nearbyPrompt: NearbyPrompt | null = null;
  private promptMarker!: Phaser.GameObjects.Container;
  private promptText!: Phaser.GameObjects.Text;
  private npcSprites: Array<{ npc: NPCDef; sprite: Phaser.GameObjects.Sprite }> = [];
  private smokeParticles: Array<{ obj: Phaser.GameObjects.Arc; startY: number; phase: number }> = [];

  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };

  constructor(buildingId: Exclude<BuildingId, 'cho_hoa'>, callbacks: InteriorCallbacks) {
    super({ key: 'InteriorScene' });
    this.buildingId = buildingId;
    this.callbacks = callbacks;
  }

  public setFrozen(frozen: boolean): void {
    this.frozen = frozen;
  }

  public setVirtualInput(input: VirtualInput): void {
    this.virtualInput = input;
  }

  public triggerInteract(): void {
    if (this.frozen || !this.nearbyPrompt) return;
    festivalAudio.playInteract();

    if (this.nearbyPrompt.kind === 'exit') {
      festivalAudio.playDoor();
      this.cameras.main.fadeOut(200, 26, 14, 16);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.callbacks.onExitInterior();
      });
      return;
    }

    if (this.nearbyPrompt.kind === 'npc') {
      const npc = NPCS.find((n) => n.id === this.nearbyPrompt!.targetId);
      if (npc) this.callbacks.onTalkNPC(npc);
      return;
    }

    if (this.nearbyPrompt.kind === 'station') {
      this.callbacks.onOpenStation(this.nearbyPrompt.targetId as BuildingId);
    }
  }

  public preload(): void {
    if (!this.textures.exists('tile_wood_floor')) {
      registerAllTiles(this);
      registerAllCharacters(this);
      registerAllBuildingsAndProps(this);
    }
  }

  public create(): void {
    const cfg = INTERIORS[this.buildingId];
    this.cameras.main.setBackgroundColor('#1e1418');
    this.solidTiles.clear();
    this.npcSprites = [];
    this.smokeParticles = [];
    this.playerGx = cfg.spawnX;
    this.playerGy = cfg.spawnY;

    const wallH = 92;

    // 1. Sàn cắt lớp isometric
    for (let y = 1; y <= cfg.size; y++) {
      for (let x = 1; x <= cfg.size; x++) {
        const pt = gridToWorld(x, y, this.originX, this.originY);
        const tile = this.add.image(pt.x, pt.y, cfg.floorTile);
        tile.setOrigin(0.5, 0.5);
        tile.setDepth(depthOf(x, y, -40));
      }
    }

    // 2. Hai bức tường hậu cảnh cắt lớp (đặc trưng nội thất isometric)
    const wallGraphics = this.add.graphics();
    wallGraphics.setDepth(-9999);
    for (let x = 1; x <= cfg.size; x++) {
      const p1 = gridToWorld(x - 0.5, 0.5, this.originX, this.originY);
      const p2 = gridToWorld(x + 0.5, 0.5, this.originX, this.originY);
      wallGraphics.fillStyle(Phaser.Display.Color.HexStringToColor(cfg.wallLeft).color, 1);
      wallGraphics.lineStyle(2, 0x3b2218, 1);
      wallGraphics.beginPath();
      wallGraphics.moveTo(p1.x, p1.y);
      wallGraphics.lineTo(p2.x, p2.y);
      wallGraphics.lineTo(p2.x, p2.y - wallH);
      wallGraphics.lineTo(p1.x, p1.y - wallH);
      wallGraphics.closePath();
      wallGraphics.fillPath();
      wallGraphics.strokePath();
    }

    for (let y = 1; y <= cfg.size; y++) {
      const p1 = gridToWorld(0.5, y - 0.5, this.originX, this.originY);
      const p2 = gridToWorld(0.5, y + 0.5, this.originX, this.originY);
      wallGraphics.fillStyle(Phaser.Display.Color.HexStringToColor(cfg.wallRight).color, 1);
      wallGraphics.lineStyle(2, 0x3b2218, 1);
      wallGraphics.beginPath();
      wallGraphics.moveTo(p1.x, p1.y);
      wallGraphics.lineTo(p2.x, p2.y);
      wallGraphics.lineTo(p2.x, p2.y - wallH);
      wallGraphics.lineTo(p1.x, p1.y - wallH);
      wallGraphics.closePath();
      wallGraphics.fillPath();
      wallGraphics.strokePath();
    }

    // 3. Nội thất chuyên biệt từng căn nhà
    cfg.furniture.forEach((f) => {
      const pt = gridToWorld(f.gx, f.gy, this.originX, this.originY);
      const img = this.add.image(pt.x, pt.y + 8, f.key);
      img.setOrigin(0.5, 0.85);
      img.setDepth(depthOf(f.gx, f.gy, f.solid ? 4 : -12));
      if (f.solid) {
        this.solidTiles.add(`${Math.round(f.gx)},${Math.round(f.gy)}`);
      }
      // Khói hương hoặc khói nồi bánh chưng bốc lên sinh động
      if (f.key === 'furn_pot_banh' || f.key === 'furn_altar_chua') {
        for (let i = 0; i < 6; i++) {
          const arc = this.add.circle(pt.x + Phaser.Math.Between(-8, 8), pt.y - 38, 5, 0xf2ece1, 0.35);
          arc.setDepth(depthOf(f.gx, f.gy, 22));
          this.smokeParticles.push({ obj: arc, startY: pt.y - 38, phase: i * 0.7 });
        }
      }
    });

    // Vòng sáng chỉ dẫn các điểm tương tác bên trong nhà
    cfg.hotspots.forEach((hs) => {
      const pt = gridToWorld(hs.gx, hs.gy, this.originX, this.originY);
      const ringColor = hs.type === 'exit' ? 0xf2644b : 0xffdf72;
      const ring = this.add.ellipse(pt.x, pt.y, 40, 20, ringColor, 0.25);
      ring.setDepth(depthOf(hs.gx, hs.gy, -10));
      this.tweens.add({
        targets: ring,
        alpha: { from: 0.14, to: 0.45 },
        scaleX: { from: 0.9, to: 1.1 },
        scaleY: { from: 0.9, to: 1.1 },
        duration: 1100,
        yoyo: true,
        repeat: -1
      });
    });

    // 4. NPC chủ nhà đứng đón
    NPCS.filter((n) => n.location === this.buildingId).forEach((npc) => {
      const pt = gridToWorld(npc.gx, npc.gy, this.originX, this.originY);
      const sp = this.add.sprite(pt.x, pt.y + 6, `${npc.spriteKey}_${npc.facing}_idle_0`);
      sp.setOrigin(0.5, 0.88);
      sp.setDepth(depthOf(npc.gx, npc.gy, 8));
      this.npcSprites.push({ npc, sprite: sp });
    });

    // 5. Nhân vật chính
    const startPt = gridToWorld(this.playerGx, this.playerGy, this.originX, this.originY);
    this.player = this.add.sprite(startPt.x, startPt.y + 6, `hero_${this.playerDir}_idle_0`);
    this.player.setOrigin(0.5, 0.88);
    this.player.setDepth(depthOf(this.playerGx, this.playerGy, 12));

    // Tiêu đề không gian
    const roomTitle = this.add.text(0, 62, cfg.title, {
      fontFamily: 'Be Vietnam Pro, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffe8a3',
      backgroundColor: '#3a1618cc',
      padding: { x: 14, y: 5 }
    }).setOrigin(0.5, 0.5).setDepth(50000);
    roomTitle.setShadow(0, 2, '#1d0b0c', 2);

    // Marker [E]
    const bg = this.add.rectangle(0, 0, 120, 26, 0x2b1214, 0.94).setStrokeStyle(1.5, 0xf2c14e);
    this.promptText = this.add.text(0, 0, '[E] Tương tác', {
      fontFamily: 'Be Vietnam Pro, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffe89c'
    }).setOrigin(0.5, 0.5);
    this.promptMarker = this.add.container(0, 0, [bg, this.promptText]);
    this.promptMarker.setDepth(99999);
    this.promptMarker.setVisible(false);

    // Camera căn trọn căn phòng ấm cúng
    this.cameras.main.centerOn(0, 240);
    this.cameras.main.setZoom(this.scale.width < 640 ? 0.95 : 1.38);
    this.cameras.main.fadeIn(240, 26, 14, 16);

    if (this.input.keyboard) {
      this.keys = {
        W: this.input.keyboard.addKey('W'),
        A: this.input.keyboard.addKey('A'),
        S: this.input.keyboard.addKey('S'),
        D: this.input.keyboard.addKey('D'),
        UP: this.input.keyboard.addKey('UP'),
        DOWN: this.input.keyboard.addKey('DOWN'),
        LEFT: this.input.keyboard.addKey('LEFT'),
        RIGHT: this.input.keyboard.addKey('RIGHT'),
        SHIFT: this.input.keyboard.addKey('SHIFT'),
        E: this.input.keyboard.addKey('E')
      };
      this.keys.E.on('down', () => this.triggerInteract());
    }
  }

  public update(_time: number, delta: number): void {
    const cfg = INTERIORS[this.buildingId];
    const dt = Math.min(delta / 1000, 0.05);
    this.animClock += dt;

    // Khói bốc lên
    for (const sm of this.smokeParticles) {
      const t = (this.animClock * 0.48 + sm.phase) % 1;
      sm.obj.y = sm.startY - t * 44;
      sm.obj.alpha = (1 - t) * 0.34;
      sm.obj.scale = 0.7 + t * 1.1;
    }

    for (const item of this.npcSprites) {
      const f = Math.floor(this.animClock * 1.8) % 2;
      item.sprite.setTexture(`${item.npc.spriteKey}_${item.npc.facing}_idle_${f}`);
    }

    if (this.frozen) {
      const f = Math.floor(this.animClock * 2.2) % 2;
      this.player.setTexture(`hero_${this.playerDir}_idle_${f}`);
      return;
    }

    let sx = this.virtualInput.dx;
    let sy = this.virtualInput.dy;
    if (this.keys) {
      if (this.keys.A.isDown || this.keys.LEFT.isDown) sx -= 1;
      if (this.keys.D.isDown || this.keys.RIGHT.isDown) sx += 1;
      if (this.keys.W.isDown || this.keys.UP.isDown) sy -= 1;
      if (this.keys.S.isDown || this.keys.DOWN.isDown) sy += 1;
    }

    const moving = Math.hypot(sx, sy) > 0.08;
    const isRunning = this.virtualInput.run || (this.keys?.SHIFT.isDown ?? false);

    if (moving) {
      const len = Math.hypot(sx, sy);
      sx /= len;
      sy /= len;
      this.playerDir = Math.abs(sx) >= Math.abs(sy) ? (sx < 0 ? 'left' : 'right') : sy < 0 ? 'up' : 'down';

      const isoDx = sx + sy;
      const isoDy = sy - sx;
      const nLen = Math.hypot(isoDx, isoDy) || 1;
      const speed = isRunning ? 4.4 : 2.8;
      const nextGx = clamp(this.playerGx + (isoDx / nLen) * speed * dt, 1.3, cfg.size - 0.3);
      const nextGy = clamp(this.playerGy + (isoDy / nLen) * speed * dt, 1.5, cfg.size - 0.2);

      if (!this.solidTiles.has(`${Math.round(nextGx)},${Math.round(this.playerGy)}`)) this.playerGx = nextGx;
      if (!this.solidTiles.has(`${Math.round(this.playerGx)},${Math.round(nextGy)}`)) this.playerGy = nextGy;

      const f = Math.floor(this.animClock * (isRunning ? 9 : 6.4)) % 4;
      this.player.setTexture(`hero_${this.playerDir}_${isRunning ? 'run' : 'walk'}_${f}`);
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.34;
        festivalAudio.playStep('wood');
      }
    } else {
      const f = Math.floor(this.animClock * 2) % 2;
      this.player.setTexture(`hero_${this.playerDir}_idle_${f}`);
    }

    const pt = gridToWorld(this.playerGx, this.playerGy, this.originX, this.originY);
    this.player.setPosition(pt.x, pt.y + 6);
    this.player.setDepth(depthOf(this.playerGx, this.playerGy, 12));

    let bestPrompt: NearbyPrompt | null = null;
    let bestDist = 1.75;

    for (const hs of cfg.hotspots) {
      const d = distGrid(this.playerGx, this.playerGy, hs.gx, hs.gy);
      if (d < bestDist) {
        bestDist = d;
        bestPrompt = {
          kind: hs.type === 'exit' ? 'exit' : 'station',
          targetId: hs.stationId || 'exit',
          label: hs.label
        };
      }
    }
    for (const npc of NPCS.filter((n) => n.location === this.buildingId)) {
      const d = distGrid(this.playerGx, this.playerGy, npc.gx, npc.gy);
      if (d < bestDist) {
        bestDist = d;
        bestPrompt = {
          kind: 'npc',
          targetId: npc.id,
          label: `Nói chuyện: ${npc.name}`
        };
      }
    }

    if (
      bestPrompt?.targetId !== this.nearbyPrompt?.targetId ||
      bestPrompt?.kind !== this.nearbyPrompt?.kind
    ) {
      this.nearbyPrompt = bestPrompt;
      this.callbacks.onNearbyChange(bestPrompt);
    }

    if (bestPrompt) {
      this.promptMarker.setVisible(true);
      this.promptText.setText(`[E] ${bestPrompt.label}`);
      const bg = this.promptMarker.getAt(0) as Phaser.GameObjects.Rectangle;
      bg.setSize(this.promptText.width + 20, 26);
      this.promptMarker.setPosition(pt.x, pt.y - 54 + Math.sin(this.animClock * 4) * 2.2);
    } else {
      this.promptMarker.setVisible(false);
    }
  }
}