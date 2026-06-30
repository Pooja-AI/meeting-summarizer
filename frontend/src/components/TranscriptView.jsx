import React from "react";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

export default function TranscriptView({ transcript }) {
  if (!transcript) return null;

  return (
    <div style={styles.wrap}>
      <div style={styles.titleRow}>
        <span style={styles.label}>SIDE B</span>
        <h2 style={styles.title}>Raw Transcript</h2>
      </div>

      <div style={styles.meta}>
        <span>LANG {transcript.language?.toUpperCase()}</span>
        <span>DUR {formatTime(transcript.duration || 0)}</span>
        <span>CONF {Math.round((transcript.language_probability || 0) * 100)}%</span>
      </div>

      <div style={styles.segments}>
        {transcript.segments?.map((seg, i) => (
          <div key={i} style={styles.segRow}>
            <div style={styles.counter}>{formatTime(seg.start)}</div>
            <div style={styles.segText}>{seg.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 760 },
  titleRow: { display: "flex", alignItems: "baseline", gap: 10, marginBottom: 12 },
  label: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--teal)",
    border: "1px solid var(--teal)",
    padding: "2px 6px",
    borderRadius: 3,
  },
  title: { fontFamily: "var(--font-display)", fontSize: 26, margin: 0, color: "var(--text-hi)" },
  meta: {
    display: "flex",
    gap: 16,
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-low)",
    marginBottom: 18,
    paddingBottom: 12,
    borderBottom: "1px solid var(--line)",
  },
  segments: { display: "flex", flexDirection: "column", gap: 2, maxHeight: 480, overflowY: "auto" },
  segRow: { display: "flex", gap: 14, padding: "8px 4px", borderBottom: "1px solid rgba(255,255,255,0.03)" },
  counter: {
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--ink)",
    background: "var(--amber)",
    padding: "2px 6px",
    borderRadius: 3,
    height: "fit-content",
    minWidth: 44,
    textAlign: "center",
  },
  segText: { fontSize: 14, lineHeight: 1.55, color: "var(--text-mid)" },
};
