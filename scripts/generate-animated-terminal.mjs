import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const statsPath = path.join(root, "dist", "stats.json");
const outputPath = path.join(root, "dist", "terminal.svg");

const stats = JSON.parse(fs.readFileSync(statsPath, "utf8"));

const totals = stats.totals ?? stats;

const username = stats.username ?? "Nikbelini";
const repositories = totals.repos ?? totals.repositories ?? 0;
const stars = totals.stars ?? 0;
const followers = totals.followers ?? 0;
const contributions = totals.contributions ?? 0;
const pullRequests = totals.pullRequests ?? totals.prs ?? 0;
const issues = totals.issues ?? 0;
const gists = totals.gists ?? 0;

const escapeXml = (value) =>
  String(value).replace(/[<>&"']/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    '"': "&quot;",
    "'": "&apos;",
  })[character]);

const lines = [
  { command: "whoami", output: username },
  { command: "neofetch", output: "GitHub Profile" },
  { command: "repositories --all", output: repositories },
  { command: "stars --total", output: stars },
  { command: "followers --count", output: followers },
  { command: "contributions --total", output: contributions },
  { command: "pull-requests --total", output: pullRequests },
  { command: "issues --total", output: issues },
  { command: "gists --total", output: gists },
];

const lineHeight = 32;
const startY = 90;

const commands = lines.map((item, index) => {
  const y = startY + index * lineHeight;

  return `
    <g class="line line-${index}">
      <text x="35" y="${y}" class="prompt">
        ${escapeXml(username)}@github
      </text>
      <text x="265" y="${y}" class="command">
        $ ${escapeXml(item.command)}
      </text>
      <text x="510" y="${y}" class="output">
        ${escapeXml(item.output)}
      </text>
    </g>
  `;
}).join("");

const height = startY + lines.length * lineHeight + 45;

const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     width="1000"
     height="${height}"
     viewBox="0 0 1000 ${height}"
     role="img">

  <title>${escapeXml(username)} GitHub animated terminal</title>

  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#151b2b"/>
      <stop offset="100%" stop-color="#222b3d"/>
    </linearGradient>

    <linearGradient id="green" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#86efac"/>
    </linearGradient>

    <style>
      .background { fill: url(#background); }
      .prompt {
        fill: #f472b6;
        font: 15px monospace;
      }
      .command {
        fill: #e2e8f0;
        font: 15px monospace;
      }
      .output {
        fill: #a3e635;
        font: bold 15px monospace;
      }
      .line {
        opacity: 0;
        animation: appear .5s ease forwards;
      }
      ${lines.map((_, i) =>
        `.line-${i} { animation-delay: ${i * 0.35}s; }`
      ).join("\n")}
      .cursor {
        fill: #a3e635;
        animation: blink 1s step-end infinite;
      }
      .dot {
        animation: pulse 2s ease-in-out infinite;
      }
      @keyframes appear {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes blink {
        50% { opacity: 0; }
      }
      @keyframes pulse {
        50% { opacity: .35; }
      }
    </style>
  </defs>

  <rect class="background" width="100%" height="100%" rx="16"/>

  <circle cx="27" cy="27" r="6" fill="#ff5f57"/>
  <circle cx="49" cy="27" r="6" fill="#febc2e"/>
  <circle cx="71" cy="27" r="6" fill="#28c840"/>

  <text x="500" y="33" fill="#94a3b8"
        font-family="monospace" font-size="12"
        text-anchor="middle">
    ${escapeXml(username)} — GitHub System Monitor
  </text>

  ${commands}

  <rect class="cursor"
        x="35"
        y="${height - 28}"
        width="9"
        height="17"
        rx="1"/>

  <text x="65" y="${height - 15}"
        fill="#64748b"
        font-family="monospace"
        font-size="11">
    SYSTEM ONLINE · GENERATED AUTOMATICALLY
  </text>
</svg>
`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, svg.trim());

console.log("Animated terminal generated successfully.");