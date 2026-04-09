export function computeDNA(repos) {
  if (!repos || repos.length === 0) return null;

  const originalRepos = repos.filter((r) => !r.fork);

  // --- METRICS ---

  // 1. How many unique languages
  const languages = {};
  repos.forEach((r) => {
    if (r.language) {
      languages[r.language] = (languages[r.language] || 0) + 1;
    }
  });
  const uniqueLanguages = Object.keys(languages).length;

  // 2. How many repos have descriptions
  const withDescription = originalRepos.filter((r) => r.description).length;
  const descriptionRate = originalRepos.length > 0
    ? withDescription / originalRepos.length
    : 0;

  // 3. How many repos were abandoned (not updated in 6+ months)
  const now = new Date();
  const abandoned = originalRepos.filter((r) => {
    const updated = new Date(r.updated_at);
    const monthsAgo = (now - updated) / (1000 * 60 * 60 * 24 * 30);
    return monthsAgo > 6;
  }).length;
  const abandonRate = originalRepos.length > 0
    ? abandoned / originalRepos.length
    : 0;

  // 4. Average repo size (proxy for depth)
  const avgSize = originalRepos.length > 0
    ? originalRepos.reduce((a, r) => a + r.size, 0) / originalRepos.length
    : 0;

  // 5. Total stars
  const totalStars = repos.reduce((a, r) => a + r.stargazers_count, 0);

  // --- SCORES ---
  let finisherScore = 0;
  let explorerScore = 0;
  let sprinterScore = 0;
  let refactorerScore = 0;

  // Finisher — completes and documents repos
  if (descriptionRate > 0.6) finisherScore += 3;
  if (descriptionRate > 0.3) finisherScore += 1;
  if (abandonRate < 0.3) finisherScore += 2;
  if (totalStars > 5) finisherScore += 2;

  // Explorer — tries many languages and many repos
  if (uniqueLanguages >= 4) explorerScore += 3;
  if (uniqueLanguages >= 2) explorerScore += 1;
  if (originalRepos.length > 8) explorerScore += 2;
  if (abandonRate > 0.5) explorerScore += 1;

  // Sprinter — bursts of activity, small repos
  if (avgSize < 100) sprinterScore += 2;
  if (abandonRate > 0.4) sprinterScore += 2;
  if (originalRepos.length > 5 && avgSize < 200) sprinterScore += 2;

  // Refactorer — few repos, high depth
  if (originalRepos.length <= 5) refactorerScore += 2;
  if (avgSize > 500) refactorerScore += 3;
  if (descriptionRate > 0.5) refactorerScore += 2;

  // --- FIND WINNER ---
  const scores = {
    Finisher: finisherScore,
    Explorer: explorerScore,
    Sprinter: sprinterScore,
    Refactorer: refactorerScore,
  };

  const archetype = Object.keys(scores).reduce((a, b) =>
    scores[a] > scores[b] ? a : b
  );

  // --- ARCHETYPE DETAILS ---
  const archetypeInfo = {
    Finisher: {
      emoji: "🏁",
      color: "#3fb950",
      description: "You ship things. You document your work and follow through. Recruiters love this.",
      strengths: ["Consistent delivery", "Good documentation", "Project completion"],
      weaknesses: abandonRate > 0.3 ? ["Some repos left incomplete"] : ["Could explore more languages"],
    },
    Explorer: {
      emoji: "🔭",
      color: "#f78166",
      description: "You love trying new things. Many languages, many experiments, always curious.",
      strengths: ["Broad skill set", "Fast learner", "Creative thinker"],
      weaknesses: abandonRate > 0.5 ? ["Tends to abandon projects early", "Low completion rate"] : ["Could go deeper in one area"],
    },
    Sprinter: {
      emoji: "⚡",
      color: "#e3b341",
      description: "You work in intense bursts. When motivated, you build fast. Then take breaks.",
      strengths: ["High output in short time", "Hackathon ready", "Fast builder"],
      weaknesses: ["Inconsistent activity", "Projects often left mid-way"],
    },
    Refactorer: {
      emoji: "🔧",
      color: "#58a6ff",
      description: "You go deep. You prefer fewer, well-built projects over many small ones.",
      strengths: ["Deep expertise", "High code quality", "Thoughtful builder"],
      weaknesses: ["Low repo count", "Could experiment more"],
    },
  };

  return {
    archetype,
    info: archetypeInfo[archetype],
    scores,
    stats: {
      totalRepos: repos.length,
      originalRepos: originalRepos.length,
      uniqueLanguages,
      languages,
      descriptionRate: Math.round(descriptionRate * 100),
      abandonRate: Math.round(abandonRate * 100),
      totalStars,
      avgSize: Math.round(avgSize),
    },
  };
}