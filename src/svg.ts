import type { ProfileStats } from "./types.js";

const WIDTH = 1000;
const HEIGHT = 880;

const FONT = "JetBrains Mono, SFMono-Regular, Consolas, monospace";

const COLORS = {
    background: "#1d2029",
    titlebar: "#292d38",
    panel: "#171b22",
    border: "#303641",
    green: "#4ade80",
    greenLight: "#86efac",
    white: "#e6edf3",
    text: "#c9d1d9",
    muted: "#8b949e",
    track: "#30363d"
};

function escapeXml(value: unknown): string {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;"
    })[char] ?? char);
}

function number(value: number): string {
    return new Intl.NumberFormat("en-US").format(value);
}

function text(
    x: number,
    y: number,
    value: string,
    color = COLORS.white,
    size = 14,
    weight = 400
): string {
    return `
        <text
            x="${x}"
            y="${y}"
            fill="${color}"
            font-family="${FONT}"
            font-size="${size}"
            font-weight="${weight}"
        >${escapeXml(value)}</text>
    `;
}

function command(value: string, y: number, delay: number): string {
    return `
        <g class="reveal" style="--delay:${delay}s">
            ${text(34, y, "Nikbelini@github:~$", COLORS.green, 14, 600)}
            ${text(188, y, value, COLORS.green, 14, 600)}
        </g>
    `;
}

function uptime(createdAt: string): string {
    const created = new Date(createdAt).getTime();

    const days = Math.max(
        0,
        Math.floor((Date.now() - created) / 86_400_000)
    );

    const years = Math.floor(days / 365.2425);
    const remaining = Math.floor(days - years * 365.2425);

    return `${years} years, ${remaining} days`;
}

function renderProfileCard(stats: ProfileStats): string {
    return `
        <g class="reveal" style="--delay:0.9s">

            <rect
                x="34"
                y="197"
                width="932"
                height="150"
                rx="11"
                fill="${COLORS.panel}"
                stroke="${COLORS.border}"
            />

            <rect
                x="52"
                y="215"
                width="112"
                height="112"
                rx="16"
                fill="#202c25"
                stroke="#36b86d"
            />

            <text
                x="108"
                y="282"
                text-anchor="middle"
                fill="${COLORS.green}"
                font-family="${FONT}"
                font-size="38"
                font-weight="700"
            >NB</text>

            ${text(190, 228, "GITHUB PROFILE", COLORS.green, 13, 700)}

            ${text(190, 258, `Repositories:       ${number(stats.repositoryCount)}`, COLORS.text)}
            ${text(190, 283, `Stars received:     ${number(stats.totalStars)}`, COLORS.text)}
            ${text(190, 308, `Forks:              ${number(stats.totalForks)}`, COLORS.text)}

            ${text(560, 258, `Contributions:      ${number(stats.contributions)}`, COLORS.text)}
            ${text(560, 283, `Commits:            ${number(stats.commits)}`, COLORS.text)}
            ${text(560, 308, `Pull requests:      ${number(stats.pullRequests)}`, COLORS.text)}

            <rect
                x="34"
                y="197"
                width="932"
                height="150"
                rx="11"
                fill="none"
                stroke="#4ade80"
                stroke-width="1"
                opacity="0"
                class="card-glow"
            />
        </g>
    `;
}

function renderLanguages(stats: ProfileStats): string {
    const languages = stats.languages.slice(0, 6);

    const maxSize = Math.max(
        1,
        ...languages.map((language) => language.size)
    );

    return languages.map((language, index) => {
        const y = 405 + index * 24;
        const ratio = language.size / maxSize;
        const width = 260;
        const delay = 1.4 + index * 0.13;

        return `
            <g class="reveal" style="--delay:${delay}s">

                ${text(48, y, language.name, COLORS.text, 13)}

                <rect
                    x="240"
                    y="${y - 10}"
                    width="${width}"
                    height="8"
                    rx="4"
                    fill="${COLORS.track}"
                />

                <rect
                    class="language-bar"
                    x="240"
                    y="${y - 10}"
                    width="${width}"
                    height="8"
                    rx="4"
                    fill="${escapeXml(language.color ?? COLORS.green)}"
                    style="--ratio:${ratio};--bar-delay:${delay}s"
                />

                ${text(520, y, `${Math.round(ratio * 100)}%`, COLORS.muted, 12)}

            </g>
        `;
    }).join("");
}

function renderRepositories(stats: ProfileStats): string {
    return stats.topRepositories.slice(0, 5).map((repo, index) => {
        const y = 590 + index * 25;
        const delay = 2.3 + index * 0.12;

        return `
            <g class="reveal" style="--delay:${delay}s">

                ${text(
                    48,
                    y,
                    `${String(index + 1).padStart(2, "0")} ${repo.name}`,
                    COLORS.text,
                    13
                )}

                ${text(
                    560,
                    y,
                    `★ ${repo.stargazerCount}   Forks ${repo.forkCount}`,
                    COLORS.muted,
                    12
                )}

            </g>
        `;
    }).join("");
}

