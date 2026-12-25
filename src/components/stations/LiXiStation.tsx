import React, { useState } from 'react';
import { festivalAudio } from '../../game/audio';
import { encodeShareLixi } from '../../services/storage';
import type { SavedCard } from '../../types/game';

interface LiXiStationProps {
  onClose: () => void;
  onOpenGift: (card: SavedCard) => void;
}

const ENVELOPES = [
  { id: 'do_mai', title: 'Đỏ Mai Vàng', color: '#b82524', accent: '#ffe17a', note: 'Phúc lộc đong đầy, xuân về rạng rỡ.' },
  { id: 'son_dao', title: 'Son Đào Phai', color: '#9c243a', accent: '#ffc2d1', note: 'Gia đạo ấm êm, nhân duyên tốt đẹp.' },
  { id: 'hoang_kim', title: 'Hoàng Kim Phú Quý', color: '#c4831a', accent: '#fff0ad', note: 'Công việc hanh thông, bội thu thành quả.' },
  { id: 'ngoc_bich', title: 'Ngọc Bích Bình An', color: '#216e54', accent: '#ffe17a', note: 'Sức khỏe dồi dào, tâm trí an nhiên.' },
  { id: 'tram_sen', title: 'Trầm Hương Sen Việt', color: '#6b253a', accent: '#f5b870', note: 'Trí tuệ sáng suốt, bước đi vững vàng.' },
  { id: 'do_dong_son', title: 'Trống Đồng Đất Việt', color: '#8f1f1f', accent: '#f7c948', note: 'Đoàn kết sum vầy, tự hào bản sắc.' }
];

const WISHES = [
  'Năm Đinh Mùi 2027 sức khỏe dẻo dai, công việc thuận buồm xuôi gió!',
  'Chúc gia đình luôn tràn ngập tiếng cười, ấm áp quanh mâm cơm đoàn viên!',
  'Mọi dự định đều thành hình, mọi nỗ lực đều gặt hái quả ngọt!',
  'Một năm mới an nhiên trong tâm, rực rỡ trong từng hành trình!'
];

export const LiXiStation: React.FC<LiXiStationProps> = ({ onClose, onOpenGift }) => {
  const [selected, setSelected] = useState(ENVELOPES[0]);
  const [opened, setOpened] = useState<{ amount: number; wish: string } | null>(null);
  const [recipient, setRecipient] = useState('');
  const [customWish, setCustomWish] = useState(WISHES[0]);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const openEnvelope = () => {
    festivalAudio.playCelebrate();
    const amount = [20, 28, 36, 48, 50][Math.floor(Math.random() * 5)];
    const wish = WISHES[Math.floor(Math.random() * WISHES.length)];
    setOpened({ amount, wish });
    onOpenGift({
      id: `lixi_${Date.now()}`,
      type: 'lixi',
      title: `Bao ${selected.title}`,
      recipient: 'Chính bạn',
      message: wish,
      meta: { amount: String(amount), style: selected.id },
      createdAt: new Date().toLocaleDateString('vi-VN')
    });
  };

  const makeShareLink = () => {
    const link = encodeShareLixi({
      recipient: recipient || 'Bạn thân mến',
      message: customWish,
      meta: { amount: '88', style: selected.id }
    });
    setShareUrl(link);
    setCopied(false);
    festivalAudio.playInteract();
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  };

  return (
    <div className="modal-backdrop">
      <div className="station-panel station-wide">
        <div className="modal-header">
          <div>
            <h2>Cửa Hàng Lì Xì Bà Bảy</h2>
            <p className="muted">Dùng xu ảo miễn phí — không giao dịch tiền thật</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="split-2">
          <div className="station-body">
            <label className="field-label">Bộ sưu tập 6 mẫu bao lì xì Việt Nam:</label>
            <div className="grid-3">
              {ENVELOPES.map((env) => (
                <button
                  key={env.id}
                  className={`env-card ${selected.id === env.id ? 'env-card-on' : ''}`}
                  style={{ background: env.color, borderColor: env.accent }}
                  onClick={() => {
                    setSelected(env);
                    setOpened(null);
                  }}
                >
                  <span style={{ color: env.accent }}>LỘC</span>
                  <strong>{env.title}</strong>
                </button>
              ))}
            </div>

            <div className="info-callout">{selected.note}</div>

            <button className="btn-primary" onClick={openEnvelope}>
              Mở bao lì xì lấy lộc đầu năm
            </button>

            {opened && (
              <div className="reward-box lixi-pop">
                <h3>Chúc mừng! +{opened.amount} Xu ảo</h3>
                <p>{opened.wish}</p>
              </div>
            )}
          </div>

          <div className="station-body">
            <h3>Tạo lì xì điện tử gửi bạn bè</h3>
            <p className="muted">Tạo đường liên kết có sẵn lời chúc; bạn bè mở link sẽ nhận được bao lì xì trực tiếp.</p>
            <label className="field-label">Tên người nhận:</label>
            <input
              className="text-input"
              placeholder="VD: Minh Anh"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
            <label className="field-label">Lời chúc bên trong:</label>
            <textarea
              className="text-input"
              rows={3}
              value={customWish}
              onChange={(e) => setCustomWish(e.target.value)}
            />
            <button className="btn-secondary" onClick={makeShareLink}>Tạo liên kết lì xì</button>
            {shareUrl && (
              <div className="share-box">
                <input readOnly className="text-input" value={shareUrl} />
                <button className="btn-primary" onClick={() => void copyLink()}>
                  {copied ? 'Đã sao chép!' : 'Sao chép link'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};