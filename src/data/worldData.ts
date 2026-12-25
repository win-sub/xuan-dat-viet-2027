import type { BuildingDef, BuildingId, InventoryItem, NPCDef, QuestProgress, StationHotspot, TileKind } from '../types/game';

export const CITY_SIZE = 22;

/** Danh sách công trình chính trong Khu Phố Mẫu Xuân Đinh Mùi 2027 */
export const BUILDINGS: BuildingDef[] = [
  {
    id: 'chua',
    name: 'Ngôi Chùa Đầu Xuân',
    shortLabel: 'Chùa',
    subtitle: 'Thanh tịnh & hái lộc đầu năm',
    gx: 9,
    gy: 2,
    w: 3,
    h: 2,
    doorX: 10,
    doorY: 5,
    textureKey: 'bld_chua',
    hasInterior: true,
    accentColor: '#f2b838',
    description: 'Thắp hương mô phỏng, nghe chuông đồng và nhận lời chúc đầu năm văn minh.'
  },
  {
    id: 'banh_chung',
    name: 'Tiệm Bánh Chưng',
    shortLabel: 'Bánh Chưng',
    subtitle: 'Tự tay gói & luộc bánh',
    gx: 3,
    gy: 6,
    w: 3,
    h: 2,
    doorX: 4,
    doorY: 9,
    textureKey: 'bld_banh_chung',
    hasInterior: true,
    accentColor: '#4c9c5e',
    description: 'Tìm hiểu nguyên liệu, tự gói bánh chưng vuông vức và canh lửa nồi luộc.'
  },
  {
    id: 'ong_do',
    name: 'Nhà Ông Đồ',
    shortLabel: 'Ông Đồ',
    subtitle: 'Xin chữ & xuất thiệp PNG',
    gx: 4,
    gy: 12,
    w: 3,
    h: 2,
    doorX: 5,
    doorY: 15,
    textureKey: 'bld_ong_do',
    hasInterior: true,
    accentColor: '#dc3a35',
    description: 'Chọn chữ đẹp, xem nét bút thư pháp động và tải thiệp chúc Tết PNG.'
  },
  {
    id: 'quan_an',
    name: 'Quán Ăn Tết',
    shortLabel: 'Quán Ăn',
    subtitle: 'Ẩm thực & lập thực đơn Tết',
    gx: 14,
    gy: 5,
    w: 3,
    h: 2,
    doorX: 15,
    doorY: 8,
    textureKey: 'bld_quan_an',
    hasInterior: true,
    accentColor: '#e07a3d',
    description: 'Khám phá ý nghĩa 6 món ăn cổ truyền và lập thực đơn ngày Tết cho gia đình.'
  },
  {
    id: 'li_xi',
    name: 'Cửa Hàng Lì Xì',
    shortLabel: 'Lì Xì',
    subtitle: 'Mở lộc & gửi link bạn bè',
    gx: 14,
    gy: 14,
    w: 3,
    h: 2,
    doorX: 15,
    doorY: 17,
    textureKey: 'bld_li_xi',
    hasInterior: true,
    accentColor: '#f24b46',
    description: 'Chọn bao lì xì Tết, mở lộc đầu xuân và tạo đường link chia sẻ lì xì.'
  },
  {
    id: 'cho_hoa',
    name: 'Chợ Hoa Tết',
    shortLabel: 'Chợ Hoa',
    subtitle: 'Mai, đào, quất & phối bó hoa',
    gx: 7,
    gy: 14,
    w: 2,
    h: 1,
    doorX: 8,
    doorY: 16,
    textureKey: 'prop_flower_stall',
    hasInterior: false,
    accentColor: '#eb86a6',
    description: 'Tìm hiểu ý nghĩa các loài hoa ngày Tết và tự tay phối một bó hoa rực rỡ.'
  }
];

/** Bố trí các cây & đồ trang trí ngoài trời */
export interface WorldProp {
  key: string;
  gx: number;
  gy: number;
  solid: boolean;
  scale?: number;
}