function renderContributionCalendar(stats: ProfileStats): string {
    const days = stats.contributionDays.slice(-371);

    const cell = 9;
    const step = 12;
    const startX = 60;
    const startY = 760;

    const cells = days.map((day, index) => {
        const col = Math.floor(index / 7);
        const row = index % 7;

        const x = startX + col * step;
        const y = startY + row * step;

        const fill = day.contributionCount === 0
            ? "#161b22"
            : day.color || "#238636";

        const delay = 3.2 + Math.min(index * 0.004, 1.5);

        return `
            <rect
                class="contribution-cell"
                x="${x}"
                y="${y}"
                width="${cell}"
                height="${cell}"
                rx="2"
                fill="${escapeXml(fill)}"
                style="--cell-delay:${delay}s"
            >
                <title>
                    ${escapeXml(day.date)}:
                    ${day.contributionCount} contributions
                </title>
            </rect>
        `;
    }).join("");

    return `
        <g class="reveal" style="--delay:3.0s">

            <rect
                x="34"
                y="746"
                width="670"
                height="105"
                rx="9"
                fill="${COLORS.panel}"
                stroke="${COLORS.border}"
            />

            ${cells}

        </g>
    `;
}

function renderStyles(): string {
    return `
        <style>
            text {
                text-rendering: geometricPrecision;
            }

            .reveal {
                opacity: 0;
                transform: translateY(5px);
                animation: reveal .55s ease-out forwards;
                animation-delay: var(--delay, 0s);
            }

            .language-bar {
                transform-box: fill-box;
                transform-origin: left center;
                transform: scaleX(0);
                animation: fill-bar .9s cubic-bezier(.22, 1, .36, 1) forwards;
                animation-delay: var(--bar-delay, 0s);
            }

            .contribution-cell {
                opacity: 0;
                animation: cell-appear .4s ease-out forwards;
                animation-delay: var(--cell-delay, 0s);
            }

            .card-glow {
                animation: card-glow 3s ease-in-out infinite;
                animation-delay: 2s;
            }

            .cursor {
                animation: blink 1s steps(2, start) infinite;
            }

            .status-dot {
                animation: pulse 2s ease-in-out infinite;
            }

            @keyframes reveal {
                from {
                    opacity: 0;
                    transform: translateY(5px);
                }

                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            @keyframes fill-bar {
                from {
                    transform: scaleX(0);
                }

                to {
                    transform: scaleX(var(--ratio));
                }
            }

            @keyframes cell-appear {
                from {
                    opacity: 0;
                }

                to {
                    opacity: 1;
                }
            }

            @keyframes blink {
                50% {
                    opacity: 0;
                }
            }

            @keyframes pulse {
                50% {
                    opacity: .4;
                }
            }

            @keyframes card-glow {
                0%, 100% {
                    opacity: 0;
                }

                50% {
                    opacity: .15;
                }
            }

            @media (prefers-reduced-motion: reduce) {
                .reveal,
                .language-bar,
                .contribution-cell,
                .card-glow,
                .cursor,
                .status-dot {
                    animation: none !important;
                    opacity: 1 !important;
                    transform: none !important;
                }
            }
        </style>
    `;
}

export function renderTerminal(stats: ProfileStats): string {
    const generatedAt = new Date().toISOString()
        .replace("T", " ")
        .slice(0, 16);

    return `<?xml version="1.0" encoding="UTF-8"?>

<svg
    xmlns="http://www.w3.org/2000/svg"
    width="${WIDTH}"
    height="${HEIGHT}"
    viewBox="0 0 ${WIDTH} ${HEIGHT}"
    role="img"
    aria-labelledby="terminal-title terminal-description"
>

    <title id="terminal-title">
        ${escapeXml(stats.displayName)} — GitHub Terminal
    </title>

    <desc id="terminal-description">
        Animated GitHub profile dashboard with repositories,
        programming languages, statistics and contribution activity.
    </desc>

    <defs>
        <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1d2029"/>
            <stop offset="100%" stop-color="#171a23"/>
        </linearGradient>
    </defs>

    ${renderStyles()}

    <!-- Terminal window -->

    <rect
        width="${WIDTH}"
        height="${HEIGHT}"
        rx="15"
        fill="url(#background)"
        stroke="${COLORS.border}"
    />

    <!-- macOS titlebar -->

    <rect
        x="1"
        y="1"
        width="998"
        height="42"
        rx="15"
        fill="${COLORS.titlebar}"
    />

    <circle cx="24" cy="22" r="6" fill="#ff5f57"/>
    <circle cx="45" cy="22" r="6" fill="#febc2e"/>
    <circle cx="66" cy="22" r="6" fill="#28c840"/>

    ${text(90, 27, "Nikbelini@github — zsh", "#aab2c0", 12)}

    <!-- WHOAMI -->

    ${command("whoami", 78, 0.2)}

    <g class="reveal" style="--delay:0.45s">
        ${text(34, 111, stats.displayName, COLORS.white, 24, 700)}
        ${text(
            34,
            137,
            "Software Engineer / AI-ML Researcher / ITMO University",
            "#aab2c0",
            13
        )}
    </g>

    <!-- NEOFETCH -->

    ${command("neofetch", 178, 0.75)}

    ${renderProfileCard(stats)}

    <!-- LANGUAGES -->

    ${command("languages --top 6", 382, 1.3)}

    ${renderLanguages(stats)}

    <!-- TOP REPOSITORIES -->

    ${command("top-repos", 565, 2.2)}

    ${renderRepositories(stats)}

    <!-- ACTIVITY -->

    ${command("activity --last-year", 735, 2.9)}

    ${renderContributionCalendar(stats)}

    <!-- FOOTER -->

    <g class="reveal" style="--delay:4.7s">

        ${text(
            34,
            870,
            `Nikbelini@github:~$ uptime ${uptime(stats.createdAt)} | updated ${generatedAt} UTC`,
            COLORS.muted,
            11
        )}

        <rect
            class="cursor"
            x="34"
            y="884"
            width="9"
            height="14"
            rx="1"
            fill="${COLORS.green}"
        />

    </g>

</svg>`;
}