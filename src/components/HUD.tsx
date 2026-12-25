import React from 'react';
import type { BuildingId, NearbyPrompt, PlayerSaveData, SceneMode } from '../types/game';

interface HUDProps {
  save: PlayerSaveData;
  sceneMode: SceneMode;
  currentBuilding: BuildingId | null;
  nearbyPrompt: NearbyPrompt | null;
  playerPos: { gx: number; gy: number };
  onExitInterior: () => void;
  onTriggerInteract: () => void;
  onOpenMap: () => void;
  onOpenInventory: () => void;
  onOpenQuests: () => void;
  onOpenSettings: () => void;
  onToggleAudio: () => void;
}

const BUILDING_NAMES: Record<BuildingId, string> = {
  banh_chung: 'Tiệm Bánh Chưng',
  ong_do: 'Nhà Ông Đồ',
  li_xi: 'Cửa Hàng Lì Xì',
  quan_an: 'Quán Ăn Tết',
  chua: 'Ngôi Chùa Đầu Xuân',
  cho_hoa: 'Chợ Hoa Tết'
};

export const HUD: React.FC<HUDProps> = ({
  save,
  sceneMode,
  currentBuilding,
  nearbyPrompt,
  playerPos,
  onExitInterior,
  onTriggerInteract,
  onOpenMap,
  onOpenInventory,
  onOpenQuests,
  onOpenSettings,
  onToggleAudio
}) => {
  const pendingQuests = save.quests.filter((q) => q.completed && !q.claimed).length;

  return (
    <div className="hud-layer">
      <div className="hud-top-left">
        <div className="hud-chip hud-location">
          <span className="dot-gold" />
          <strong>
            {sceneMode === 'interior' && currentBuilding
              ? BUILDING_NAMES[currentBuilding]
              : 'Khu Phố Mẫu • Xuân 2027'}
          </strong>
        </div>
        <div className="hud-chip hud-coins" title="Xu ảo miễn phí, không quy đổi tiền thật">
          <span className="coin-badge">XU</span>
          <strong>{save.coins}</strong>
        </div>
        {sceneMode === 'interior' && (
          <button className="hud-btn hud-exit-btn" onClick={onExitInterior}>
            ← Ra phố Tết
          </button>
        )}
      </div>

      <div className="hud-top-right">
        <button className="hud-btn" onClick={onToggleAudio} title="Bật/tắt âm thanh">
          {save.settings.audioEnabled ? 'Âm: Bật' : 'Âm: Tắt'}
        </button>
        <button className="hud-btn" onClick={onOpenMap} title="Bản đồ [M]">
          Bản đồ
        </button>
        <button className="hud-btn" onClick={onOpenInventory} title="Túi đồ [I]">
          Túi đồ ({save.inventory.reduce((s, i) => s + i.quantity, 0)})
        </button>
        <button className="hud-btn" onClick={onOpenQuests}>
          Nhiệm vụ {pendingQuests > 0 && <span className="pill-alert">{pendingQuests}</span>}
        </button>
        <button className="hud-btn" onClick={onOpenSettings}>
          Cài đặt
        </button>
      </div>

      {sceneMode === 'city' && (
        <div className="hud-minimap" onClick={onOpenMap} title="Nhấn để mở bản đồ lớn">
          <div className="minimap-grid">
            <span className="mm-dot mm-temple" style={{ left: '48%', top: '12%' }} />
            <span className="mm-dot mm-banh" style={{ left: '20%', top: '30%' }} />
            <span className="mm-dot mm-ongdo" style={{ left: '24%', top: '58%' }} />
            <span className="mm-dot mm-food" style={{ left: '70%', top: '26%' }} />
            <span className="mm-dot mm-lixi" style={{ left: '70%', top: '66%' }} />
            <span className="mm-dot mm-flower" style={{ left: '36%', top: '66%' }} />
            <span
              className="mm-player"
              style={{
                left: `${Math.max(4, Math.min(96, (playerPos.gx / 21) * 100))}%`,
                top: `${Math.max(4, Math.min(96, (playerPos.gy / 21) * 100))}%`
              }}
            />
          </div>
          <span className="minimap-label">Bản đồ [M]</span>
        </div>
      )}

      {nearbyPrompt && (
        <div className="hud-action-wrap">
          <button className="hud-interact-btn" onClick={onTriggerInteract}>
            <span className="keycap">E</span> {nearbyPrompt.label}
          </button>
        </div>
      )}
    </div>
  );
};