import React, { useState } from 'react';
import { festivalAudio } from '../../game/audio';

interface QuanAnStationProps {
  favoriteDishes: string[];
  tetMenu: string[];
  onToggleFavorite: (id: string) => void;
  onToggleMenu: (id: string) => void;
  onSaveMenuBonus: () => void;
  onClose: () => void;
}

const DISHES = [
  {
    id: 'banh_chung',
    name: 'Bánh chưng',
    region: 'Miền Bắc',
    price: 120000,
    ingredients: 'Gạo nếp, đậu xanh, thịt ba chỉ, lá dong, tiêu bắc',
    meaning: 'Tượng trưng cho Đất, nhắc nhớ lòng hiếu thảo và cội nguồn.',
    steps: 'Ngâm nếp → đãi đậu → ướp thịt → gói vuông khuôn → luộc 10–12 tiếng.'
  },
  {
    id: 'banh_tet',
    name: 'Bánh tét',
    region: 'Miền Trung & Nam',
    price: 110000,
    ingredients: 'Gạo nếp, lá chuối, đậu xanh, thịt mỡ (hoặc chuối chín)',
    meaning: 'Hình trụ bọc tròn thể hiện sự chở che, gắn bó keo sơn.',
    steps: 'Trải lá chuối → dàn nếp và nhân → cuộn tròn chặt tay → buộc lạt → luộc chín.'
  },
  {
    id: 'thit_kho',
    name: 'Thịt kho hột vịt',
    region: 'Miền Nam',
    price: 185000,
    ingredients: 'Thịt ba chỉ, trứng vịt, nước dừa tươi, nước mắm ngon',
    meaning: 'Miếng thịt vuông, trứng tròn mang ước nguyện vuông tròn viên mãn.',
    steps: 'Ướp thịt → thắng nước màu → kho lửa nhỏ với nước dừa tới khi mềm rục.'
  },
  {
    id: 'dua_hanh',
    name: 'Dưa hành muối',
    region: 'Miền Bắc',
    price: 45000,
    ingredients: 'Hành củ, muối hạt, chút đường, nước ấm',
    meaning: 'Cân bằng vị béo ngày Tết, tạo sự hài hòa trên mâm cỗ.',
    steps: 'Phơi héo hành → bóc vỏ ngâm nước vo gạo → nén muối khoảng 5–7 ngày.'
  },
  {
    id: 'gio_lua',
    name: 'Giò chả lụa',
    region: 'Toàn quốc',
    price: 160000,
    ingredients: 'Thịt nạc giã nhuyễn, nước mắm nhĩ, lá chuối',
    meaning: 'Tượng trưng cho sự sung túc, đầy đủ trong năm mới.',
    steps: 'Xay quết nhuyễn → gói chặt lá chuối → luộc cách thủy ~60 phút.'
  },
  {
    id: 'mut_tet',
    name: 'Khay mứt Tết',
    region: 'Toàn quốc',
    price: 150000,
    ingredients: 'Mứt dừa, gừng, hạt sen, bí đao, vỏ bưởi',
    meaning: 'Ngọt ngào đón khách, gửi lời chúc năm mới tươi vui ấm áp.',
    steps: 'Sơ chế củ quả → sên đường nhỏ lửa → để ráo bảo quản lọ kín.'
  }
];

export const QuanAnStation: React.FC<QuanAnStationProps> = ({
  favoriteDishes,
  tetMenu,
  onToggleFavorite,
  onToggleMenu,
  onSaveMenuBonus,
  onClose
}) => {
  const [active, setActive] = useState(DISHES[0]);
  const [savedMsg, setSavedMsg] = useState(false);

  const selectedItems = DISHES.filter((d) => tetMenu.includes(d.id));
  const totalCost = selectedItems.reduce((s, d) => s + d.price, 0);

  return (
    <div className="modal-backdrop">
      <div className="station-panel station-wide">
        <div className="modal-header">
          <div>
            <h2>Quán Ăn Tết Chú Tư</h2>
            <p className="muted">Khám phá ý nghĩa 6 món ăn cổ truyền và lập thực đơn gia đình</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="split-2">
          <div className="station-body">
            <div className="grid-2">
              {DISHES.map((d) => (
                <button
                  key={d.id}
                  className={`pick-card ${active.id === d.id ? 'pick-card-on' : ''}`}
                  onClick={() => setActive(d)}
                >
                  <strong>{d.name}</strong>
                  <span>{d.region} • ~{d.price.toLocaleString('vi-VN')}đ</span>
                </button>
              ))}
            </div>

            <div className="info-callout">
              <h3>{active.name} ({active.region})</h3>
              <p><strong>Nguyên liệu:</strong> {active.ingredients}</p>
              <p><strong>Cách chế biến:</strong> {active.steps}</p>
              <p><strong>Ý nghĩa:</strong> {active.meaning}</p>
              <div className="btn-row">
                <button className="btn-secondary" onClick={() => onToggleFavorite(active.id)}>
                  {favoriteDishes.includes(active.id) ? 'Đã thích ★' : 'Lưu yêu thích'}
                </button>
                <button className="btn-primary" onClick={() => onToggleMenu(active.id)}>
                  {tetMenu.includes(active.id) ? 'Bỏ khỏi thực đơn' : '+ Thêm vào mâm Tết'}
                </button>
              </div>
            </div>
          </div>

          <div className="station-body">
            <h3>Thực đơn Tết gia đình ({selectedItems.length} món)</h3>
            {selectedItems.length === 0 ? (
              <p className="muted">Chưa có món nào. Chọn các món ở cột bên trái để lập mâm cỗ Tết nhé!</p>
            ) : (
              <ul className="menu-list">
                {selectedItems.map((it) => (
                  <li key={it.id}>
                    <span>{it.name}</span>
                    <strong>{it.price.toLocaleString('vi-VN')}đ</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="total-bar">
              <span>Chi phí tham khảo:</span>
              <strong>{totalCost.toLocaleString('vi-VN')}đ</strong>
            </div>
            <button
              className="btn-primary"
              disabled={selectedItems.length === 0}
              onClick={() => {
                festivalAudio.playCelebrate();
                onSaveMenuBonus();
                setSavedMsg(true);
              }}
            >
              Chốt thực đơn Tết (+15 Xu ảo)
            </button>
            {savedMsg && <div className="inline-ok">Đã lưu thực đơn vào Túi đồ của bạn!</div>}
          </div>
        </div>
      </div>
    </div>
  );
};