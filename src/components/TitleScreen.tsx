import React from 'react';

interface TitleScreenProps {
  onStart: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart, onOpenSettings }) => {
  return (
    <div className="title-overlay">
      <div className="title-card">
        <div className="title-badge">Xuân Đinh Mùi • 2027</div>
        <h1 className="title-heading">XUÂN ĐẤT VIỆT 2027</h1>
        <p className="title-sub">
          Khám phá khu phố Tết Việt Nam theo góc nhìn pixel art 2.5D isometric.
          Điều khiển nhân vật dạo phố, bước vào từng căn nhà, gói bánh chưng,
          xin chữ Ông Đồ, mở lì xì và hái lộc đầu năm.
        </p>

        <div className="title-features">
          <span>6 công trình & khu vực</span>
          <span>Nội thất cắt lớp 2.5D</span>
          <span>Xuất thiệp PNG & link lì xì</span>
        </div>

        <div className="title-actions">
          <button className="btn-primary" onClick={onStart}>
            Bắt đầu dạo phố Tết
          </button>
          <button className="btn-secondary" onClick={onOpenSettings}>
            Tài khoản & Cài đặt
          </button>
        </div>

        <div className="title-hint">
          Máy tính: WASD / Mũi tên • Shift chạy • E tương tác • M bản đồ • I túi đồ
        </div>
      </div>
    </div>
  );
};