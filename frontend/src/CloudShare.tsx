import { useRef, useState } from "react";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";

const API = "http://localhost:5000/api/file";

export default function CloudShare() {
  const [token, setToken] = useState("");
  const [downloadToken, setDownloadToken] = useState("");
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleUpload() {
    const file = fileInput.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("Uploading...");
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await axios.post(`${API}/upload`, form);
      setToken(data.token);
      setStatus("Upload complete!");
    } catch {
      setStatus("Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const downloadUrl = `${API}/download/${downloadToken}`;

  return (
    <div style={{ textAlign: "center", padding: 32 }}>
      <h3>Reliable Share (Cloud)</h3>

      <div style={{ display: "flex", gap: 48, justifyContent: "center", marginTop: 16 }}>
        <div>
          <h4>Send a file</h4>
          <input ref={fileInput} type="file" style={{ display: "block", marginBottom: 8 }} />
          <button onClick={handleUpload} disabled={uploading}>Upload</button>
          <p>{status}</p>
          {token && (
            <>
              <p>Share this token: <strong>{token}</strong></p>
              <QRCodeSVG value={`${API}/download/${token}`} size={128} />
            </>
          )}
        </div>

        <div>
          <h4>Receive a file</h4>
          <input
            value={downloadToken}
            onChange={e => setDownloadToken(e.target.value)}
            placeholder="Enter token"
            style={{ display: "block", marginBottom: 8 }}
          />
          <a href={downloadToken ? downloadUrl : undefined}>
            <button disabled={!downloadToken}>Download</button>
          </a>
        </div>
      </div>
    </div>
  );
}
