import React, { useRef, useState } from "react";

export default function UploadPanel({ mode, setMode, onSubmitFile, onSubmitText, disabled }) {
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    onSubmitFile(file);
  };

  return (
    <div style={styles.panel}>
      <div style={styles.modeToggle}>
        <button
          style={{ ...styles.modeBtn, ...(mode === "audio" ? styles.modeBtnActive : {}) }}
          onClick={() => setMode("audio")}
        >
          REC — Audio File
        </button>
        <button
          style={{ ...styles.modeBtn, ...(mode === "text" ? styles.modeBtnActive : {}) }}
          onClick={() => setMode("text")}
        >
          TXT — Paste Notes
        </button>
      </div>

      {mode === "audio" ? (
        <div
          style={{
            ...styles.dropzone,
            borderColor: dragOver ? "var(--amber)" : "var(--line)",
            background: dragOver ? "rgba(232,163,61,0.06)" : "transparent",
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => !disabled && inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="audio/*,video/mp4,video/webm,video/quicktime"
            style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div style={styles.dzLabel}>{fileName || "Drop tape here, or click to browse"}</div>
          <div style={styles.dzSub}>MP3 · WAV · M4A · MP4 · WEBM — up to 200MB</div>
        </div>
      ) : (
        <div style={styles.textBlock}>
          <textarea
            style={styles.textarea}
            placeholder="Paste raw meeting notes or a transcript here…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={disabled}
          />
          <button
            style={styles.submitBtn}
            disabled={disabled || !text.trim()}
            onClick={() => onSubmitText(text)}
          >
            ▶ Generate Notes
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  panel: { width: "100%" },
  modeToggle: { display: "flex", gap: 8, marginBottom: 14 },
  modeBtn: {
    flex: 1,
    padding: "10px 14px",
    background: "var(--surface)",
    border: "1px solid var(--line)",
    color: "var(--text-mid)",
    borderRadius: 4,
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    letterSpacing: "0.06em",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  modeBtnActive: {
    background: "var(--amber)",
    color: "var(--ink)",
    borderColor: "var(--amber)",
    fontWeight: 600,
  },
  dropzone: {
    border: "1.5px dashed var(--line)",
    borderRadius: 8,
    padding: "48px 24px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  dzLabel: {
    fontFamily: "var(--font-display)",
    fontSize: 20,
    color: "var(--text-hi)",
    marginBottom: 8,
  },
  dzSub: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-low)",
    letterSpacing: "0.04em",
  },
  textBlock: { display: "flex", flexDirection: "column", gap: 12 },
  textarea: {
    width: "100%",
    minHeight: 180,
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 8,
    color: "var(--text-hi)",
    padding: 16,
    fontFamily: "var(--font-body)",
    fontSize: 14,
    lineHeight: 1.6,
    resize: "vertical",
  },
  submitBtn: {
    alignSelf: "flex-end",
    padding: "10px 22px",
    background: "var(--amber)",
    color: "var(--ink)",
    border: "none",
    borderRadius: 4,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "var(--font-mono)",
    fontSize: 13,
  },
};
