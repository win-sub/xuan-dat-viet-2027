import React, { useState } from 'react';
import { festivalAudio } from '../../game/audio';

interface ChoHoaStationProps {
  onClose: () => void;
  onSaveBouquet: (summary: string) => void;
}

const FLOWERS = [
  { id: 'mai', name: 'Hoa Mai Vàng', color: '#f5c230', meaning: 'Biểu tượng phú quý, may mắn phương Nam.', care: 'Đặt nơi sáng nhẹ, thay nước bình mỗi 2 ngày.' },
  { id: 'dao', name: 'Hoa Đào Hồng', color: '#eb86a6', meaning: 'Tinh hoa mùa xuân đất Bắc, gắn kết yêu thương.', care: 'Chấm gốc bằng nước ấm giúp nụ nở đều.' },
  { id: 'cuc', name: 'Hoa Cúc Đại Đóa', color: '#ffdd61', meaning: 'Hiếu thảo, trường thọ và sung túc.', care: 'Giữ đất ẩm vừa, tránh nắng gắt giữa trưa.' },
  { id: 'quat', name: 'Cành Quất Trĩu Quả', color: '#f59c23', meaning: 'Mùa màng sum suê, khởi đầu tròn đầy.', care: 'Tưới gốc mỗi sáng, lau bụi trên lá xanh.' },
  { id: 'lan', name: 'Hoa Lan Hồ Điệp', color: '#c486e8', meaning: 'Thanh nhã, bền lâu và trang trọng.', care: 'Không tưới nước trực tiếp lên cánh hoa.' }
];

export const ChoHoaStation: React.FC<ChoHoaStationProps> = ({ onClose, onSaveBouquet }) => {
  const [picked, setPicked] = useState<string[]>(['mai', 'dao']);
  const [saved, setSaved] = useState(false);

  const toggle = (id: string) => {
    setSaved(false);
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleConfirm = () => {
    if (picked.length === 0) return;
    festivalAudio.playCelebrate();
    const names = FLOWERS.filter((f) => picked.includes(f.id)).map((f) => f.name).join(' + ');
    onSaveBouquet(names);
    setSaved(true);
  };

  return (
    <div className="modal-backdrop">
      <div className="station-panel">
        <div className="modal-header">
          <div>
            <h2>Chợ Hoa Tết — Cô Út</h2>
            <p className="muted">Chọn tối đa 3 loài hoa để tự phối một bó hoa mang sắc xuân về túi đồ</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="station-body">
          <div className="grid-2">
            {FLOWERS.map((f) => {
              const on = picked.includes(f.id);
              return (
                <button
                  key={f.id}
                  className={`pick-card ${on ? 'pick-card-on' : ''}`}
                  onClick={() => toggle(f.id)}
                >
                  <div className="flower-title">
                    <span className="swatch" style={{ background: f.color }} />
                    <strong>{f.name}</strong>
                  </div>
                  <span>{f.meaning}</span>
                  <em>Chăm sóc: {f.care}</em>
                </button>
              );
            })}
          </div>

          <div className="modal-footer">
            <div className="muted">Đang chọn: {picked.length}/3 loài hoa</div>
            <button className="btn-primary" disabled={picked.length === 0} onClick={handleConfirm}>
              Gói bó hoa (+20 Xu ảo)
            </button>
          </div>
          {saved && <div className="inline-ok">Đã lưu bó hoa sắc xuân vào Túi đồ của bạn!</div>}
        </div>
      </div>
    </div>
  );
};