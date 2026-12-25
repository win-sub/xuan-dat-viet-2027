import Phaser from 'phaser';
import { BUILDINGS, CITY_PROPS, CITY_SIZE, NPCS, buildCityGrid } from '../../data/worldData';
import type { BuildingId, Direction, NPCDef, NearbyPrompt, TileKind, VirtualInput } from '../../types/game';
import { festivalAudio } from '../audio';
import { clamp, depthOf, distGrid, gridToWorld } from '../iso';
import { registerAllCharacters } from '../pixelArt/sprites';
import { registerAllBuildingsAndProps, registerAllTiles } from '../pixelArt/tilesAndProps';

export interface CityCallbacks {
  onNearbyChange: (prompt: NearbyPrompt | null) => void;
  onEnterBuilding: (id: BuildingId) => void;
  onOpenStationDirect: (id: BuildingId) => void;
  onTalkNPC: (npc: NPCDef) => void;
  onPositionUpdate: (gx: number, gy: number) => void;
}

export class CityScene extends Phaser.Scene {
  private callbacks: CityCallbacks;
  private grid: TileKind[][] = [];
  private solidTiles = new Set<string>();
  private originX = 0;
  private originY = 120;

  private player!: Phaser.GameObjects.Sprite;
  private playerGx = 10.5;
  private playerGy = 18.2;
  private playerDir: Direction = 'up';
  private animClock = 0;
  private stepTimer = 0;
  private frozen = false;
  private activeQuality: 'high' | 'medium' | 'low' = 'high';
  private reduceMotion = false;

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
  private virtualInput: VirtualInput = { dx: 0, dy: 0, run: false };
  private nearbyPrompt: NearbyPrompt | null = null;
  private promptMarker!: Phaser.GameObjects.Container;
  private promptText!: Phaser.GameObjects.Text;
  private buildingSprites: Array<{ sprite: Phaser.GameObjects.Image; gx: number; gy: number }> = [];
  private petals: Array<{ obj: Phaser.GameObjects.Rectangle; vx: number; vy: number; baseAlpha: number }> = [];
  private npcSprites: Array<{ npc: NPCDef; sprite: Phaser.GameObjects.Sprite; phase: number }> = [];

  constructor(callbacks: CityCallbacks, startPos?: { gx: number; gy: number }) {
    super({ key: 'CityScene' });
    this.callbacks = callbacks;
    if (startPos) {
      this.playerGx = startPos.gx;
      this.playerGy = startPos.gy;
    }
  }

  public setFrozen(frozen: boolean): void {
    this.frozen = frozen;
  }

  public setVirtualInput(input: VirtualInput): void {
    this.virtualInput = input;
  }

  public setGraphics(quality: 'high' | 'medium' | 'low', reduceMotion: boolean): void {
    this.activeQuality = quality;
    this.reduceMotion = reduceMotion;
    const cap = reduceMotion ? 0 : quality === 'high' ? 32 : quality === 'medium' ? 16 : 6;
    this.petals.forEach((p, idx) => p.obj.setVisible(idx < cap));
  }

  public teleportTo(gx: number, gy: number): void {
    this.playerGx = gx;
    this.playerGy = gy;
    const pt = gridToWorld(this.playerGx, this.playerGy, this.originX, this.originY);
    this.player.setPosition(pt.x, pt.y);
    this.player.setDepth(depthOf(this.playerGx, this.playerGy, 12));
  }

