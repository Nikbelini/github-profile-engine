import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fetchProfileStats } from "./github.js";
import { renderTerminal } from "./svg.js";

async function main(): Promise<void> {
    const outputDir = resolve(process.env.OUTPUT_DIR ?? "dist");

    await mkdir(outputDir, { recursive: true });
    process.stdout.write("Fetching GitHub profile statistics...\n");

    const stats = await fetchProfileStats();
    process.stdout.write("Rendering animated terminal...\n");

    const svg = renderTerminal(stats);

    await Promise.all([
        writeFile(
            resolve(outputDir, "terminal.svg"),
            svg,
            "utf8"
        ),
        writeFile(
            resolve(outputDir, "stats.json"),
            `${JSON.stringify(stats, null, 2)}\n`,
            "utf8"
        )
    ]);

    process.stdout.write(
        [
            "",
            "Profile successfully generated.",
            `User: ${stats.login}`,
            `Repositories: ${stats.repositoryCount}`,
            `Stars: ${stats.totalStars}`,
            `Contributions: ${stats.contributions}`,
            `Languages: ${stats.languages.length}`,
            `Output: ${outputDir}`,
            ""
        ].join("\n")
    );
}

main().catch((error: unknown) => {
    const message = error instanceof Error
        ? error.stack ?? error.message
        : String(error);

    process.stderr.write(
        `Profile generation failed:\n${message}\n`
    );

    process.exitCode = 1;
});