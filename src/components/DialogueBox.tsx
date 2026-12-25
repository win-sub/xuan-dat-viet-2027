import React, { useState } from 'react';
import type { BuildingId, NPCDef } from '../types/game';

interface DialogueBoxProps {
  npc: NPCDef;
  onClose: () => void;
  onOpenStation: (id: BuildingId) => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({ npc, onClose, onOpenStation }) => {
  const [nodeId, setNodeId] = useState(npc.startNode);
  const node = npc.dialogue[nodeId] || npc.dialogue[npc.startNode];

  return (
    <div className="dialogue-backdrop" onClick={onClose}>
      <div className="dialogue-box" onClick={(e) => e.stopPropagation()}>
        <div className="dialogue-header">
          <div>
            <strong>{node.speaker}</strong>
            <span className="dialogue-role">{node.role}</span>
          </div>
          <button className="close-x" onClick={onClose} aria-label="Đóng">×</button>
        </div>
        <p className="dialogue-text">{node.text}</p>
        <div className="dialogue-options">
          {node.options.map((opt, idx) => (
            <button
              key={idx}
              className="dialogue-opt-btn"
              onClick={() => {
                if (opt.openStation) {
                  onClose();
                  onOpenStation(opt.openStation);
                } else if (opt.nextNode) {
                  setNodeId(opt.nextNode);
                } else {
                  onClose();
                }
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};