  public triggerInteract(): void {
    if (this.frozen) return;
    if (!this.nearbyPrompt) return;
    festivalAudio.playInteract();

    if (this.nearbyPrompt.kind === 'npc') {
      const npc = NPCS.find((n) => n.id === this.nearbyPrompt!.targetId);
      if (npc) this.callbacks.onTalkNPC(npc);
      return;
    }
    if (this.nearbyPrompt.kind === 'building') {
      const id = this.nearbyPrompt.targetId as BuildingId;
      const bld = BUILDINGS.find((b) => b.id === id);
      if (!bld) return;
      if (bld.hasInterior) {
        festivalAudio.playDoor();
        this.cameras.main.fadeOut(220, 26, 14, 16);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.callbacks.onEnterBuilding(id);
        });
      } else {
        this.callbacks.onOpenStationDirect(id);
      }
    }
  }

  public preload(): void {
    if (!this.textures.exists('tile_grass')) {
      registerAllTiles(this);
      registerAllCharacters(this);
      registerAllBuildingsAndProps(this);
    }
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#231820');
    this.grid = buildCityGrid();
    this.solidTiles.clear();
    this.buildingSprites = [];
    this.npcSprites = [];
    this.petals = [];

    // 1. Vẽ nền gạch/đá/đường/nước isometric
    for (let y = 0; y < CITY_SIZE; y++) {
      for (let x = 0; x < CITY_SIZE; x++) {
        const kind = this.grid[y][x];
        const pt = gridToWorld(x, y, this.originX, this.originY);
        const img = this.add.image(pt.x, pt.y, `tile_${kind}`);
        img.setOrigin(0.5, 0.5);
        img.setDepth(depthOf(x, y, -50));

        if (kind === 'water') {
          this.solidTiles.add(`${x},${y}`);
        }
      }
    }

    // 2. Đặt các công trình chính có cửa vào & vùng va chạm thực
    BUILDINGS.forEach((b) => {
      const centerX = b.gx + b.w / 2 - 0.5;
      const centerY = b.gy + b.h / 2 - 0.5;
      const pt = gridToWorld(centerX, centerY, this.originX, this.originY);
      const sprite = this.add.image(pt.x, pt.y + 18, b.textureKey);
      sprite.setOrigin(0.5, 0.86);
      sprite.setDepth(depthOf(centerX, centerY, 5));
      this.buildingSprites.push({ sprite, gx: centerX, gy: centerY });

      // Mark solid footprint (chừa lại cửa vào doorX, doorY)
      for (let yy = b.gy; yy < b.gy + b.h; yy++) {
        for (let xx = b.gx; xx < b.gx + b.w; xx++) {
          this.solidTiles.add(`${xx},${yy}`);
        }
      }

      // Bảng tên công trình tinh tế + vòng sáng trước cửa
      const doorPt = gridToWorld(b.doorX, b.doorY, this.originX, this.originY);
      const glow = this.add.ellipse(doorPt.x, doorPt.y, 44, 22, 0xffd56a, 0.24);
      glow.setDepth(depthOf(b.doorX, b.doorY, -10));
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.14, to: 0.44 },
        scaleX: { from: 0.92, to: 1.08 },
        scaleY: { from: 0.92, to: 1.08 },
        duration: 1200,
        yoyo: true,
        repeat: -1
      });

      const sign = this.add.text(pt.x, pt.y - 118, b.shortLabel, {
        fontFamily: 'Be Vietnam Pro, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fff5d8',
        backgroundColor: '#4c1b1bd9',
        padding: { x: 8, y: 3 }
      });
      sign.setOrigin(0.5, 0.5);
      sign.setDepth(depthOf(centerX, centerY, 40));
    });

    // 3. Đặt cây mai, đào, cổng làng, đèn lồng, hoa sen
    CITY_PROPS.forEach((p) => {
      const pt = gridToWorld(p.gx, p.gy, this.originX, this.originY);
      const img = this.add.image(pt.x, pt.y + 8, p.key);
      img.setOrigin(0.5, 0.88);
      if (p.scale) img.setScale(p.scale);
      img.setDepth(depthOf(p.gx, p.gy, p.key === 'prop_lotus' ? -20 : 2));
      if (p.solid) {
        this.solidTiles.add(`${Math.round(p.gx)},${Math.round(p.gy)}`);
      }
      if (p.key === 'prop_village_gate') {
        img.setDepth(depthOf(p.gx, p.gy, -15));
      }
    });

    // 4. Đặt NPC ngoài phố
    NPCS.filter((n) => n.location === 'city').forEach((npc, idx) => {
      const pt = gridToWorld(npc.gx, npc.gy, this.originX, this.originY);
      const sp = this.add.sprite(pt.x, pt.y + 6, `${npc.spriteKey}_${npc.facing}_idle_0`);
      sp.setOrigin(0.5, 0.88);
      sp.setDepth(depthOf(npc.gx, npc.gy, 6));
      this.npcSprites.push({ npc, sprite: sp, phase: idx * 1.4 });
    });

    // 5. Nhân vật chính
    const startPt = gridToWorld(this.playerGx, this.playerGy, this.originX, this.originY);
    this.player = this.add.sprite(startPt.x, startPt.y + 6, `hero_${this.playerDir}_idle_0`);
    this.player.setOrigin(0.5, 0.88);
    this.player.setDepth(depthOf(this.playerGx, this.playerGy, 12));

    // 6. Nhãn [E] nổi trên thế giới khi đứng gần cửa/NPC
    const bg = this.add.rectangle(0, 0, 120, 26, 0x2b1214, 0.92).setStrokeStyle(1.5, 0xf2c14e);
    this.promptText = this.add.text(0, 0, '[E] Tương tác', {
      fontFamily: 'Be Vietnam Pro, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffe89c'
    }).setOrigin(0.5, 0.5);
    this.promptMarker = this.add.container(0, 0, [bg, this.promptText]);
    this.promptMarker.setDepth(99999);
    this.promptMarker.setVisible(false);

    // 7. Hoa mai & hoa đào rơi theo gió Xuân
    for (let i = 0; i < 32; i++) {
      const color = i % 2 === 0 ? 0xffe26b : 0xf49ab6;
      const rx = Phaser.Math.Between(-560, 560);
      const ry = Phaser.Math.Between(0, 680);
      const rect = this.add.rectangle(rx, ry, 4, 4, color, 0.86);
      rect.setDepth(95000);
      this.petals.push({
        obj: rect,
        vx: -14 - Math.random() * 14,
        vy: 18 + Math.random() * 16,
        baseAlpha: 0.72 + Math.random() * 0.25
      });
    }

    // 8. Camera mượt có giới hạn bản đồ
    this.cameras.main.setZoom(this.scale.width < 640 ? 0.95 : 1.18);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setBounds(-780, -40, 1560, 820);
    this.cameras.main.fadeIn(260, 26, 14, 16);

    // 9. Bàn phím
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

    // Responsive zoom khi đổi kích thước màn hình
    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      this.cameras.main.setZoom(gameSize.width < 640 ? 0.95 : 1.18);
    });
  }

  private isWalkable(gx: number, gy: number): boolean {
    if (gx < 1 || gy < 1 || gx > CITY_SIZE - 2 || gy > CITY_SIZE - 2) return false;
    const rx = Math.round(gx);
    const ry = Math.round(gy);
    if (this.solidTiles.has(`${rx},${ry}`)) return false;
    return true;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animClock += dt;

    // Hoạt ảnh hoa rơi
    if (!this.reduceMotion) {
      for (const p of this.petals) {
        if (!p.obj.visible) continue;
        p.obj.x += p.vx * dt;
        p.obj.y += p.vy * dt;
        p.obj.rotation += dt * 2;
        if (p.obj.y > 760 || p.obj.x < -720) {
          p.obj.x = this.player.x + Phaser.Math.Between(-380, 480);
          p.obj.y = this.player.y - Phaser.Math.Between(200, 320);
        }
      }
    }

    // Thở idle cho NPC
    for (const item of this.npcSprites) {
      const f = Math.floor((this.animClock + item.phase) * 1.8) % 2;
      item.sprite.setTexture(`${item.npc.spriteKey}_${item.npc.facing}_idle_${f}`);
    }

    if (this.frozen) {
      const f = Math.floor(this.animClock * 2.2) % 2;
      this.player.setTexture(`hero_${this.playerDir}_idle_${f}`);
      return;
    }

    // Đọc hướng di chuyển theo màn hình (camera space -> iso grid space)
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

      // Xác định hướng nhìn nhân vật
      if (Math.abs(sx) >= Math.abs(sy)) {
        this.playerDir = sx < 0 ? 'left' : 'right';
      } else {
        this.playerDir = sy < 0 ? 'up' : 'down';
      }

      // Quy đổi vector màn hình sang vector lưới Isometric (slide theo tường mượt)
      const isoDx = sx + sy;
      const isoDy = sy - sx;
      const nLen = Math.hypot(isoDx, isoDy) || 1;
      const speed = isRunning ? 5.2 : 3.2;
      const nextGx = clamp(this.playerGx + (isoDx / nLen) * speed * dt, 1.1, CITY_SIZE - 2.1);
      const nextGy = clamp(this.playerGy + (isoDy / nLen) * speed * dt, 1.1, CITY_SIZE - 2.1);

      if (this.isWalkable(nextGx, this.playerGy)) this.playerGx = nextGx;
      if (this.isWalkable(this.playerGx, nextGy)) this.playerGy = nextGy;

      // Hoạt ảnh bước chân đồng bộ vận tốc
      const fRate = isRunning ? 10 : 6.8;
      const f = Math.floor(this.animClock * fRate) % 4;
      this.player.setTexture(`hero_${this.playerDir}_${isRunning ? 'run' : 'walk'}_${f}`);

      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = isRunning ? 0.24 : 0.36;
        const t = this.grid[Math.round(this.playerGy)]?.[Math.round(this.playerGx)];
        festivalAudio.playStep(t === 'bridge' ? 'wood' : 'stone');
      }

      this.callbacks.onPositionUpdate(this.playerGx, this.playerGy);
    } else {
      const f = Math.floor(this.animClock * 2.1) % 2;
      this.player.setTexture(`hero_${this.playerDir}_idle_${f}`);
    }

    const pt = gridToWorld(this.playerGx, this.playerGy, this.originX, this.originY);
    this.player.setPosition(pt.x, pt.y + 6);
    this.player.setDepth(depthOf(this.playerGx, this.playerGy, 12));

    // Làm mờ nhẹ mái nhà khi nhân vật đi khuất ngay phía sau
    for (const bs of this.buildingSprites) {
      const behind =
        this.playerGx + this.playerGy < bs.gx + bs.gy &&
        distGrid(this.playerGx, this.playerGy, bs.gx, bs.gy) < 2.8;
      bs.sprite.setAlpha(behind ? 0.62 : 1);
    }

    // Dò cửa công trình hoặc NPC gần nhất để hiện gợi ý [E]
    let bestPrompt: NearbyPrompt | null = null;
    let bestDist = 1.95;

    for (const b of BUILDINGS) {
      const d = distGrid(this.playerGx, this.playerGy, b.doorX, b.doorY);
      if (d < bestDist) {
        bestDist = d;
        bestPrompt = {
          kind: 'building',
          targetId: b.id,
          label: b.hasInterior ? `Vào ${b.shortLabel}` : `Xem ${b.shortLabel}`
        };
      }
    }

    for (const npc of NPCS.filter((n) => n.location === 'city')) {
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
      this.promptMarker.setPosition(pt.x, pt.y - 54 + Math.sin(this.animClock * 4) * 2.5);
    } else {
      this.promptMarker.setVisible(false);
    }
  }
}