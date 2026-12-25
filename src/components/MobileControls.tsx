import React, { useRef, useState } from 'react';
import type { VirtualInput } from '../types/game';

interface MobileControlsProps {
  onChange: (input: VirtualInput) => void;
  onInteract: () => void;
  canInteract: boolean;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onChange,
  onInteract,
  canInteract
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [running, setRunning] = useState(false);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const vx = clientX - cx;
    const vy = clientY - cy;
    const dist = Math.hypot(vx, vy);
    const clamped = Math.min(dist, maxR);
    const nx = dist > 0 ? (vx / dist) * clamped : 0;
    const ny = dist > 0 ? (vy / dist) * clamped : 0;
    setKnob({ x: nx, y: ny });
    onChange({ dx: nx / maxR, dy: ny / maxR, run: running });
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    onChange({ dx: 0, dy: 0, run: running });
  };

  return (
    <div className="mobile-controls">
      <div
        ref={baseRef}
        className="joystick-base"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === 'touch') {
            updateFromPointer(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
      >
        <div
          className="joystick-knob"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      <div className="mobile-buttons">
        <button
          className={`m-btn ${running ? 'm-btn-active' : ''}`}
          onClick={() => {
            const next = !running;
            setRunning(next);
            onChange({ dx: knob.x / 36, dy: knob.y / 36, run: next });
          }}
        >
          Chạy
        </button>
        <button
          className={`m-btn m-btn-action ${canInteract ? 'm-btn-glow' : ''}`}
          onClick={onInteract}
        >
          E
        </button>
      </div>
    </div>
  );
};