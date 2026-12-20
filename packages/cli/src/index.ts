#!/usr/bin/env node
/**
 * ElloraUI CLI — add component source to a project.
 *
 * The registry is bundled with this package, so `ellora add button` works
 * offline. Pass `--registry <dir|url>` to resolve items from a different
 * registry.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

interface RegistryFile {
  path: string;
  type: string;
  content: string;
  encoding?: "base64";
}

interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  category?: string;
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
}

interface RegistryIndex {
  name: string;
  version: string;
  homepage: string;
  styles: string;
  items: Array<{
    name: string;
    title: string;
    description: string;
    category?: string;
    dependencies: string[];
    files: string[];
  }>;
}

interface ManifestComponent {
  installedAt: string;
  files: Record<string, string>;
}

interface Manifest {
  version: 1;
  components: Record<string, ManifestComponent>;
}

interface Flags {
  all: boolean;
  overwrite: boolean;
  force: boolean;
  yes: boolean;
  noInstall: boolean;
  help: boolean;
  version: boolean;
  cwd?: string;
  dir?: string;
  registry?: string;
}

const here = dirname(fileURLToPath(import.meta.url));
const cliRoot = resolve(here, "..");
const bundledRegistry = join(cliRoot, "registry");

function readPackageVersion(): string {
  try {
    const pkg = JSON.parse(
      readFileSync(join(cliRoot, "package.json"), "utf8")
    ) as { version?: string };
    return pkg.version ?? "0.0.0";
  } catch {
    return "0.0.0";
  }
}

function printHelp() {
  console.log(`
  ElloraUI CLI

  Usage:
    ellora add <component...> [options]
    ellora list [options]
    ellora remove <component...> [options]

  Commands:
    add       Copy one or more components into your project
    list      Show available and installed components
    remove    Remove installed components that you have not edited

  Options:
    --all             Add every component
    --overwrite       Replace files that already exist
    --force           Remove files even if they were edited
    --cwd <dir>       Run against another project directory
    --dir <path>      Component directory (default: components/ui)
    --registry <path> Registry directory or URL
    --no-install      Do not install missing npm dependencies
    --yes             Skip confirmation prompts
    -h, --help        Show this help
    -v, --version     Print the version

  Examples:
    ellora add button
    ellora add button input tabs --overwrite
    ellora add --all
    ellora list
    ellora remove button

  After installing, import the token stylesheet once in your global CSS:

    @import "../components/ui/ellora/styles/index.css";
`);
}

function parseArgs(argv: string[]): { command: string; names: string[]; flags: Flags } {
  const flags: Flags = {
    all: false,
    overwrite: false,
    force: false,
    yes: false,
    noInstall: false,
    help: false,
    version: false,
  };

  let command = "";
  const names: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--all") flags.all = true;
    else if (arg === "--overwrite") flags.overwrite = true;
    else if (arg === "--force") flags.force = true;
    else if (arg === "--yes" || arg === "-y") flags.yes = true;
    else if (arg === "--no-install") flags.noInstall = true;
    else if (arg === "--help" || arg === "-h") flags.help = true;
    else if (arg === "--version" || arg === "-v") flags.version = true;
    else if (arg === "--cwd" || arg === "--dir" || arg === "--registry") {
      const value = argv[index + 1];
      if (!value) {
        fail(`Missing value for ${arg}.`);
      }
      index += 1;
      if (arg === "--cwd") flags.cwd = value;
      if (arg === "--dir") flags.dir = value;
      if (arg === "--registry") flags.registry = value;
    } else if (arg.startsWith("-")) {
      fail(`Unknown option: ${arg}`);
    } else if (!command) {
      command = arg;
    } else {
      names.push(arg);
    }
  }

  return { command, names, flags };
}

function fail(message: string): never {
  console.error(`\n  ellora: ${message}\n`);
  process.exit(1);
}

function sha256(content: string): string {
  return createHash("sha256").update(content).digest("hex");
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

function isUrl(value: string): boolean {
  return /^https?:\/\//.test(value);
}

class Registry {
  private indexCache?: RegistryIndex;

  constructor(private readonly source: string) {}

  private async read(relativePath: string): Promise<string> {
    if (isUrl(this.source)) {
      const url = `${this.source.replace(/\/$/, "")}/${relativePath}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Registry request failed (${response.status}): ${url}`);
      }

      return response.text();
    }

    return readFile(join(this.source, relativePath), "utf8");
  }

  async index(): Promise<RegistryIndex> {
    if (!this.indexCache) {
      this.indexCache = JSON.parse(await this.read("registry.json")) as RegistryIndex;
    }

    return this.indexCache;
  }

  async item(name: string): Promise<RegistryItem> {
    return JSON.parse(await this.read(`${name}.json`)) as RegistryItem;
  }

  async styles(): Promise<RegistryItem> {
    const index = await this.index();
    return this.item(index.styles);
  }
}

function findProjectRoot(start: string): string {
  let current = resolve(start);

  for (;;) {
    if (existsSync(join(current, "package.json"))) {
      return current;
    }

    const parent = dirname(current);
    if (parent === current) {
      fail(
        `No package.json found from ${start}. Run this inside a project or pass --cwd.`
      );
    }

    current = parent;
  }
}

function detectPackageManager(root: string): "pnpm" | "yarn" | "bun" | "npm" {
  if (existsSync(join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(root, "yarn.lock"))) return "yarn";
  if (existsSync(join(root, "bun.lockb")) || existsSync(join(root, "bun.lock"))) {
    return "bun";
  }
  return "npm";
}

function installCommand(
  manager: "pnpm" | "yarn" | "bun" | "npm",
  dependencies: string[]
): string[] {
  if (manager === "npm") return ["install", ...dependencies];
  return ["add", ...dependencies];
}

async function readManifest(root: string): Promise<Manifest> {
  const path = join(root, ".ellora", "manifest.json");

  if (!existsSync(path)) {
    return { version: 1, components: {} };
  }

  return readJson<Manifest>(path);
}

async function writeManifest(root: string, manifest: Manifest): Promise<void> {
  const dir = join(root, ".ellora");
  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`
  );
}

async function writeFileSafe(
  root: string,
  file: RegistryFile,
  overwrite: boolean
): Promise<"written" | "skipped" | "same"> {
  const target = join(root, file.path);

  const payload =
    file.encoding === "base64"
      ? Buffer.from(file.content, "base64")
      : file.content;

  if (existsSync(target)) {
    const existing = await readFile(target);
    const same =
      file.encoding === "base64"
        ? existing.equals(payload as Buffer)
        : existing.toString("utf8") === file.content;
    if (same) return "same";

    if (!overwrite) return "skipped";
  }

  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, payload);
  return "written";
}

async function commandAdd(
  registry: Registry,
  root: string,
  componentDir: string,
  names: string[],
  flags: Flags
): Promise<void> {
  const index = await registry.index();

  if (index.items.length === 0) {
    fail("The registry is empty.");
  }

  const requested = flags.all ? index.items.map((item) => item.name) : names;

  if (requested.length === 0) {
    fail("Name at least one component, or pass --all.");
  }

  const available = new Set(index.items.map((item) => item.name));
  const unknown = requested.filter((name) => !available.has(name));

  if (unknown.length > 0) {
    fail(
      `Unknown component${unknown.length === 1 ? "" : "s"}: ${unknown.join(
        ", "
      )}. Run \`ellora list\` to see what is available.`
    );
  }

  const manifest = await readManifest(root);
  const allDependencies = new Set<string>();
  const installed: string[] = [];
  const skipped: string[] = [];

  // Tokens are required by every component. Never overwrite an existing
  // stylesheet: it may contain the consumer's own theme edits.
  const styles = await registry.styles();
  for (const file of styles.files) {
    await writeFileSafe(
      root,
      {
        ...file,
        path: file.path.replace(/^components\/ui\//, `${componentDir}/`),
      },
      false
    );
  }

  for (const name of requested) {
    const item = await registry.item(name);
    const writtenFiles: Record<string, string> = {};
    let wroteAny = false;

    for (const file of item.files) {
      const isAsset = file.type === "registry:asset";
      const targetPath = isAsset
        ? join(root, file.path)
        : join(componentDir, file.path.replace(/^components\/ui\//, ""));
      const result = await writeFileSafe(
        root,
        { ...file, path: targetPath },
        flags.overwrite
      );

      if (result === "written") {
        wroteAny = true;
        if (!isAsset) writtenFiles[targetPath] = sha256(file.content);
      } else if (result === "same") {
        if (!isAsset) writtenFiles[targetPath] = sha256(file.content);
      } else {
        skipped.push(targetPath);
      }
    }

    for (const dependency of item.dependencies) {
      allDependencies.add(dependency);
    }

    if (wroteAny || Object.keys(writtenFiles).length > 0) {
      installed.push(name);
      manifest.components[name] = {
        installedAt: new Date().toISOString(),
        files: writtenFiles,
      };
    }
  }

  await writeManifest(root, manifest);

  const packageJson = await readJson<{
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  }>(join(root, "package.json"));

  const declared = {
    ...(packageJson.dependencies ?? {}),
    ...(packageJson.devDependencies ?? {}),
  };
  const missing = [...allDependencies].filter(
    (dependency) => !declared[dependency]
  );

  console.log(`\n  ElloraUI`);
  console.log(
    `  ${installed.length} component${installed.length === 1 ? "" : "s"} installed${
      skipped.length > 0 ? ` · ${skipped.length} file(s) kept` : ""
    }\n`
  );

  for (const name of installed) {
    console.log(`  ✓ ${name}`);
  }

  if (skipped.length > 0) {
    console.log(`\n  Existing files were not replaced:`);
    for (const file of skipped) {
      console.log(`  · ${relative(root, file)}`);
    }
    console.log(`  Re-run with --overwrite to replace them.`);
  }

  if (missing.length > 0) {
    const manager = detectPackageManager(root);
    const command = installCommand(manager, missing);

    if (flags.noInstall) {
      console.log(`\n  Missing dependencies:`);
      console.log(`  ${manager} ${command.join(" ")}\n`);
    } else {
      console.log(`\n  Installing ${missing.join(", ")} with ${manager}…\n`);
      const result = spawnSync(manager, command, {
        cwd: root,
        stdio: "inherit",
      });

      if (result.status !== 0) {
        console.log(
          `\n  Dependency install failed. Run this manually:\n  ${manager} ${command.join(
            " "
          )}\n`
        );
      }
    }
  }

  console.log(`\n  Add the tokens to your global stylesheet once:\n`);
  console.log(
    `  @import "../${componentDir.replace(/^\.\//, "")}/ellora/styles/index.css";\n`
  );
  console.log(`  Components live in ${componentDir}. They are yours to edit.\n`);
}

async function commandList(
  registry: Registry,
  root: string,
  componentDir: string
): Promise<void> {
  const index = await registry.index();
  const manifest = await readManifest(root);
  const tracked = Object.keys(manifest.components);
  const installed =
    tracked.length > 0
      ? index.items.filter((item) => tracked.includes(item.name))
      : index.items.filter((item) =>
          existsSync(join(root, componentDir, `${item.name}.tsx`))
        );

  console.log(`\n  ElloraUI registry · v${index.version}\n`);
  console.log(
    `  ${installed.length} of ${index.items.length} components installed in ${componentDir}\n`
  );

  const categories = new Map<string, typeof index.items>();
  for (const item of index.items) {
    const category = item.category ?? "Components";
    const group = categories.get(category) ?? [];
    group.push(item);
    categories.set(category, group);
  }

  for (const [category, items] of categories) {
    console.log(`  ${category}`);
    for (const item of items) {
      const isInstalled = installed.some((entry) => entry.name === item.name);
      console.log(`    ${isInstalled ? "✓" : "·"} ${item.name}`);
    }
    console.log("");
  }
}

async function commandRemove(
  registry: Registry,
  root: string,
  componentDir: string,
  names: string[],
  flags: Flags
): Promise<void> {
  if (names.length === 0) {
    fail("Name at least one component to remove.");
  }

  const manifest = await readManifest(root);
  let removed = 0;

  for (const name of names) {
    const installed = manifest.components[name];

    if (!installed) {
      console.log(`  · ${name} is not tracked as installed; skipping.`);
      continue;
    }

    let kept = 0;
    const sharedWithOthers = new Set(
      Object.entries(manifest.components)
        .filter(([other]) => other !== name)
        .flatMap(([, other]) => Object.keys(other.files))
    );

    for (const [file, hash] of Object.entries(installed.files)) {
      const target = join(root, file);

      if (!existsSync(target)) continue;

      if (sharedWithOthers.has(file)) {
        continue;
      }

      const current = await readFile(target, "utf8");
      if (sha256(current) !== hash && !flags.force) {
        console.log(`  ! ${relative(root, target)} was edited; keeping it.`);
        kept += 1;
        continue;
      }

      await rm(target, { force: true });
      removed += 1;
    }

    if (kept === 0 || flags.force) {
      delete manifest.components[name];
      console.log(`  ✓ removed ${name}`);
    } else {
      console.log(
        `  · ${name} kept because ${kept} file(s) were edited. Use --force to remove anyway.`
      );
    }
  }

  await writeManifest(root, manifest);
  console.log(`\n  ${removed} file(s) removed.\n`);
}

async function main(): Promise<void> {
  const { command, names, flags } = parseArgs(process.argv.slice(2));
  const version = readPackageVersion();

  if (flags.version) {
    console.log(version);
    return;
  }

  if (flags.help || !command) {
    printHelp();
    return;
  }

  if (!["add", "list", "remove"].includes(command)) {
    fail(`Unknown command: ${command}. Run \`ellora --help\`.`);
  }

  const cwd = resolve(flags.cwd ?? process.cwd());
  const root = findProjectRoot(cwd);
  const componentDir = flags.dir ?? "components/ui";

  if (componentDir.startsWith("/") || componentDir.includes("..")) {
    fail("--dir must be a relative path inside the project.");
  }

  const registrySource = flags.registry
    ? resolve(flags.registry)
    : bundledRegistry;

  if (!isUrl(flags.registry ?? "") && !existsSync(registrySource)) {
    fail(`Registry not found: ${registrySource}`);
  }

  const registry = new Registry(
    flags.registry && isUrl(flags.registry) ? flags.registry : registrySource
  );

  if (command === "add") {
    await commandAdd(registry, root, componentDir, names, flags);
  } else if (command === "list") {
    await commandList(registry, root, componentDir);
  } else {
    await commandRemove(registry, root, componentDir, names, flags);
  }
}

main().catch((error: unknown) => {
  console.error(`\n  ellora: ${error instanceof Error ? error.message : error}\n`);
  process.exit(1);
});
