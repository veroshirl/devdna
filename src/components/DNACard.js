import { useRef } from "react";
import html2canvas from "html2canvas";

const COLORS = ["#58a6ff", "#3fb950", "#f78166", "#e3b341", "#bc8cff", "#ff7b72"];

export default function DNACard({ user, dna, repos }) {
  const cardRef = useRef(null);

  const langData = Object.entries(dna.stats.languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  async function handleDownload() {
    const canvas = await html2canvas(cardRef.current, {
      backgroundColor: "#0d1117",
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = "my-devdna.png";
    link.href = canvas.toDataURL();
    link.click();
  }

  return (
    <div style={{ textAlign: "center", marginBottom: 32 }}>

      {/* The card itself */}
      <div ref={cardRef} style={{
        width: 480,
        margin: "0 auto",
        background: "linear-gradient(135deg, #0d1117 0%, #161b22 100%)",
        border: `2px solid ${dna.info.color}60`,
        borderRadius: 24,
        padding: "36px 32px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>

        {/* Background glow */}
        <div style={{
          position: "absolute",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${dna.info.color}15 0%, transparent 70%)`,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }} />

        {/* Top label */}
        <p style={{
          color: "#484f58",
          fontSize: 11,
          letterSpacing: 3,
          textTransform: "uppercase",
          margin: "0 0 20px",
          fontWeight: 600,
        }}>DevDNA • Developer Profile</p>

        {/* Avatar */}
        <img
          src={user.avatar_url}
          alt="avatar"
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            border: `3px solid ${dna.info.color}`,
            marginBottom: 12,
          }}
        />

        {/* Name */}
        <h2 style={{
          color: "#e6edf3",
          fontSize: 20,
          fontWeight: 700,
          margin: "0 0 4px",
        }}>{user.name || user.login}</h2>
        <p style={{ color: "#484f58", fontSize: 13, margin: "0 0 24px" }}>@{user.login}</p>

        {/* Archetype */}
        <div style={{
          background: `${dna.info.color}15`,
          border: `1px solid ${dna.info.color}40`,
          borderRadius: 16,
          padding: "20px",
          marginBottom: 24,
        }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>{dna.info.emoji}</div>
          <h1 style={{
            color: dna.info.color,
            fontSize: 26,
            fontWeight: 800,
            margin: "0 0 8px",
            letterSpacing: -0.5,
          }}>{dna.archetype}</h1>
          <p style={{
            color: "#8b949e",
            fontSize: 13,
            lineHeight: 1.5,
            margin: 0,
          }}>{dna.info.description}</p>
        </div>

        {/* Stats row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
          marginBottom: 24,
        }}>
          {[
            { num: repos.length, label: "Repos" },
            { num: dna.stats.uniqueLanguages, label: "Languages" },
            { num: repos.reduce((a, r) => a + r.stargazers_count, 0), label: "Stars" },
          ].map((s) => (
            <div key={s.label} style={{
              background: "#0d1117",
              borderRadius: 12,
              padding: "12px 8px",
              border: "1px solid #21262d",
            }}>
              <h3 style={{ color: dna.info.color, fontSize: 22, fontWeight: 800, margin: 0 }}>{s.num}</h3>
              <p style={{ color: "#484f58", fontSize: 11, margin: "4px 0 0" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Languages */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
          {langData.map(([lang], i) => (
            <span key={lang} style={{
              background: `${COLORS[i % COLORS.length]}20`,
              color: COLORS[i % COLORS.length],
              padding: "4px 12px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 500,
            }}>{lang}</span>
          ))}
        </div>

        {/* Strengths */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
          {dna.info.strengths.map((s) => (
            <span key={s} style={{
              background: `${dna.info.color}15`,
              color: dna.info.color,
              padding: "4px 12px",
              borderRadius: 20,
              fontSize: 11,
            }}>✅ {s}</span>
          ))}
        </div>

        {/* Footer */}
        <p style={{
          color: "#30363d",
          fontSize: 11,
          marginTop: 24,
          letterSpacing: 1,
        }}>devdna.vercel.app</p>

      </div>

      {/* Download button */}
      <button
        onClick={handleDownload}
        style={{
          marginTop: 20,
          padding: "14px 32px",
          background: "linear-gradient(135deg, #238636, #2ea043)",
          color: "white",
          border: "none",
          borderRadius: 12,
          fontSize: 16,
          fontWeight: 600,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
        }}>
        ⬇️ Download My DNA Card
      </button>
      <p style={{ color: "#484f58", fontSize: 12, marginTop: 8 }}>
        Share it on LinkedIn!
      </p>
    </div>
  );
}