export const CITY_PROPS: WorldProp[] = [
  // Cổng làng đầu phố phía Nam
  { key: 'prop_village_gate', gx: 10.5, gy: 19.6, solid: false, scale: 1.05 },
  // Cây đại mai vàng trung tâm quảng trường
  { key: 'prop_mai_hero', gx: 10.5, gy: 10.5, solid: true, scale: 1.05 },
  // Nhà dân trang trí tạo chiều sâu khu phố
  { key: 'bld_house_deco', gx: 2.5, gy: 2.8, solid: true, scale: 0.9 },
  { key: 'bld_house_deco', gx: 17.5, gy: 2.8, solid: true, scale: 0.9 },
  { key: 'bld_house_deco', gx: 2.5, gy: 17.5, solid: true, scale: 0.85 },
  // Cây đào & mai xen kẽ quanh phố
  { key: 'prop_dao_tree', gx: 6.5, gy: 3.5, solid: true },
  { key: 'prop_mai_tree', gx: 13.5, gy: 3.2, solid: true },
  { key: 'prop_dao_tree', gx: 2.2, gy: 11.2, solid: true },
  { key: 'prop_mai_tree', gx: 19.2, gy: 9.2, solid: true },
  { key: 'prop_dao_tree', gx: 19.0, gy: 16.5, solid: true },
  { key: 'prop_mai_tree', gx: 6.5, gy: 18.2, solid: true },
  // Quất cảnh trước hiên & cổng
  { key: 'prop_kumquat', gx: 8.6, gy: 19.2, solid: true },
  { key: 'prop_kumquat', gx: 12.4, gy: 19.2, solid: true },
  { key: 'prop_kumquat', gx: 8.5, gy: 5.3, solid: false },
  { key: 'prop_kumquat', gx: 12.5, gy: 5.3, solid: false },
  // Cột đèn lồng dọc đường phố chính
  { key: 'prop_lantern_post', gx: 8.3, gy: 12.0, solid: true },
  { key: 'prop_lantern_post', gx: 12.8, gy: 12.0, solid: true },
  { key: 'prop_lantern_post', gx: 8.3, gy: 8.5, solid: true },
  { key: 'prop_lantern_post', gx: 12.8, gy: 8.5, solid: true },
  // Sạp hoa phụ ở chợ hoa
  { key: 'prop_flower_stall', gx: 6.6, gy: 14.5, solid: true, scale: 0.92 },
  // Hoa sen trong hồ phía Đông
  { key: 'prop_lotus', gx: 16.4, gy: 10.6, solid: false },
  { key: 'prop_lotus', gx: 17.8, gy: 11.4, solid: false },
  { key: 'prop_lotus', gx: 15.8, gy: 11.8, solid: false }
];

/** Sinh bản đồ lưới TileKind cho Khu Phố Mẫu 22x22 */
export function buildCityGrid(): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: CITY_SIZE }, () =>
    Array.from({ length: CITY_SIZE }, () => 'grass' as TileKind)
  );

  for (let y = 0; y < CITY_SIZE; y++) {
    for (let x = 0; x < CITY_SIZE; x++) {
      // Đường chính Bắc-Nam nối Cổng Làng -> Quảng Trường -> Sân Chùa
      if (x >= 9 && x <= 12 && y >= 4 && y <= 21) {
        grid[y][x] = 'road';
      }
      // Đường ngang Đông-Tây nối Tiệm Bánh Chưng -> Quảng Trường -> Quán Ăn
      if (y >= 9 && y <= 11 && x >= 2 && x <= 19) {
        grid[y][x] = 'road';
      }
      // Đường nhánh xuống Nhà Ông Đồ & Cửa Hàng Lì Xì
      if (y >= 15 && y <= 17 && x >= 3 && x <= 18) {
        grid[y][x] = 'road';
      }
      // Quảng trường trung tâm lát đá cổ
      if (x >= 8 && x <= 13 && y >= 8 && y <= 13) {
        grid[y][x] = 'stone';
      }
      // Sân chùa lát gạch đỏ Bát Tràng trang nghiêm
      if (x >= 8 && x <= 13 && y >= 1 && y <= 5) {
        grid[y][x] = 'brick';
      }
      // Sân trước Tiệm Bánh Chưng, Ông Đồ, Quán Ăn, Lì Xì
      if (x >= 3 && x <= 6 && y >= 8 && y <= 9) grid[y][x] = 'stone';
      if (x >= 4 && x <= 7 && y >= 14 && y <= 15) grid[y][x] = 'stone';
      if (x >= 14 && x <= 17 && y >= 7 && y <= 8) grid[y][x] = 'stone';
      if (x >= 14 && x <= 17 && y >= 16 && y <= 17) grid[y][x] = 'stone';

      // Hồ sen phía Đông & cầu gỗ
      if (x >= 15 && x <= 18 && y >= 10 && y <= 12) {
        grid[y][x] = 'water';
      }
      if (x >= 15 && x <= 18 && y === 11) {
        // Không đè hết nước, chừa lối đi cầu gỗ giữa hồ
        if (x === 16 || x === 17) grid[y][x] = 'bridge';
      }
    }
  }
  return grid;
}

