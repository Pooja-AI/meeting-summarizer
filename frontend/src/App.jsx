import React, { useState } from "react";
import ReelHeader from "./components/ReelHeader.jsx";
import UploadPanel from "./components/UploadPanel.jsx";
import NotesView from "./components/NotesView.jsx";
import TranscriptView from "./components/TranscriptView.jsx";

const API_BASE = "/api";

export default function App() {
  const [mode, setMode] = useState("audio");
  const [status, setStatus] = useState("idle"); // idle | processing | done | error
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState(null);
  const [notes, setNotes] = useState(null);
  const [activeTab, setActiveTab] = useState("notes");

  const reset = () => {
    setStatus("idle");
    setError("");
    setTranscript(null);
    setNotes(null);
  };

  const handleFile = async (file) => {
    reset();
    setStatus("processing");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API_BASE}/process`, { method: "POST", body: form });
      if (!res.ok) throw new Error((await res.json()).detail || "Processing failed");
      const data = await res.json();
      setTranscript(data.transcript);
      setNotes(data.notes);
      setActiveTab("notes");
      setStatus("done");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  };

  const handleText = async (text) => {
    reset();
    setStatus("processing");
    try {
      const res = await fetch(`${API_BASE}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error((await res.json()).detail || "Summarization failed");
      const data = await res.json();
      setNotes(data);
      setTranscript(null);
      setActiveTab("notes");
      setStatus("done");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brandRow}>
          <div style={styles.recDot} />
          <h1 style={styles.brand}>MINUTES</h1>
        </div>
        <p style={styles.tagline}>Press play on a recording. Walk away with the minutes.</p>
        <ReelHeader status={status} />
      </header>

      <main style={styles.main}>
        <section style={styles.uploadSection}>
          <UploadPanel
            mode={mode}
            setMode={setMode}
            onSubmitFile={handleFile}
            onSubmitText={handleText}
            disabled={status === "processing"}
          />

          {status === "processing" && (
            <div style={styles.statusLine}>● RECORDING TO TEXT — transcribing, cleaning, and drafting notes…</div>
          )}
          {status === "error" && <div style={styles.errorLine}>⏹ {error}</div>}
        </section>

        {status === "done" && (
          <section style={styles.resultsSection}>
            <div style={styles.tabs}>
              <button
                style={{ ...styles.tab, ...(activeTab === "notes" ? styles.tabActive : {}) }}
                onClick={() => setActiveTab("notes")}
              >
                Notes
              </button>
              {transcript && (
                <button
                  style={{ ...styles.tab, ...(activeTab === "transcript" ? styles.tabActive : {}) }}
                  onClick={() => setActiveTab("transcript")}
                >
                  Transcript
                </button>
              )}
            </div>

            <div style={styles.resultsBody}>
              {activeTab === "notes" && <NotesView notes={notes} />}
              {activeTab === "transcript" && <TranscriptView transcript={transcript} />}
            </div>
          </section>
        )}
      </main>

      <footer style={styles.footer}>
        <span>Open-source pipeline · faster-whisper + local LLM (Ollama)</span>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "48px 20px 80px",
  },
  header: { width: "100%", maxWidth: 760, marginBottom: 36 },
  brandRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 4 },
  recDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "var(--red-rec)",
    animation: "flicker 1.6s ease-in-out infinite",
  },
  brand: {
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: 34,
    letterSpacing: "0.02em",
    margin: 0,
    color: "var(--text-hi)",
  },
  tagline: {
    fontFamily: "var(--font-mono)",
    fontSize: 13,
    color: "var(--text-low)",
    margin: "0 0 22px",
  },
  main: { width: "100%", maxWidth: 760, display: "flex", flexDirection: "column", gap: 32 },
  uploadSection: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 10,
    padding: 24,
  },
  statusLine: {
    marginTop: 16,
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--amber)",
    animation: "flicker 1.4s ease-in-out infinite",
  },
  errorLine: {
    marginTop: 16,
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--red-rec)",
  },
  resultsSection: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 10,
    padding: 28,
  },
  tabs: { display: "flex", gap: 6, marginBottom: 24 },
  tab: {
    padding: "8px 16px",
    background: "transparent",
    border: "1px solid var(--line)",
    color: "var(--text-mid)",
    borderRadius: 4,
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    cursor: "pointer",
  },
  tabActive: {
    background: "var(--amber)",
    borderColor: "var(--amber)",
    color: "var(--ink)",
    fontWeight: 700,
  },
  resultsBody: {},
  footer: {
    marginTop: 40,
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-low)",
  },
};
