import React from 'react';
import { BUILDINGS } from '../../data/worldData';
import type { BuildingId } from '../../types/game';

interface MapModalProps {
  onClose: () => void;
  onTeleport: (gx: number, gy: number) => void;
  visited: BuildingId[];
}

export const MapModal: React.FC<MapModalProps> = ({ onClose, onTeleport, visited }) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="station-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Bản Đồ Khu Phố Tết 2027</h2>
            <p className="muted">Chọn một địa điểm để dịch chuyển nhanh đến ngay trước cửa</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="grid-2 station-body">
          {BUILDINGS.map((b) => (
            <button
              key={b.id}
              className="pick-card"
              onClick={() => {
                onTeleport(b.doorX, b.doorY);
                onClose();
              }}
            >
              <div className="flower-title">
                <span className="swatch" style={{ background: b.accentColor }} />
                <strong>{b.name}</strong>
              </div>
              <span>{b.subtitle}</span>
              <em>{visited.includes(b.id) ? '✓ Đã ghé thăm' : 'Chưa ghé thăm'}</em>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};