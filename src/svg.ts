import type { ProfileStats } from "./types.js";

const WIDTH = 1000;
const FONT = "JetBrains Mono, SFMono-Regular, Consolas, monospace";

function escapeXml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
    })[char] ?? char);
}

function number(value: number): string {
    return new Intl.NumberFormat("en-US").format(value);
}

function yearsAndDays(createdAt: string): string {
    const days = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000));
    const years = Math.floor(days / 365.2425);
    const remaining = Math.floor(days - years * 365.2425);
    return `${years} years, ${remaining} days`;
}

function text(x: number, y: number, content: string, color = "#e6edf3", size = 15, weight = 400): string {
    return `<text x="${x}" y="${y}" fill="${color}" font-family="${FONT}" font-size="${size}" font-weight="${weight}">${escapeXml(content)}</text>`;
}

function progressBar(x: number, y: number, width: number, ratio: number, color: string): string {
    const filled = Math.max(0, Math.min(width, Math.round(width * ratio)));
    return `<rect x="${x}" y="${y}" width="${width}" height="8" rx="4" fill="#30363d"/><rect x="${x}" y="${y}" width="${filled}" height="8" rx="4" fill="${color}"/>`;
}

export function renderTerminal(stats: ProfileStats): string {
    const topLanguageSize = Math.max(1, ...stats.languages.map((language) => language.size));
    const languages = stats.languages.map((language, index) => {
        const y = 405 + index * 24;
        const ratio = language.size / topLanguageSize;
        return [
            text(48, y, language.name, "#c9d1d9", 13),
            progressBar(240, y - 10, 260, ratio, language.color ?? "#58a6ff"),
            text(520, y, `${Math.round(ratio * 100)}%`, "#8b949e", 12)
        ].join("");
    }).join("");

    const repos = stats.topRepositories.map((repo, index) => {
        const y = 590 + index * 25;
        return [
            text(48, y, `${String(index + 1).padStart(2, "0")}  ${repo.name}`, "#c9d1d9", 13),
            text(560, y, `★ ${repo.stargazerCount}   Forks ${repo.forkCount}`, "#8b949e", 12)
        ].join("");
    }).join("");

    const dayCells = stats.contributionDays.slice(-364).map((day, index) => {
        const col = Math.floor(index / 7);
        const row = index % 7;
        const x = 48 + col * 12;
        const y = 760 + row * 12;
        const fill = day.contributionCount === 0 ? "#161b22" : day.color || "#238636";
        return `<rect x="${x}" y="${y}" width="9" height="9" rx="2" fill="${fill}"><title>${day.date}: ${day.contributionCount} contributions</title></rect>`;
    }).join("");

    const totalWeeks = Math.ceil(Math.min(364, stats.contributionDays.length) / 7);
    const calendarWidth = Math.max(100, totalWeeks * 12);

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="880" viewBox="0 0 ${WIDTH} 880" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(stats.login)} GitHub terminal statistics</title>
  <desc id="desc">Automatically generated GitHub profile statistics, languages, repositories and contribution activity.</desc>
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#20232d"/><stop offset="100%" stop-color="#171a23"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="880" rx="16" fill="url(#background)" stroke="#30363d"/>
  <rect x="1" y="1" width="998" height="42" rx="15" fill="#292d38"/>
  <circle cx="24" cy="22" r="6" fill="#ff5f57"/><circle cx="45" cy="22" r="6" fill="#febc2e"/><circle cx="66" cy="22" r="6" fill="#28c840"/>
  ${text(90, 27, `${stats.login}@github — zsh`, "#aab2c0", 13)}
  ${text(34, 78, `${stats.login}@github:~$ whoami`, "#4ade80", 14, 600)}
  ${text(34, 111, stats.displayName, "#f0f6fc", 25, 700)}
  ${text(34, 137, "Software Engineer  /  AI-ML Researcher  /  ITMO University", "#aab2c0", 13)}
  ${text(34, 178, `${stats.login}@github:~$ neofetch`, "#4ade80", 14, 600)}
  <rect x="34" y="197" width="932" height="150" rx="10" fill="#161b22" stroke="#30363d"/>
  <rect x="52" y="215" width="112" height="112" rx="14" fill="#202b24" stroke="#4ade80"/>${text(75, 282, "NB", "#4ade80", 42, 700)}
  ${text(190, 228, "GITHUB PROFILE", "#4ade80", 13, 700)}
  ${text(190, 258, `Repositories:       ${number(stats.repositoryCount)}`)}
  ${text(190, 283, `Stars received:     ${number(stats.totalStars)}`)}
  ${text(190, 308, `Forks:              ${number(stats.totalForks)}`)}
  ${text(560, 258, `Contributions:      ${number(stats.contributions)}`)}
  ${text(560, 283, `Commits:            ${number(stats.commits)}`)}
  ${text(560, 308, `Pull requests:      ${number(stats.pullRequests)}`)}
  ${text(34, 382, `${stats.login}@github:~$ languages --top 6`, "#4ade80", 14, 600)}
  ${languages || text(48, 405, "No public language data available", "#8b949e", 13)}
  ${text(34, 565, `${stats.login}@github:~$ top-repos`, "#4ade80", 14, 600)}
  ${repos || text(48, 590, "No public repositories found", "#8b949e", 13)}
  ${text(34, 735, `${stats.login}@github:~$ activity --last-year`, "#4ade80", 14, 600)}
  <rect x="34" y="746" width="${calendarWidth + 28}" height="105" rx="8" fill="#161b22" stroke="#30363d"/>
  ${dayCells}
  ${text(34, 870, `${stats.login}@github:~$ uptime  ${yearsAndDays(stats.createdAt)}   |   updated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`, "#8b949e", 11)}
</svg>`;
}
