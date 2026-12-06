import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fetchProfileStats } from "./github.js";
import { renderTerminal } from "./svg.js";

async function main(): Promise<void> {
    const outputDir = resolve(process.env.OUTPUT_DIR ?? "dist");
    await mkdir(outputDir, { recursive: true });

    const stats = await fetchProfileStats();
    const svg = renderTerminal(stats);

    await writeFile(resolve(outputDir, "terminal.svg"), svg, "utf8");
    await writeFile(resolve(outputDir, "stats.json"), `${JSON.stringify(stats, null, 2)}\n`, "utf8");

    process.stdout.write(
        `Generated terminal.svg for ${stats.login}: ` +
        `${stats.repositoryCount} repositories, ${stats.totalStars} stars, ` +
        `${stats.contributions} contributions.\n`
  );
}

main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Profile generation failed: ${message}\n`);
    process.exitCode = 1;
});