/** Danh sách NPC trong phố và trong từng căn nhà */
export const NPCS: NPCDef[] = [
  {
    id: 'chu_bao_ve',
    name: 'Bác Ba Cổng Làng',
    role: 'Người gác xuân',
    spriteKey: 'npc_bao_ve',
    location: 'city',
    gx: 9,
    gy: 18,
    facing: 'right',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Bác Ba Cổng Làng',
        role: 'Người gác xuân',
        text: 'Chào mừng cháu về với Khu Phố Tết Xuân Đinh Mùi 2027! Cứ đi dọc đường đá giữa là gặp Quảng Trường Cây Mai, rẽ trái có Tiệm Bánh Chưng và Nhà Ông Đồ, rẽ phải có Quán Ăn Tết và Cửa Hàng Lì Xì nhé!',
        options: [
          { label: 'Cháu nên ghé đâu trước ạ?', nextNode: 'guide' },
          { label: 'Chúc bác năm mới an khang!', action: 'close' }
        ]
      },
      guide: {
        id: 'guide',
        speaker: 'Bác Ba Cổng Làng',
        role: 'Người gác xuân',
        text: 'Cháu thử nhấn [E] trước mỗi cánh cửa phát sáng để bước hẳn vào bên trong. Nếu muốn xem đường nhanh, bấm [M] để mở Bản đồ thành phố nha!',
        options: [{ label: 'Cháu cảm ơn bác!', action: 'close' }]
      }
    }
  },
  {
    id: 'co_hoa',
    name: 'Cô Út Chợ Hoa',
    role: 'Chủ sạp hoa Tết',
    spriteKey: 'npc_ban_hoa',
    location: 'city',
    gx: 8,
    gy: 15,
    facing: 'down',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Cô Út Chợ Hoa',
        role: 'Chủ sạp hoa Tết',
        text: 'Mai vàng phương Nam, đào hồng đất Bắc, cúc đại đóa sum vầy! Cháu muốn chọn hoa mang sắc xuân về nhà không?',
        options: [
          { label: 'Mở gian hàng phối bó hoa', openStation: 'cho_hoa' },
          { label: 'Cháu dạo thêm một chút ạ', action: 'close' }
        ]
      }
    }
  },
  {
    id: 'be_nam',
    name: 'Bé Nam',
    role: 'Trẻ em xem hội',
    spriteKey: 'npc_be_trai',
    location: 'city',
    gx: 12,
    gy: 13,
    facing: 'left',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Bé Nam',
        role: 'Trẻ em xem hội',
        text: 'Chị ơi năm nay quảng trường có cây mai vàng treo đèn lồng đỏ đẹp lắm! Em vừa xin được câu đối ở Nhà Ông Đồ xong đó!',
        options: [
          { label: 'Hay quá, năm mới vui vẻ nhé!', action: 'close' }
        ]
      }
    }
  },
  {
    id: 'co_lan_banh',
    name: 'Cô Lan Gói Bánh',
    role: 'Nghệ nhân bánh chưng',
    spriteKey: 'npc_banh_chung',
    location: 'banh_chung',
    gx: 3,
    gy: 3,
    facing: 'down',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Cô Lan Gói Bánh',
        role: 'Nghệ nhân bánh chưng',
        text: 'Mùi lá dong với gạo nếp thơm lừng rồi nè! Cháu lại bàn gỗ bên kia chọn nguyên liệu rồi cùng cô gói một chiếc bánh chưng vuông vức nhé!',
        options: [
          { label: 'Bắt đầu gói bánh chưng ngay', openStation: 'banh_chung' },
          { label: 'Cháu xem quanh tiệm một chút', action: 'close' }
        ]
      }
    }
  },
  {
    id: 'ong_do_minh',
    name: 'Ông Đồ Minh',
    role: 'Nhà thư pháp',
    spriteKey: 'npc_ong_do',
    location: 'ong_do',
    gx: 4,
    gy: 3,
    facing: 'down',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Ông Đồ Minh',
        role: 'Nhà thư pháp',
        text: 'Mỗi độ xuân về, mực tàu giấy đỏ lại gửi gắm ước vọng bình an. Cháu muốn xin chữ gì cho năm mới Đinh Mùi 2027?',
        options: [
          { label: 'Mời ông viết chữ đầu xuân', openStation: 'ong_do' },
          { label: 'Cháu xin phép ngắm câu đối ạ', action: 'close' }
        ]
      }
    }
  },
  {
    id: 'ba_bay_lixi',
    name: 'Bà Bảy Lì Xì',
    role: 'Chủ tiệm lì xì',
    spriteKey: 'npc_li_xi',
    location: 'li_xi',
    gx: 4,
    gy: 3,
    facing: 'down',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Bà Bảy Lì Xì',
        role: 'Chủ tiệm lì xì',
        text: 'Bao lì xì không nằm ở giá trị bên trong, mà ở lời chúc chân thành đầu năm. Vào mở một bao lấy hên hoặc làm lì xì điện tử gửi bạn bè nhé!',
        options: [
          { label: 'Xem bộ sưu tập bao lì xì', openStation: 'li_xi' },
          { label: 'Cháu cảm ơn bà!', action: 'close' }
        ]
      }
    }
  },
  {
    id: 'chu_tu_bep',
    name: 'Chú Tư Bếp Ấm',
    role: 'Chủ quán ăn Tết',
    spriteKey: 'npc_quan_an',
    location: 'quan_an',
    gx: 3,
    gy: 3,
    facing: 'down',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Chú Tư Bếp Ấm',
        role: 'Chủ quán ăn Tết',
        text: 'Mâm cơm Tết là chỗ cả nhà quây quần kể chuyện năm cũ. Cháu xem thực đơn 6 món cổ truyền và chọn món cho mâm cơm Tết gia đình nha!',
        options: [
          { label: 'Mở thực đơn & lập mâm cỗ', openStation: 'quan_an' },
          { label: 'Để cháu dạo thêm ạ', action: 'close' }
        ]
      }
    }
  },
  {
    id: 'su_thay_tam',
    name: 'Thầy Minh Tâm',
    role: 'Người trông chùa',
    spriteKey: 'npc_su_thay',
    location: 'chua',
    gx: 4,
    gy: 2,
    facing: 'down',
    startNode: 'root',
    dialogue: {
      root: {
        id: 'root',
        speaker: 'Thầy Minh Tâm',
        role: 'Người trông chùa',
        text: 'Nam mô A Di Đà Phật. Đầu xuân lên chùa cốt ở lòng an, tâm thiện và lời chúc lành cho mọi người. Con có thể thắp nén hương tâm và hái một lá lộc đầu năm.',
        options: [
          { label: 'Thắp hương & hái lộc đầu xuân', openStation: 'chua' },
          { label: 'Con xin kính lễ ạ', action: 'close' }
        ]
      }
    }
  }
];

