export type Direction = 'down' | 'up' | 'left' | 'right';
export type PlayerAction = 'idle' | 'walk' | 'run' | 'interact' | 'celebrate';

export type BuildingId =
  | 'banh_chung'
  | 'ong_do'
  | 'li_xi'
  | 'quan_an'
  | 'chua'
  | 'cho_hoa';

export type SceneMode = 'city' | 'interior';
export type GraphicsQuality = 'high' | 'medium' | 'low';

export type TileKind =
  | 'grass'
  | 'stone'
  | 'road'
  | 'brick'
  | 'sand'
  | 'water'
  | 'bridge'
  | 'wood_floor'
  | 'temple_floor'
  | 'tile_red';

export interface BuildingDef {
  id: BuildingId;
  name: string;
  shortLabel: string;
  subtitle: string;
  /** Footprint in city grid tiles (origin = top-left corner of iso footprint) */
  gx: number;
  gy: number;
  w: number;
  h: number;
  /** Door tile right outside the building where player triggers [E] */
  doorX: number;
  doorY: number;
  /** Sprite texture key in Phaser */
  textureKey: string;
  /** Has dedicated isometric interior scene? */
  hasInterior: boolean;
  accentColor: string;
  description: string;
}

export interface DialogueOption {
  label: string;
  nextNode?: string;
  openStation?: BuildingId;
  action?: 'close';
}

export interface DialogueNode {
  id: string;
  speaker: string;
  role: string;
  text: string;
  options: DialogueOption[];
}

export interface NPCDef {
  id: string;
  name: string;
  role: string;
  spriteKey: string;
  location: 'city' | BuildingId;
  gx: number;
  gy: number;
  facing: Direction;
  dialogue: Record<string, DialogueNode>;
  startNode: string;
}

export interface StationHotspot {
  id: string;
  label: string;
  gx: number;
  gy: number;
  type: 'station' | 'exit' | 'npc';
  stationId?: BuildingId;
  npcId?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'food' | 'flower' | 'calligraphy' | 'envelope' | 'souvenir' | 'craft';
  description: string;
  quantity: number;
  accent: string;
}

export interface SavedCard {
  id: string;
  type: 'calligraphy' | 'lixi';
  title: string;
  recipient: string;
  message: string;
  meta: Record<string, string>;
  createdAt: string;
}

export interface QuestProgress {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardCoins: number;
  completed: boolean;
  claimed: boolean;
}

export interface GameSettings {
  audioEnabled: boolean;
  volume: number;
  quality: GraphicsQuality;
  reduceMotion: boolean;
}

export interface PlayerSaveData {
  displayName: string;
  coins: number;
  visitedBuildings: BuildingId[];
  inventory: InventoryItem[];
  savedCards: SavedCard[];
  favoriteDishes: string[];
  tetMenu: string[];
  bouquets: string[];
  quests: QuestProgress[];
  settings: GameSettings;
}

export interface NearbyPrompt {
  label: string;
  kind: 'building' | 'npc' | 'station' | 'exit';
  targetId: string;
}

export interface VirtualInput {
  dx: number;
  dy: number;
  run: boolean;
}