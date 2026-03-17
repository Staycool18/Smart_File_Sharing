import { useState } from "react";
import ModeSelector, { type Mode } from "./ModeSelector";
import WebRTCShare from "./WebRTCShare";
import CloudShare from "./CloudShare";
import "./App.css";

export default function App() {
  const [mode, setMode] = useState<Mode | null>(null);

  if (!mode) return <ModeSelector onSelect={setMode} />;

  return (
    <div>
      <button onClick={() => setMode(null)} style={{ margin: 16 }}>← Back</button>
      {mode === "webrtc" ? <WebRTCShare /> : <CloudShare />}
    </div>
  );
}
