import React from "react";
import ActionItems from "./ActionItems.jsx";

export default function NotesView({ notes }) {
  if (!notes) return null;

  return (
    <div style={styles.wrap}>
      <div style={styles.titleRow}>
        <span style={styles.label}>SIDE A</span>
        <h2 style={styles.title}>{notes.title || "Meeting Notes"}</h2>
      </div>

      <Section label="Summary">
        <p style={styles.summaryText}>{notes.summary}</p>
      </Section>

      {notes.key_points?.length > 0 && (
        <Section label="Key Points">
          <ul style={styles.ul}>
            {notes.key_points.map((p, i) => (
              <li key={i} style={styles.li}>
                {p}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {notes.decisions?.length > 0 && (
        <Section label="Decisions">
          <ul style={styles.ul}>
            {notes.decisions.map((d, i) => (
              <li key={i} style={{ ...styles.li, color: "var(--teal)" }}>
                {d}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section label="Action Items">
        <ActionItems items={notes.action_items} />
      </Section>

      {notes.risks_or_open_questions?.length > 0 && (
        <Section label="Risks &amp; Open Questions">
          <ul style={styles.ul}>
            {notes.risks_or_open_questions.map((r, i) => (
              <li key={i} style={{ ...styles.li, color: "var(--red-rec)" }}>
                {r}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {notes._backend && <div style={styles.backend}>generated via {notes._backend}</div>}
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionLabel}>{label}</div>
      {children}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 760 },
  titleRow: { display: "flex", alignItems: "baseline", gap: 10, marginBottom: 22 },
  label: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--amber)",
    border: "1px solid var(--amber-dim)",
    padding: "2px 6px",
    borderRadius: 3,
  },
  title: { fontFamily: "var(--font-display)", fontSize: 30, margin: 0, color: "var(--text-hi)" },
  section: { marginBottom: 26 },
  sectionLabel: {
    fontFamily: "var(--font-mono)",
    fontSize: 11.5,
    letterSpacing: "0.12em",
    color: "var(--text-low)",
    textTransform: "uppercase",
    marginBottom: 10,
    borderBottom: "1px solid var(--line)",
    paddingBottom: 6,
  },
  summaryText: { fontSize: 15.5, lineHeight: 1.7, color: "var(--text-hi)", margin: 0 },
  ul: { margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 },
  li: { fontSize: 14.5, lineHeight: 1.55, color: "var(--text-mid)" },
  backend: {
    fontFamily: "var(--font-mono)",
    fontSize: 10.5,
    color: "var(--text-low)",
    marginTop: 18,
  },
};
