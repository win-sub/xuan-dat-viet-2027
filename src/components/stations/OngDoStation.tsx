import React, { useEffect, useRef, useState } from 'react';
import { festivalAudio } from '../../game/audio';
import type { SavedCard } from '../../types/game';

interface OngDoStationProps {
  onClose: () => void;
  onSaveCard: (card: SavedCard) => void;
}

const CALLIGRAPHY_LIST = [
  { word: 'PHÚC', han: '福', meaning: 'Đủ đầy, ấm êm, gia đình hòa thuận và gặp nhiều điều lành.', couplet: 'Phúc sinh phú quý gia đường thịnh — Lộc tiến vinh hoa tử tôn hưng' },
  { word: 'LỘC', han: '祿', meaning: 'Thành quả xứng đáng từ sự chăm chỉ và cơ hội hanh thông.', couplet: 'Tân niên nạp phúc dư khánh — Xuân nhật nghênh lộc cát tường' },
  { word: 'THỌ', han: '壽', meaning: 'Sức khỏe bền lâu, tinh thần an vui qua nhiều mùa xuân.', couplet: 'Bình an tứ quý xuân thường tại — Khang thọ thiên thu phúc mãn đường' },
  { word: 'AN', han: '安', meaning: 'Tâm an trí sáng, mọi chuyến đi về đều bình yên trọn vẹn.', couplet: 'Tâm an vạn sự giai như ý — Gia thuận thiên niên phúc tự lai' },
  { word: 'TÂM', han: '心', meaning: 'Giữ lòng chân thành và tử tế là gốc của mọi may mắn.', couplet: 'Chân tâm tạo phúc gia môn vượng — Thiện niệm chiêu hòa xuân sắc tươi' },
  { word: 'XUÂN', han: '春', meaning: 'Khởi đầu mới đầy sức sống, hy vọng và niềm vui.', couplet: 'Xuân đáo bình an tài lợi tiến — Mai khai phú quý phúc thọ trường' }
];

export const OngDoStation: React.FC<OngDoStationProps> = ({ onClose, onSaveCard }) => {
  const [selected, setSelected] = useState(CALLIGRAPHY_LIST[0]);
  const [recipient, setRecipient] = useState('Gia đình thân yêu');
  const [wish, setWish] = useState('Chúc năm mới Đinh Mùi 2027 mạnh khỏe, bình an và vạn sự hanh thông!');
  const [drawPct, setDrawPct] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setDrawPct(0);
    setSavedNotice(false);
    festivalAudio.playBrush();
    const timer = window.setInterval(() => {
      setDrawPct((p) => {
        if (p >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return p + 5;
      });
    }, 35);
    return () => window.clearInterval(timer);
  }, [selected, recipient, wish]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    // Nền giấy đỏ điều truyền thống
    ctx.fillStyle = '#991e20';
    ctx.fillRect(0, 0, w, h);

    // Viền hoa văn vàng son kép
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Họa tiết góc vuông
    const corners = [
      [24, 24],
      [w - 24, 24],
      [24, h - 24],
      [w - 24, h - 24]
    ];
    ctx.fillStyle = '#f2c14e';
    corners.forEach(([x, y]) => ctx.fillRect(x - 6, y - 6, 12, 12));

    // Tiêu đề nhỏ
    ctx.fillStyle = '#ffe59c';
    ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('XUÂN ĐINH MÙI • 2027', w / 2, 68);

    // Hiệu ứng hiện nét chữ thư pháp
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 80, w * (drawPct / 100), 210);
    ctx.clip();

    ctx.fillStyle = '#ffe891';
    ctx.font = 'bold 124px "Noto Serif", serif';
    ctx.fillText(selected.word, w / 2, 222);
    ctx.font = '600 32px "Noto Serif", serif';
    ctx.fillStyle = '#f5d27a';
    ctx.fillText(`(${selected.han})`, w / 2, 266);
    ctx.restore();

    // Câu đối / lời chúc
    ctx.fillStyle = '#fff0cf';
    ctx.font = '500 17px "Be Vietnam Pro", sans-serif';
    const words = wish.split(' ');
    let line = '';
    let ly = 326;
    words.forEach((wd) => {
      const test = line ? `${line} ${wd}` : wd;
      if (ctx.measureText(test).width > w - 100) {
        ctx.fillText(line, w / 2, ly);
        line = wd;
        ly += 24;
      } else {
        line = test;
      }
    });
    if (line) ctx.fillText(line, w / 2, ly);

    ctx.fillStyle = '#f2c14e';
    ctx.font = 'italic 18px "Noto Serif", serif';
    ctx.fillText(`Kính tặng: ${recipient}`, w / 2, h - 52);
  }, [selected, recipient, wish, drawPct]);

  const downloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `thiep-chu-${selected.word.toLowerCase()}-2027.png`;
    a.click();
  };

  const handleSave = () => {
    festivalAudio.playCelebrate();
    onSaveCard({
      id: `calli_${Date.now()}`,
      type: 'calligraphy',
      title: `Chữ ${selected.word} (${selected.han})`,
      recipient,
      message: wish,
      meta: { word: selected.word, han: selected.han },
      createdAt: new Date().toLocaleDateString('vi-VN')
    });
    setSavedNotice(true);
  };

  return (
    <div className="modal-backdrop">
      <div className="station-panel station-wide">
        <div className="modal-header">
          <div>
            <h2>Nhà Ông Đồ Minh — Xin Chữ Đầu Xuân</h2>
            <p className="muted">Chọn chữ thư pháp, viết lời chúc và tải thiệp PNG thật về máy</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="split-2">
          <div className="station-body">
            <label className="field-label">Chọn chữ đầu năm:</label>
            <div className="word-grid">
              {CALLIGRAPHY_LIST.map((item) => (
                <button
                  key={item.word}
                  className={`word-chip ${selected.word === item.word ? 'word-chip-on' : ''}`}
                  onClick={() => setSelected(item)}
                >
                  <span>{item.han}</span>
                  <strong>{item.word}</strong>
                </button>
              ))}
            </div>

            <div className="info-callout">
              <strong>Ý nghĩa:</strong> {selected.meaning}
              <br />
              <em>Câu đối gợi ý:</em> “{selected.couplet}”
            </div>

            <label className="field-label">Người nhận:</label>
            <input
              className="text-input"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              maxLength={48}
            />

            <label className="field-label">Lời chúc đầu xuân:</label>
            <textarea
              className="text-input"
              rows={3}
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              maxLength={140}
            />

            <div className="btn-row">
              <button className="btn-primary" onClick={handleSave}>Lưu tranh & nhận thưởng</button>
              <button className="btn-secondary" onClick={downloadPNG}>Tải thiệp PNG</button>
            </div>
            {savedNotice && <div className="inline-ok">Đã lưu vào Bộ sưu tập thiệp và cộng +25 Xu ảo!</div>}
          </div>

          <div className="canvas-preview-wrap">
            <canvas ref={canvasRef} width={480} height={440} className="calligraphy-canvas" />
          </div>
        </div>
      </div>
    </div>
  );
};