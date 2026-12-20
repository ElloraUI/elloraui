/**
 * Capture the catalogue posters from the dev-only preview route.
 *
 *   pnpm --filter web dev
 *   pnpm --filter web posters
 *
 * Optional:
 *   --only button,select
 *   --base http://localhost:3000
 *
 * The route 404s in production. Assets are written to public/posters and are
 * meant to be committed. Regenerate after changing a component demo.
 */

import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  rmSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { components } from "../config/registry.ts";

const args = process.argv.slice(2);

function argument(name, fallback) {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const baseUrl = argument("base", "http://localhost:3000").replace(/\/$/, "");
const only = argument("only", "")
  .split(",")
  .map((slug) => slug.trim())
  .filter(Boolean);

const root = fileURLToPath(new URL("..", import.meta.url));
const outputDirectory = path.join(root, "public", "posters");
const chrome = process.env.CHROME_BIN ?? "google-chrome";
const themes = ["light", "dark"];

const selected = only.length
  ? components.filter((component) => only.includes(component.slug))
  : components;

mkdirSync(outputDirectory, { recursive: true });

console.log(
  `Capturing ${selected.length * themes.length} posters from ${baseUrl}`,
);

async function checkServer() {
  try {
    const response = await fetch(`${baseUrl}/components`);
    if (!response.ok) throw new Error(String(response.status));
  } catch {
    console.error(
      `No dev server at ${baseUrl}. Run "pnpm --filter web dev" first.`,
    );
    process.exit(1);
  }
}

function screenshot({ slug, theme, serial }) {
  const url = `${baseUrl}/components/poster/${slug}?theme=${theme}`;
  const output = path.join(outputDirectory, `${slug}-${theme}.png`);
  const profile = path.join(
    "/tmp/opencode",
    `poster-chrome-${process.pid}-${serial}`,
  );

  rmSync(profile, { recursive: true, force: true });

  return fetch(url).then((response) => {
    if (!response.ok) {
      throw new Error(`${slug} (${theme}) returned ${response.status}`);
    }

    return new Promise((resolve, reject) => {
      const child = spawn(
        chrome,
        [
          "--headless=new",
          "--disable-gpu",
          "--use-gl=angle",
          "--use-angle=swiftshader",
          "--enable-unsafe-swiftshader",
          "--hide-scrollbars",
          "--no-first-run",
          "--no-default-browser-check",
          "--run-all-compositor-stages-before-draw",
          "--force-device-scale-factor=2",
          "--window-size=360,225",
          "--virtual-time-budget=3000",
          `--user-data-dir=${profile}`,
          `--screenshot=${output}`,
          url,
        ],
        { stdio: ["ignore", "ignore", "pipe"] },
      );

      let errors = "";
      child.stderr.on("data", (chunk) => {
        errors += chunk.toString();
      });

      child.on("error", (error) => {
        reject(
          new Error(
            `Could not launch ${chrome}: ${error.message}. Set CHROME_BIN.`,
          ),
        );
      });

      child.on("close", (code) => {
        rmSync(profile, { recursive: true, force: true });

        if (code !== 0) {
          reject(
            new Error(
              `${slug} (${theme}) exited ${code}\n${errors.slice(-800)}`,
            ),
          );
          return;
        }

        if (!existsSync(output) || statSync(output).size < 1000) {
          reject(new Error(`${slug} (${theme}) wrote no usable screenshot`));
          return;
        }

        resolve(output);
      });
    });
  });
}

async function run() {
  await checkServer();

  const jobs = selected.flatMap((component) =>
    themes.map((theme) => ({ slug: component.slug, theme })),
  );

  const queue = [...jobs];
  let cursor = 0;
  let serial = 0;
  let completed = 0;
  const failures = [];

  async function worker() {
    while (cursor < queue.length) {
      const job = queue[cursor];
      cursor += 1;
      const currentSerial = serial;
      serial += 1;

      try {
        await screenshot({ ...job, serial: currentSerial });
        completed += 1;
        console.log(`  ${job.slug} ${job.theme}`);
      } catch (error) {
        failures.push(error instanceof Error ? error.message : String(error));
      }
    }
  }

  const concurrency = 3;
  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  if (failures.length) {
    console.error(`\n${failures.length} poster(s) failed:`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
    return;
  }

  console.log(`\nWrote ${completed} posters to ${outputDirectory}`);
}

run();
