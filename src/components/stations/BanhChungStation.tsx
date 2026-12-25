import React, { useEffect, useState } from 'react';
import { festivalAudio } from '../../game/audio';

interface BanhChungStationProps {
  onClose: () => void;
  onComplete: () => void;
}

const INGREDIENTS = [
  { id: 'la_dong', name: 'Lá dong tươi', need: true, tip: 'Rửa sạch, lau khô để bánh có màu xanh ngọc.' },
  { id: 'gao_nep', name: 'Gạo nếp cái hoa vàng', need: true, tip: 'Ngâm 6–8 tiếng rồi xóc chút muối.' },
  { id: 'dau_xanh', name: 'Đậu xanh đồ chín', need: true, tip: 'Đãi vỏ, nấu nhừ và nắm viên vừa.' },
  { id: 'thit_ba_chi', name: 'Thịt ba chỉ ướp tiêu', need: true, tip: 'Cắt miếng dày, ướp tiêu bắc thơm.' },
  { id: 'lat_giang', name: 'Lạt giang mềm', need: true, tip: 'Buộc chặt tay cho bánh giữ dáng vuông.' },
  { id: 'duong_cat', name: 'Đường cát trắng', need: false, tip: 'Bánh chưng mặn truyền thống không bỏ đường.' }
];

const WRAP_STEPS = [
  '1. Lót 4 tàu lá dong vào khuôn vuông',
  '2. Dàn lớp gạo nếp đầu tiên',
  '3. Đặt nhân đậu xanh & thịt ba chỉ vào giữa',
  '4. Phủ gạo nếp kín nhân rồi gấp lá',
  '5. Buộc lạt giang chữ thập thật chắc tay'
];

export const BanhChungStation: React.FC<BanhChungStationProps> = ({ onClose, onComplete }) => {
  const [phase, setPhase] = useState<'ingredients' | 'wrap' | 'boil' | 'done'>('ingredients');
  const [picked, setPicked] = useState<string[]>([]);
  const [wrapStep, setWrapStep] = useState(0);
  const [boilPct, setBoilPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (phase !== 'boil') return;
    const t = window.setInterval(() => {
      setBoilPct((prev) => {
        if (prev >= 100) {
          window.clearInterval(t);
          festivalAudio.playCelebrate();
          setPhase('done');
          onComplete();
          return 100;
        }
        return prev + 4;
      });
    }, 120);
    return () => window.clearInterval(t);
  }, [phase, onComplete]);

  const togglePick = (id: string) => {
    setErrorMsg('');
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const verifyIngredients = () => {
    const required = INGREDIENTS.filter((i) => i.need).map((i) => i.id);
    const hasWrong = picked.includes('duong_cat');
    const missing = required.filter((id) => !picked.includes(id));
    if (hasWrong) {
      setErrorMsg('Bánh chưng truyền thống không dùng đường cát nhé, bạn bỏ ra nha.');
      return;
    }
    if (missing.length > 0) {
      setErrorMsg(`Còn thiếu ${missing.length} nguyên liệu chính để gói bánh chưng.`);
      return;
    }
    festivalAudio.playInteract();
    setPhase('wrap');
  };

  return (
    <div className="modal-backdrop">
      <div className="station-panel">
        <div className="modal-header">
          <div>
            <h2>Tiệm Bánh Chưng Cô Lan</h2>
            <p className="muted">Tự tay gói chiếc bánh tượng trưng cho Đất Trời vuông tròn</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="step-strip">
          <span className={phase === 'ingredients' ? 'step-active' : ''}>1. Nguyên liệu</span>
          <span className={phase === 'wrap' ? 'step-active' : ''}>2. Gói bánh</span>
          <span className={phase === 'boil' ? 'step-active' : ''}>3. Luộc bánh</span>
          <span className={phase === 'done' ? 'step-active' : ''}>4. Thành phẩm</span>
        </div>

        {phase === 'ingredients' && (
          <div className="station-body">
            <p className="intro-note">Hãy chọn đủ <strong>5 nguyên liệu truyền thống</strong> để bắt đầu gói bánh:</p>
            <div className="grid-2">
              {INGREDIENTS.map((ing) => {
                const active = picked.includes(ing.id);
                return (
                  <button
                    key={ing.id}
                    className={`pick-card ${active ? 'pick-card-on' : ''}`}
                    onClick={() => togglePick(ing.id)}
                  >
                    <strong>{ing.name}</strong>
                    <span>{ing.tip}</span>
                  </button>
                );
              })}
            </div>
            {errorMsg && <div className="inline-error">{errorMsg}</div>}
            <div className="modal-footer">
              <button className="btn-primary" onClick={verifyIngredients}>Xác nhận nguyên liệu →</button>
            </div>
          </div>
        )}

        {phase === 'wrap' && (
          <div className="station-body center-col">
            <div className="banh-preview">
              <div className={`banh-layer layer-${wrapStep}`} />
              <div className="banh-label">
                {wrapStep === 0 ? 'Khuôn gỗ sẵn sàng' : `Hoàn thành bước ${wrapStep}/5`}
              </div>
            </div>
            <div className="steps-list">
              {WRAP_STEPS.map((s, idx) => (
                <div key={s} className={`step-row ${idx < wrapStep ? 'done' : idx === wrapStep ? 'cur' : ''}`}>
                  {idx < wrapStep ? '✓ ' : ''}{s}
                </div>
              ))}
            </div>
            <div className="modal-footer">
              {wrapStep < WRAP_STEPS.length ? (
                <button
                  className="btn-primary"
                  onClick={() => {
                    festivalAudio.playInteract();
                    setWrapStep((w) => w + 1);
                  }}
                >
                  Thực hiện bước {wrapStep + 1}
                </button>
              ) : (
                <button className="btn-primary" onClick={() => setPhase('boil')}>
                  Cho bánh vào nồi luộc →
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'boil' && (
          <div className="station-body center-col">
            <div className="pot-visual">
              <div className="pot-steam" />
              <div className="pot-body">Nồi bánh đang sôi ({boilPct}%)</div>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${boilPct}%` }} />
            </div>
            <p className="muted">
              Ngoài đời, bánh chưng thường được luộc từ 10–12 tiếng trên lửa liu riu để dẻo rền và bảo quản được lâu.
            </p>
          </div>
        )}

        {phase === 'done' && (
          <div className="station-body center-col">
            <div className="reward-box">
              <h3>Bánh Chưng Đã Chín Thơm Lừng!</h3>
              <p>
                Theo truyền thuyết Lang Liêu thời vua Hùng, chiếc bánh chưng vuông tượng trưng cho Đất,
                thể hiện lòng biết ơn tổ tiên và mùa màng bội thu.
              </p>
              <div className="reward-tags">
                <span>+35 Xu ảo</span>
                <span>+1 Bánh Chưng Lá Dong</span>
              </div>
            </div>
            <button className="btn-primary" onClick={onClose}>Cất vào Túi đồ & tiếp tục khám phá</button>
          </div>
        )}
      </div>
    </div>
  );
};