/** Nội thất cắt lớp 2.5D isometric cho từng công trình */
export interface InteriorConfig {
  id: BuildingId;
  title: string;
  floorTile: 'tile_wood_floor' | 'tile_temple_floor' | 'tile_brick' | 'tile_stone';
  wallLeft: string;
  wallRight: string;
  size: number;
  spawnX: number;
  spawnY: number;
  furniture: Array<{ key: string; gx: number; gy: number; solid: boolean }>;
  hotspots: StationHotspot[];
}

export const INTERIORS: Record<Exclude<BuildingId, 'cho_hoa'>, InteriorConfig> = {
  banh_chung: {
    id: 'banh_chung',
    title: 'Tiệm Bánh Chưng Cô Lan',
    floorTile: 'tile_wood_floor',
    wallLeft: '#e5be78',
    wallRight: '#cfa052',
    size: 8,
    spawnX: 4,
    spawnY: 6,
    furniture: [
      { key: 'furn_table_banh', gx: 2.5, gy: 2.5, solid: true },
      { key: 'furn_pot_banh', gx: 5.5, gy: 2.5, solid: true },
      { key: 'furn_exit_mat', gx: 4, gy: 7, solid: false }
    ],
    hotspots: [
      { id: 'hs_banh_table', label: 'Gói bánh chưng', gx: 2.5, gy: 3.5, type: 'station', stationId: 'banh_chung' },
      { id: 'hs_banh_pot', label: 'Xem nồi bánh sôi', gx: 5.5, gy: 3.5, type: 'station', stationId: 'banh_chung' },
      { id: 'hs_exit', label: 'Ra lại phố Tết', gx: 4, gy: 7, type: 'exit' }
    ]
  },
  ong_do: {
    id: 'ong_do',
    title: 'Nhà Ông Đồ Minh',
    floorTile: 'tile_wood_floor',
    wallLeft: '#e8c98a',
    wallRight: '#c79f59',
    size: 8,
    spawnX: 4,
    spawnY: 6,
    furniture: [
      { key: 'furn_desk_ong_do', gx: 4, gy: 2.6, solid: true },
      { key: 'furn_shelf_lixi', gx: 1.5, gy: 2.2, solid: true },
      { key: 'furn_exit_mat', gx: 4, gy: 7, solid: false }
    ],
    hotspots: [
      { id: 'hs_ong_do', label: 'Xin chữ thư pháp', gx: 4, gy: 3.8, type: 'station', stationId: 'ong_do' },
      { id: 'hs_exit', label: 'Ra lại phố Tết', gx: 4, gy: 7, type: 'exit' }
    ]
  },
  li_xi: {
    id: 'li_xi',
    title: 'Cửa Hàng Lì Xì Bà Bảy',
    floorTile: 'tile_brick',
    wallLeft: '#f0cb8b',
    wallRight: '#d4a356',
    size: 8,
    spawnX: 4,
    spawnY: 6,
    furniture: [
      { key: 'furn_shelf_lixi', gx: 2.5, gy: 2.1, solid: true },
      { key: 'furn_shelf_lixi', gx: 5.5, gy: 2.1, solid: true },
      { key: 'furn_counter_quan', gx: 4, gy: 3.4, solid: true },
      { key: 'furn_exit_mat', gx: 4, gy: 7, solid: false }
    ],
    hotspots: [
      { id: 'hs_li_xi', label: 'Mở & tạo bao lì xì', gx: 4, gy: 4.5, type: 'station', stationId: 'li_xi' },
      { id: 'hs_exit', label: 'Ra lại phố Tết', gx: 4, gy: 7, type: 'exit' }
    ]
  },
  quan_an: {
    id: 'quan_an',
    title: 'Quán Ăn Tết Chú Tư',
    floorTile: 'tile_stone',
    wallLeft: '#e7c37f',
    wallRight: '#c79c52',
    size: 8,
    spawnX: 4,
    spawnY: 6,
    furniture: [
      { key: 'furn_counter_quan', gx: 3.5, gy: 2.5, solid: true },
      { key: 'furn_pot_banh', gx: 6, gy: 2.5, solid: true },
      { key: 'furn_exit_mat', gx: 4, gy: 7, solid: false }
    ],
    hotspots: [
      { id: 'hs_quan_an', label: 'Xem thực đơn Tết', gx: 3.5, gy: 3.8, type: 'station', stationId: 'quan_an' },
      { id: 'hs_exit', label: 'Ra lại phố Tết', gx: 4, gy: 7, type: 'exit' }
    ]
  },
  chua: {
    id: 'chua',
    title: 'Chính Điện Ngôi Chùa Đầu Xuân',
    floorTile: 'tile_temple_floor',
    wallLeft: '#dfb66e',
    wallRight: '#b88d42',
    size: 8,
    spawnX: 4,
    spawnY: 6,
    furniture: [
      { key: 'furn_altar_chua', gx: 4, gy: 2.1, solid: true },
      { key: 'furn_exit_mat', gx: 4, gy: 7, solid: false }
    ],
    hotspots: [
      { id: 'hs_chua', label: 'Thắp hương & hái lộc', gx: 4, gy: 3.6, type: 'station', stationId: 'chua' },
      { id: 'hs_exit', label: 'Ra lại sân chùa', gx: 4, gy: 7, type: 'exit' }
    ]
  }
};

