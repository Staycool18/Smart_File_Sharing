import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";
const CHUNK_SIZE = 16384;

export default function WebRTCShare() {
  const [roomId] = useState(() => Math.random().toString(36).slice(2, 8));
  const [role, setRole] = useState<"sender" | "receiver" | null>(null);
  const [joinId, setJoinId] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef(io(SOCKET_URL));

  useEffect(() => {
    const socket = socketRef.current;
    socket.on("peer-joined", async () => {
      if (role !== "sender" || !fileInput.current?.files?.[0]) return;
      const file = fileInput.current.files[0];
      const pc = pcRef.current!;
      const dc = pc.createDataChannel("file");
      setupSenderChannel(dc, file);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit("signal", { roomId, data: offer });
    });

    socket.on("signal", async (data: RTCSessionDescriptionInit | RTCIceCandidateInit) => {
      const pc = pcRef.current!;
      if ("type" in data && data.type === "offer") {
        await pc.setRemoteDescription(new RTCSessionDescription(data));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit("signal", { roomId: joinId || roomId, data: answer });
      } else if ("type" in data && data.type === "answer") {
        await pc.setRemoteDescription(new RTCSessionDescription(data));
      } else {
        await pc.addIceCandidate(new RTCIceCandidate(data as RTCIceCandidateInit));
      }
    });

    return () => { socket.off("peer-joined"); socket.off("signal"); };
  }, [role, roomId, joinId]);

  function createPC(currentRoomId: string) {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    pc.onicecandidate = (e) => {
      if (e.candidate) socketRef.current.emit("signal", { roomId: currentRoomId, data: e.candidate });
    };
    pc.ondatachannel = (e) => setupReceiverChannel(e.channel);
    pcRef.current = pc;
    return pc;
  }

  function setupSenderChannel(dc: RTCDataChannel, file: File) {
    dc.onopen = () => {
      setStatus("Sending...");
      dc.send(JSON.stringify({ name: file.name, size: file.size }));
      let offset = 0;
      const reader = new FileReader();
      reader.onload = (e) => {
        dc.send(e.target!.result as ArrayBuffer);
        offset += CHUNK_SIZE;
        setProgress(Math.min(100, Math.round((offset / file.size) * 100)));
        if (offset < file.size) readSlice(offset);
        else setStatus("Done!");
      };
      const readSlice = (o: number) => reader.readAsArrayBuffer(file.slice(o, o + CHUNK_SIZE));
      readSlice(0);
    };
  }

  function setupReceiverChannel(dc: RTCDataChannel) {
    const chunks: ArrayBuffer[] = [];
    let meta: { name: string; size: number } | null = null;
    let received = 0;
    dc.onmessage = (e) => {
      if (typeof e.data === "string") { meta = JSON.parse(e.data); return; }
      chunks.push(e.data);
      received += e.data.byteLength;
      if (meta) setProgress(Math.round((received / meta.size) * 100));
      if (meta && received >= meta.size) {
        const blob = new Blob(chunks);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = meta.name;
        a.click();
        setStatus("File received!");
      }
    };
  }

  function startAsSender() {
    setRole("sender");
    createPC(roomId);
    socketRef.current.emit("join-room", roomId);
    setStatus("Waiting for receiver to join...");
  }

  function startAsReceiver() {
    setRole("receiver");
    createPC(joinId);
    socketRef.current.emit("join-room", joinId);
    setStatus("Connected, waiting for file...");
  }

  if (!role) return (
    <div style={{ textAlign: "center", padding: 32 }}>
      <h3>Quick Share (WebRTC)</h3>
      <div style={{ display: "flex", gap: 32, justifyContent: "center", marginTop: 16 }}>
        <div>
          <p>I want to <strong>send</strong> a file</p>
          <input ref={fileInput} type="file" style={{ marginBottom: 8, display: "block" }} />
          <button onClick={startAsSender}>Start Sending</button>
        </div>
        <div>
          <p>I want to <strong>receive</strong> a file</p>
          <input value={joinId} onChange={e => setJoinId(e.target.value)} placeholder="Enter room code" style={{ marginBottom: 8, display: "block" }} />
          <button onClick={startAsReceiver} disabled={!joinId}>Join Room</button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ textAlign: "center", padding: 32 }}>
      <h3>Quick Share (WebRTC)</h3>
      {role === "sender" && <p>Share this room code: <strong>{roomId}</strong></p>}
      <p>{status}</p>
      {progress > 0 && progress < 100 && (
        <progress value={progress} max={100} style={{ width: 300 }} />
      )}
      {progress === 100 && <p>✅ Transfer complete!</p>}
    </div>
  );
}
