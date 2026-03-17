import type React from "react";

export type Mode = "webrtc" | "cloud";

interface Props {
  onSelect: (mode: Mode) => void;
}

export default function ModeSelector({ onSelect }: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: 40 }}>
      <h2>How do you want to share?</h2>
      <div style={{ display: "flex", gap: 20 }}>
        <button onClick={() => onSelect("webrtc")} style={cardStyle}>
          <h3>⚡ Quick Share</h3>
          <p>Direct peer-to-peer via WebRTC.<br />Fast, but both users must stay connected.</p>
        </button>
        <button onClick={() => onSelect("cloud")} style={cardStyle}>
          <h3>☁️ Reliable Share</h3>
          <p>File stored securely in the cloud.<br />Receiver can download anytime within 24h.</p>
        </button>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  padding: "24px 32px",
  borderRadius: 12,
  border: "2px solid #ccc",
  cursor: "pointer",
  background: "none",
  textAlign: "center",
  maxWidth: 220,
};