export const INITIAL_QUESTS: QuestProgress[] = [
  {
    id: 'q_wrap_banh',
    title: 'Nghệ Nhân Gói Bánh',
    description: 'Vào Tiệm Bánh Chưng và hoàn thành 1 chiếc bánh chưng vuông vức.',
    progress: 0,
    target: 1,
    rewardCoins: 40,
    completed: false,
    claimed: false
  },
  {
    id: 'q_xin_chu',
    title: 'Nét Mực Đầu Xuân',
    description: 'Ghé Nhà Ông Đồ và xin 1 bức chữ thư pháp chúc Tết.',
    progress: 0,
    target: 1,
    rewardCoins: 30,
    completed: false,
    claimed: false
  },
  {
    id: 'q_li_xi',
    title: 'Đón Lộc Đỏ Thắm',
    description: 'Mở 1 bao lì xì đầu năm tại Cửa Hàng Lì Xì.',
    progress: 0,
    target: 1,
    rewardCoins: 30,
    completed: false,
    claimed: false
  },
  {
    id: 'q_le_chua',
    title: 'Thanh Tịnh Đầu Năm',
    description: 'Thắp hương mô phỏng và hái 1 lá lộc tại Ngôi Chùa Đầu Xuân.',
    progress: 0,
    target: 1,
    rewardCoins: 25,
    completed: false,
    claimed: false
  },
  {
    id: 'q_cho_hoa',
    title: 'Sắc Xuân Ngập Phố',
    description: 'Phối 1 bó hoa Tết tại gian hàng Chợ Hoa.',
    progress: 0,
    target: 1,
    rewardCoins: 25,
    completed: false,
    claimed: false
  }
];

