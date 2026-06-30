import React from "react";

const PRIORITY_COLOR = {
  High: "var(--red-rec)",
  Medium: "var(--amber)",
  Low: "var(--teal)",
};

export default function ActionItems({ items }) {
  if (!items || items.length === 0) {
    return <div style={styles.empty}>No action items detected in this meeting.</div>;
  }

  return (
    <div style={styles.list}>
      {items.map((item, i) => (
        <div key={i} style={styles.card}>
          <div style={styles.cardLeft}>
            <span style={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.task}>{item.task}</div>
            <div style={styles.metaRow}>
              <span style={styles.metaTag}>
                <strong>OWNER</strong> {item.owner || "Unassigned"}
              </span>
              <span style={styles.metaTag}>
                <strong>DUE</strong> {item.due_date || "Not specified"}
              </span>
              <span
                style={{
                  ...styles.priorityPill,
                  borderColor: PRIORITY_COLOR[item.priority] || "var(--line)",
                  color: PRIORITY_COLOR[item.priority] || "var(--text-mid)",
                }}
              >
                {item.priority || "Medium"}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  list: { display: "flex", flexDirection: "column", gap: 10 },
  empty: {
    color: "var(--text-low)",
    fontFamily: "var(--font-mono)",
    fontSize: 13,
    padding: "20px 0",
  },
  card: {
    display: "flex",
    border: "1px solid var(--line)",
    borderRadius: 6,
    background: "var(--surface)",
    overflow: "hidden",
  },
  cardLeft: {
    width: 46,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--surface-raised)",
    borderRight: "1px dashed var(--line)",
  },
  idx: { fontFamily: "var(--font-mono)", color: "var(--amber)", fontSize: 13 },
  cardBody: { flex: 1, padding: "12px 16px" },
  task: { fontSize: 14.5, color: "var(--text-hi)", marginBottom: 8, lineHeight: 1.5 },
  metaRow: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" },
  metaTag: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-mid)",
    letterSpacing: "0.03em",
  },
  priorityPill: {
    fontFamily: "var(--font-mono)",
    fontSize: 10.5,
    padding: "2px 8px",
    border: "1px solid",
    borderRadius: 20,
    letterSpacing: "0.06em",
  },
};
