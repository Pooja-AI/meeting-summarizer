import React from "react";

export default function ReelHeader({ status }) {
  const bars = Array.from({ length: 28 });
  const isActive = status === "processing";

  return (
    <div style={styles.wrap}>
      <div style={styles.reelRow}>
        <Reel spinning={isActive} />
        <div style={styles.tapeStrip}>
          <div style={styles.bars}>
            {bars.map((_, i) => (
              <span
                key={i}
                style={{
                  ...styles.bar,
                  animation: isActive
                    ? `bar-bounce ${0.6 + (i % 5) * 0.12}s ease-in-out infinite`
                    : "none",
                  height: isActive ? undefined : `${8 + ((i * 37) % 24)}px`,
                  opacity: isActive ? 1 : 0.35,
                }}
              />
            ))}
          </div>
        </div>
        <Reel spinning={isActive} />
      </div>
    </div>
  );
}

function Reel({ spinning }) {
  return (
    <div
      style={{
        ...styles.reel,
        animation: spinning ? "spin-reel 2.2s linear infinite" : "none",
      }}
    >
      <div style={styles.reelHub} />
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          style={{
            ...styles.reelSpoke,
            transform: `rotate(${i * 60}deg)`,
          }}
        />
      ))}
    </div>
  );
}

const styles = {
  wrap: { width: "100%" },
  reelRow: {
    display: "flex",
    alignItems: "center",
    gap: 18,
  },
  reel: {
    width: 46,
    height: 46,
    borderRadius: "50%",
    border: "2px solid var(--line)",
    position: "relative",
    flexShrink: 0,
    background: "var(--surface)",
  },
  reelHub: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "var(--amber)",
    transform: "translate(-50%, -50%)",
  },
  reelSpoke: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 2,
    height: 16,
    background: "var(--line)",
    transformOrigin: "0 0",
  },
  tapeStrip: {
    flex: 1,
    height: 46,
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 14px",
    overflow: "hidden",
  },
  bars: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    width: "100%",
    height: 24,
  },
  bar: {
    flex: 1,
    minWidth: 2,
    height: "100%",
    background: "var(--amber)",
    borderRadius: 2,
    transformOrigin: "center",
  },
};