export const ITEM_CATALOG: Record<string, Omit<InventoryItem, 'quantity'>> = {
  banh_chung_xanh: {
    id: 'banh_chung_xanh',
    name: 'Bánh Chưng Lá Dong',
    category: 'food',
    description: 'Chiếc bánh vuông vức tự tay gói và luộc chín thơm mùi lá dong.',
    accent: '#4c9c5e'
  },
  tranh_chu_tet: {
    id: 'tranh_chu_tet',
    name: 'Tranh Chữ Thư Pháp',
    category: 'calligraphy',
    description: 'Bức thư pháp giấy đỏ xin từ Ông Đồ Minh.',
    accent: '#dc3a35'
  },
  bao_li_xi_may_man: {
    id: 'bao_li_xi_may_man',
    name: 'Bao Lì Xì Đầu Xuân',
    category: 'envelope',
    description: 'Lộc xuân đỏ thắm chứa lời chúc an khang thịnh vượng.',
    accent: '#f2b838'
  },
  que_xam_xuan: {
    id: 'que_xam_xuan',
    name: 'Lá Lộc Đầu Năm',
    category: 'souvenir',
    description: 'Lời nhắn tích cực và bình an từ Ngôi Chùa Đầu Xuân.',
    accent: '#d9a043'
  },
  bo_hoa_tet: {
    id: 'bo_hoa_tet',
    name: 'Bó Hoa Sắc Xuân',
    category: 'flower',
    description: 'Bó hoa Tết tự phối tại gian hàng Cô Út Chợ Hoa.',
    accent: '#eb86a6'
  }
};