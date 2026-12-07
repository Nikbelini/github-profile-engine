import type { ProfileStats } from "./types.js";

const WIDTH = 1000;
const HEIGHT = 880;

const FONT = "JetBrains Mono, SFMono-Regular, Consolas, monospace";
const CHAR_WIDTH = 8.45;
const TYPING_SPEED_MS = 48;
const OUTPUT_PAUSE = 0.35;

const COLORS = {
    background: "#1d2029",
    titlebar: "#292d38",
    panel: "#171b22",
    border: "#303641",
    green: "#4ade80",
    white: "#e6edf3",
    text: "#c9d1d9",
    muted: "#8b949e",
    track: "#30363d"
};

interface CommandResult {
    svg: string;
    finishedAt: number;
}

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

/**
 * Creates a terminal command with character-by-character typing.
 *
 * The command is revealed through an animated SVG clipping rectangle.
 */
function typedCommand(
    value: string,
    y: number,
    startAt: number,
    id: string
): CommandResult {
    const prompt = "Nikbelini@github:~$";
    const promptX = 34;
    const commandX = 188;

    const duration = Math.max(
        0.2,
        value.length * TYPING_SPEED_MS / 1000
    );

    const width = Math.ceil(value.length * CHAR_WIDTH + 8);

    const clipId = `typing-${id}`;

    const svg = `
        <defs>
            <clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">
                <rect
                    x="${commandX}"
                    y="${y - 17}"
                    width="0"
                    height="23"
                    style="
                        --typing-width:${width}px;
                        --typing-duration:${duration}s;
                        --typing-delay:${startAt}s;
                        --typing-steps:${value.length};
                    "
                    class="typing-mask"
                />
            </clipPath>
        </defs>

        <g>
            <text
                x="${promptX}"
                y="${y}"
                fill="${COLORS.green}"
                font-family="${FONT}"
                font-size="14"
                font-weight="600"
                class="reveal"
                style="--delay:${startAt}s"
            >${prompt}</text>

            <text
                x="${commandX}"
                y="${y}"
                fill="${COLORS.green}"
                font-family="${FONT}"
                font-size="14"
                font-weight="600"
                clip-path="url(#${clipId})"
            >${escapeXml(value)}</text>
        </g>
    `;

    return {
        svg,
        finishedAt: startAt + duration
    };
}

