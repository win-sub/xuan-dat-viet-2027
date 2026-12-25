import React, { useState } from 'react';
import { festivalAudio } from '../../game/audio';

interface ChuaStationProps {
  onClose: () => void;
  onReceiveBlessing: () => void;
}

const BLESSINGS = [
  { num: 1, title: 'Tâm An Trí Sáng', text: 'Bình tĩnh lắng nghe và kiên trì với mục tiêu chính, năm nay bạn sẽ thấy nhiều cánh cửa mở ra thuận lợi.' },
  { num: 2, title: 'Gia Hòa Vạn Sự Hưng', text: 'Hãy dành thời gian sum họp cùng gia đình; sự sẻ chia chân thành chính là phước lành lớn nhất đầu xuân.' },
  { num: 3, title: 'Hữu Chí Cánh Thành', text: 'Mọi kế hoạch bạn ấp ủ sẽ tiến triển vững chắc nếu đi từng bước chắc chắn, tránh vội vàng.' },
  { num: 4, title: 'Xuân Phong Đắc Ý', text: 'Gặp người tốt hỗ trợ khi cần. Đừng ngại cởi mở kết nối và nói lời cảm ơn đúng lúc.' },
  { num: 5, title: 'Sức Khỏe Viên Mãn', text: 'Ưu tiên nghỉ ngơi điều độ, vận động nhẹ nhàng và giữ tinh thần lạc quan suốt cả năm.' },
  { num: 6, title: 'Thiện Tâm Đắc Phước', text: 'Một việc tử tế nhỏ gửi đi hôm nay sẽ gieo mầm niềm vui lớn trong những ngày tới.' }
];

export const ChuaStation: React.FC<ChuaStationProps> = ({ onClose, onReceiveBlessing }) => {
  const [incenseCount, setIncenseCount] = useState(0);
  const [blessing, setBlessing] = useState<typeof BLESSINGS[0] | null>(null);

  const lightIncense = () => {
    festivalAudio.playTempleBell();
    setIncenseCount((c) => Math.min(3, c + 1));
  };

  const pickBlessing = () => {
    festivalAudio.playTempleBell();
    const picked = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
    setBlessing(picked);
    onReceiveBlessing();
  };

  return (
    <div className="modal-backdrop">
      <div className="station-panel">
        <div className="modal-header">
          <div>
            <h2>Ngôi Chùa Đầu Xuân</h2>
            <p className="muted">Không gian văn hóa thanh tịnh — lời chúc tích cực, không mê tín</p>
          </div>
          <button className="close-x" onClick={onClose}>×</button>
        </div>

        <div className="station-body center-col">
          <div className="incense-stage">
            <div className="incense-sticks">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className={`stick ${idx < incenseCount ? 'stick-lit' : ''}`}>
                  {idx < incenseCount && <span className="ember" />}
                </div>
              ))}
            </div>
            <div className="burner">Lư Hương Chính Điện</div>
          </div>

          <div className="btn-row">
            <button className="btn-secondary" onClick={lightIncense}>
              Thắp nén hương tâm ({incenseCount}/3)
            </button>
            <button className="btn-secondary" onClick={() => festivalAudio.playTempleBell()}>
              Thỉnh chuông chùa
            </button>
            <button className="btn-primary" onClick={pickBlessing}>
              Hái lá lộc đầu năm
            </button>
          </div>

          {blessing && (
            <div className="reward-box">
              <h3>Lá Lộc Số {blessing.num}: {blessing.title}</h3>
              <p>{blessing.text}</p>
              <div className="reward-tags">
                <span>+15 Xu ảo</span>
                <span>+1 Lá Lộc Đầu Năm</span>
              </div>
            </div>
          )}

          <div className="info-callout">
            <strong>Nét đẹp lễ chùa đầu năm:</strong> Đi nhẹ nói khẽ, giữ trang phục lịch sự,
            chỉ thắp hương tượng trưng và hướng lòng về sự bình an, hiếu kính gia đình.
            <em> (Lời chúc mang tính tham khảo văn hóa tinh thần.)</em>
          </div>
        </div>
      </div>
    </div>
  );
};