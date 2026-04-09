import DNACard from "./components/DNACard";
import { useState, useEffect } from "react";
import { computeDNA } from "./utils/dnaAlgorithm";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const CLIENT_ID = "Ov23liFcpqLQqcDIIXO9";

const COLORS = ["#58a6ff", "#3fb950", "#f78166", "#e3b341", "#bc8cff", "#ff7b72"];

export default function App() {
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dna, setDna] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (code) {
      setLoading(true);
      fetch("http://localhost:4000/auth/github?code=" + code)
        .then((r) => r.json())
        .then(async (data) => {
          if (data.access_token) {
            localStorage.setItem("gh_token", data.access_token);
            await loadGitHubData(data.access_token);
          }
          setLoading(false);
          window.history.replaceState({}, document.title, "/");
        });
    } else {
      const token = localStorage.getItem("gh_token");
      if (token) {
        setLoading(true);
        loadGitHubData(token);
      }
    }
  }, []);

  async function loadGitHubData(token) {
    try {
      const headers = { Authorization: "token " + token };

      const userRes = await fetch("https://api.github.com/user", { headers });
      const userData = await userRes.json();

      const repoRes = await fetch(
        "https://api.github.com/users/" +
          userData.login +
          "/repos?per_page=100&sort=updated",
        { headers }
      );

      const repoData = await repoRes.json();

      setUser(userData);
      setRepos(repoData);

      const dnaResult = computeDNA(repoData);
      setDna(dnaResult);

      setLoading(false);
    } catch (err) {
      console.error("GitHub API error:", err);
      setLoading(false);
    }
  }

  function handleLogin() {
    window.location.href =
      "https://github.com/login/oauth/authorize?client_id=" +
      CLIENT_ID +
      "&scope=read:user,repo";
  }

  function handleLogout() {
    localStorage.removeItem("gh_token");
    setUser(null);
    setRepos([]);
    setDna(null);
  }

  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.loadingCard}>
          <div style={{ fontSize: 56 }}>🧬</div>
          <p style={{ color: "#58a6ff", fontSize: 20 }}>
            Analysing your GitHub...
          </p>
        </div>
      </div>
    );
  }

  if (user) {
    const langData = dna
      ? Object.entries(dna.stats.languages)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map((item) => ({ name: item[0], value: item[1] }))
      : [];

    return (
      <div style={styles.container}>
        {/* HEADER */}
        <div style={styles.header}>
          <img src={user.avatar_url} alt="avatar" style={styles.avatar} />
          <div style={{ flex: 1 }}>
            <h2 style={{ color: "#e6edf3", margin: 0 }}>
              {user.name || user.login}
            </h2>
            <p style={{ color: "#8b949e", margin: 0 }}>@{user.login}</p>
          </div>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* STATS */}
        <div style={styles.statsBar}>
          <div style={styles.statBox}>
            <h3 style={styles.statNum}>{repos.length}</h3>
            <p style={styles.statLabel}>Total Repos</p>
          </div>

          <div style={styles.statBox}>
            <h3 style={styles.statNum}>
              {dna ? dna.stats.uniqueLanguages : 0}
            </h3>
            <p style={styles.statLabel}>Languages</p>
          </div>

          <div style={styles.statBox}>
            <h3 style={styles.statNum}>
              {repos.reduce((a, r) => a + r.stargazers_count, 0)}
            </h3>
            <p style={styles.statLabel}>Total Stars</p>
          </div>

          <div style={styles.statBox}>
            <h3 style={styles.statNum}>
              {repos.filter((r) => !r.fork).length}
            </h3>
            <p style={styles.statLabel}>Original Repos</p>
          </div>
        </div>

        {/* DNA RESULT */}
        {dna && (
          <div style={styles.dnaCard}>
            <div style={{ fontSize: 52 }}>{dna.info.emoji}</div>

            <h2
              style={{
                color: dna.info.color,
                fontSize: 30,
                fontWeight: 800,
                margin: "10px 0",
              }}
            >
              You are a {dna.archetype}
            </h2>

            <p style={styles.description}>{dna.info.description}</p>

            <div style={styles.tags}>
              {dna.info.strengths.map((s) => (
                <span key={s} style={styles.goodTag}>
                  ✅ {s}
                </span>
              ))}

              {dna.info.weaknesses.map((w) => (
                <span key={w} style={styles.badTag}>
                  ⚠️ {w}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* SHARE CARD */}
        {dna && <DNACard user={user} dna={dna} repos={repos} />}

        {/* CHART + SCORES */}
        <div style={styles.twoCol}>
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Language Breakdown</h3>

            {langData.length > 0 && (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={langData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {langData.map((entry, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {dna && (
            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>Archetype Scores</h3>

              {Object.entries(dna.scores).map(([name, score]) => (
                <div key={name} style={{ marginBottom: 14 }}>
                  <div style={styles.scoreRow}>
                    <span style={{ color: "#e6edf3" }}>{name}</span>
                    <span style={{ color: "#8b949e" }}>{score}</span>
                  </div>

                  <div style={styles.progress}>
                    <div
                      style={{
                        height: "100%",
                        borderRadius: 8,
                        width: Math.min((score / 8) * 100, 100) + "%",
                        background:
                          dna.archetype === name
                            ? dna.info.color
                            : "#30363d",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* REPOSITORIES */}
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Your Repositories</h3>

          <div style={styles.repoGrid}>
            {repos.slice(0, 9).map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                style={styles.repoCard}
              >
                <h4 style={{ color: "#58a6ff", marginBottom: 6 }}>
                  {repo.name}
                </h4>

                <p style={{ color: "#8b949e", fontSize: 12 }}>
                  {repo.description || "No description"}
                </p>

                <div style={{ fontSize: 12, marginTop: 8 }}>
                  ⭐ {repo.stargazers_count}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.center}>
      <div style={styles.card}>
        <h1 style={{ color: "#e6edf3" }}>🧬 DevDNA</h1>
        <p style={{ color: "#8b949e" }}>
          Discover your developer personality
        </p>

        <button style={styles.loginBtn} onClick={handleLogin}>
          Login with GitHub
        </button>
      </div>
    </div>
  );
}

const styles = {
  center: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  container: {
    maxWidth: 1000,
    margin: "0 auto",
    padding: 30,
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    marginBottom: 24,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: "50%",
  },

  statsBar: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 16,
    marginBottom: 24,
  },

  statBox: {
    background: "#161b22",
    padding: 20,
    borderRadius: 12,
    textAlign: "center",
  },

  statNum: {
    color: "#58a6ff",
    fontSize: 28,
    margin: 0,
  },

  statLabel: {
    color: "#8b949e",
    fontSize: 12,
  },

  card: {
    background: "#161b22",
    borderRadius: 16,
    padding: 28,
    marginBottom: 24,
    textAlign: "center",
  },

  dnaCard: {
    background: "#161b22",
    borderRadius: 16,
    padding: 28,
    marginBottom: 24,
    textAlign: "center",
    border: "1px solid rgba(88,166,255,0.2)",
  },

  description: {
    color: "#8b949e",
    maxWidth: 600,
    margin: "0 auto",
    lineHeight: 1.6,
  },

  tags: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },

  goodTag: {
    background: "rgba(56,139,253,0.15)",
    color: "#58a6ff",
    padding: "6px 12px",
    borderRadius: 20,
    fontSize: 13,
  },

  badTag: {
    background: "rgba(248,81,73,0.15)",
    color: "#f85149",
    padding: "6px 12px",
    borderRadius: 20,
    fontSize: 13,
  },

  twoCol: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 24,
  },

  sectionTitle: {
    color: "#e6edf3",
    marginBottom: 18,
    textAlign: "left",
  },

  scoreRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 4,
  },

  progress: {
    background: "#21262d",
    height: 8,
    borderRadius: 8,
    overflow: "hidden",
  },

  repoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: 16,
  },

  repoCard: {
    background: "#0d1117",
    border: "1px solid #21262d",
    borderRadius: 12,
    padding: 16,
    textDecoration: "none",
    textAlign: "left",
    display: "block",
  },

  loginBtn: {
    background: "#238636",
    color: "white",
    border: "none",
    padding: 12,
    borderRadius: 10,
    cursor: "pointer",
    width: "100%",
    fontSize: 16,
    marginTop: 16,
  },

  logoutBtn: {
    background: "#da3633",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: 10,
    cursor: "pointer",
  },

  loadingCard: {
    background: "#161b22",
    padding: 40,
    borderRadius: 20,
    textAlign: "center",
  },
};