function reveal(content: string, delay: number): string {
    return `
        <g
            class="reveal"
            style="--delay:${delay.toFixed(3)}s"
        >
            ${content}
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

/**
 * NeoFetch-style GitHub profile output.
 */
function renderProfileCard(stats: ProfileStats): string {
    return `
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
            stroke="${COLORS.green}"
            class="card-glow"
        />
    `;
}

/**
 * Programming languages with animated progress bars.
 */
function renderLanguages(stats: ProfileStats): string {
    const languages = stats.languages.slice(0, 6);

    const maxSize = Math.max(
        1,
        ...languages.map((language) => language.size)
    );

    return languages.map((language, index) => {
        const y = 405 + index * 24;
        const ratio = language.size / maxSize;
        const color = language.color ?? COLORS.green;

        return `
            <g>
                ${text(48, y, language.name, COLORS.text, 13)}

                <rect
                    x="240"
                    y="${y - 10}"
                    width="260"
                    height="8"
                    rx="4"
                    fill="${COLORS.track}"
                />

                <rect
                    x="240"
                    y="${y - 10}"
                    width="260"
                    height="8"
                    rx="4"
                    fill="${escapeXml(color)}"
                    class="language-bar"
                    style="
                        --ratio:${ratio};
                        --bar-delay:${index * 0.12}s;
                    "
                />

                ${text(
                    520,
                    y,
                    `${Math.round(ratio * 100)}%`,
                    COLORS.muted,
                    12
                )}
            </g>
        `;
    }).join("");
}

/**
 * Top repositories.
 */
function renderRepositories(stats: ProfileStats): string {
    return stats.topRepositories.slice(0, 5).map((repo, index) => {
        const y = 590 + index * 25;

        return `
            <g>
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

/**
 * GitHub contribution calendar.
 */
function renderContributionCalendar(stats: ProfileStats): string {
    const days = stats.contributionDays.slice(-371);

    const cells = days.map((day, index) => {
        const column = Math.floor(index / 7);
        const row = index % 7;

        const x = 48 + column * 12;
        const y = 760 + row * 12;

        const fill = day.contributionCount === 0
            ? "#161b22"
            : day.color || "#238636";

        const delay = Math.min(index * 0.0015, 0.55);

        return `
            <rect
                x="${x}"
                y="${y}"
                width="9"
                height="9"
                rx="2"
                fill="${escapeXml(fill)}"
                class="contribution-cell"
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
        <rect
            x="34"
            y="746"
            width="652"
            height="105"
            rx="9"
            fill="${COLORS.panel}"
            stroke="${COLORS.border}"
        />

        ${cells}
    `;
}

function renderStyles(): string {
    return `
        <style>
            .terminal-window {
                opacity: 0;
                transform-origin: center;
                animation: terminal-open .65s ease-out forwards;
            }

            .reveal {
                opacity: 0;
                transform: translateY(5px);
                animation: reveal .35s ease-out forwards;
                animation-delay: var(--delay, 0s);
            }

            .typing-mask {
                width: 0;
                animation:
                    typewriter
                    var(--typing-duration)
                    steps(var(--typing-steps), end)
                    var(--typing-delay)
                    forwards;
            }

            .language-bar {
                transform-box: fill-box;
                transform-origin: left center;
                transform: scaleX(0);
                animation: fill-bar .85s cubic-bezier(.22, 1, .36, 1)
                    forwards;
                animation-delay: var(--bar-delay, 0s);
            }

            .contribution-cell {
                opacity: 0;
                animation: cell-appear .3s ease-out forwards;
                animation-delay: var(--cell-delay, 0s);
            }

            .card-glow {
                opacity: 0;
                stroke-width: 1;
                animation: card-glow 3s ease-in-out infinite;
                animation-delay: 2s;
            }

            .cursor {
                animation: blink 1s steps(2, start) infinite;
            }

            @keyframes terminal-open {
                from {
                    opacity: 0;
                    transform: scale(.985);
                }

                to {
                    opacity: 1;
                    transform: scale(1);
                }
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

            @keyframes typewriter {
                from {
                    width: 0;
                }

                to {
                    width: var(--typing-width);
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

            @keyframes card-glow {
                0%, 100% {
                    opacity: 0;
                }

                50% {
                    opacity: .14;
                }
            }

            @keyframes blink {
                50% {
                    opacity: 0;
                }
            }

            @media (prefers-reduced-motion: reduce) {
                .terminal-window,
                .reveal,
                .typing-mask,
                .language-bar,
                .contribution-cell,
                .card-glow,
                .cursor {
                    animation: none !important;
                    opacity: 1 !important;
                    transform: none !important;
                }

                .typing-mask {
                    width: var(--typing-width) !important;
                }
            }
        </style>
    `;
}

/**
 * Main animated terminal renderer.
 */
export function renderTerminal(stats: ProfileStats): string {
    let timeline = 0.8;

    // 1. whoami
    const whoami = typedCommand(
        "whoami",
        78,
        timeline,
        "whoami"
    );

    timeline = whoami.finishedAt + OUTPUT_PAUSE;

    const whoamiOutput = reveal(
        [
            text(34, 111, stats.displayName, COLORS.white, 24, 700),
            text(
                34,
                137,
                "Software Engineer / AI-ML Researcher / ITMO University",
                "#aab2c0",
                13
            )
        ].join(""),
        timeline
    );

    timeline += 1.1;

    // 2. neofetch
    const neofetch = typedCommand(
        "neofetch",
        178,
        timeline,
        "neofetch"
    );

    timeline = neofetch.finishedAt + OUTPUT_PAUSE;

    const profileCard = reveal(
        renderProfileCard(stats),
        timeline
    );

    timeline += 1.25;

    // 3. languages
    const languagesCommand = typedCommand(
        "languages --top 6",
        382,
        timeline,
        "languages"
    );

    timeline = languagesCommand.finishedAt + OUTPUT_PAUSE;

    const languages = reveal(
        renderLanguages(stats),
        timeline
    );

    timeline += 1.5;

    // 4. top repositories
    const repositoriesCommand = typedCommand(
        "top-repos",
        565,
        timeline,
        "repositories"
    );

    timeline = repositoriesCommand.finishedAt + OUTPUT_PAUSE;

    const repositories = reveal(
        renderRepositories(stats),
        timeline
    );

    timeline += 1.35;

    // 5. contribution activity
    const activityCommand = typedCommand(
        "activity --last-year",
        735,
        timeline,
        "activity"
    );

    timeline = activityCommand.finishedAt + OUTPUT_PAUSE;

    const activity = reveal(
        renderContributionCalendar(stats),
        timeline
    );

    timeline += 1.2;

    // 6. uptime footer
    const footer = reveal(
        [
            text(
                34,
                870,
                `Nikbelini@github:~$ uptime ${uptime(stats.createdAt)} | updated ${
                    new Date().toISOString().slice(0, 16).replace("T", " ")
                } UTC`,
                COLORS.muted,
                11
            ),
            `<rect
                x="600"
                y="858"
                width="8"
                height="14"
                rx="1"
                fill="${COLORS.green}"
                class="cursor"
            />`
        ].join(""),
        timeline
    );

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
        ${escapeXml(stats.displayName)} — Animated GitHub Terminal
    </title>

    <desc id="terminal-description">
        A simulated terminal session that types GitHub commands
        and progressively displays profile statistics,
        programming languages, repositories and contributions.
    </desc>

    ${renderStyles()}

    <g class="terminal-window">

        <!-- Terminal background -->

        <rect
            width="${WIDTH}"
            height="${HEIGHT}"
            rx="15"
            fill="${COLORS.background}"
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

        <!-- Command 1: whoami -->

        ${whoami.svg}
        ${whoamiOutput}

        <!-- Command 2: neofetch -->

        ${neofetch.svg}
        ${profileCard}

        <!-- Command 3: languages -->

        ${languagesCommand.svg}
        ${languages}

        <!-- Command 4: top-repos -->

        ${repositoriesCommand.svg}
        ${repositories}

        <!-- Command 5: activity -->

        ${activityCommand.svg}
        ${activity}

        <!-- Footer -->

        ${footer}

    </g>
</svg>`;
}