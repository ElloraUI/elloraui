import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, test } from "node:test";

const cli = new URL("../dist/index.js", import.meta.url).pathname;
const projects = [];

function project() {
  const dir = mkdtempSync(join(tmpdir(), "ellora-cli-"));
  projects.push(dir);
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify(
      { name: "consumer", private: true, dependencies: { react: "^19.0.0" } },
      null,
      2
    )
  );
  return dir;
}

function run(dir, ...args) {
  return spawnSync(process.execPath, [cli, ...args, "--cwd", dir, "--no-install"], {
    encoding: "utf8",
  });
}

afterEach(() => {
  for (const dir of projects.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("add writes component source, helpers, styles and a manifest", () => {
  const dir = project();
  const result = run(dir, "add", "button");
  assert.equal(result.status, 0, result.stderr);

  const button = readFileSync(join(dir, "components/ui/button.tsx"), "utf8");
  assert.match(button, /from "\.\/ellora\/lib\/variants"/);
  assert.match(button, /from "\.\/spinner"/);

  assert.match(button, /button-effect--liquid/);

  assert.ok(existsSync(join(dir, "components/ui/ellora/lib/cn.ts")));
  assert.ok(existsSync(join(dir, "components/ui/ellora/styles/index.css")));
  assert.ok(
    existsSync(join(dir, "components/ui/ellora/styles/button-effects.css"))
  );
  assert.match(
    readFileSync(join(dir, "components/ui/ellora/styles/index.css"), "utf8"),
    /@import "\.\/button-effects\.css"/
  );
  assert.ok(existsSync(join(dir, ".ellora/manifest.json")));

  const manifest = JSON.parse(
    readFileSync(join(dir, ".ellora/manifest.json"), "utf8")
  );
  assert.ok(manifest.components.button);
  assert.ok(manifest.components.button.files["components/ui/button.tsx"]);
});

test("add is idempotent and refuses to overwrite edited files", () => {
  const dir = project();
  assert.equal(run(dir, "add", "button").status, 0);

  const path = join(dir, "components/ui/button.tsx");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n// local edit\n`);

  const second = run(dir, "add", "button");
  assert.equal(second.status, 0, second.stderr);
  assert.match(readFileSync(path, "utf8"), /local edit/);

  const forced = run(dir, "add", "button", "--overwrite");
  assert.equal(forced.status, 0, forced.stderr);
  assert.doesNotMatch(readFileSync(path, "utf8"), /local edit/);
});

test("list reports tracked components", () => {
  const dir = project();
  assert.equal(run(dir, "add", "button", "tabs").status, 0);

  const result = run(dir, "list");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /✓ button/);
  assert.match(result.stdout, /✓ tabs/);
});

test("remove deletes unmodified files and keeps edited ones", () => {
  const dir = project();
  assert.equal(run(dir, "add", "button").status, 0);

  const path = join(dir, "components/ui/button.tsx");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n// keep me\n`);

  const kept = run(dir, "remove", "button");
  assert.equal(kept.status, 0, kept.stderr);
  assert.match(kept.stdout, /was edited; keeping it/);
  assert.ok(existsSync(path));

  const forced = run(dir, "remove", "button", "--force");
  assert.equal(forced.status, 0, forced.stderr);
  assert.ok(!existsSync(path));

  // The token stylesheet is not owned by a single component.
  assert.ok(existsSync(join(dir, "components/ui/ellora/styles/index.css")));
});

test("unknown components fail with a useful message", () => {
  const dir = project();
  const result = run(dir, "add", "not-a-component");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown component/);
});

test("every registry item can be written", () => {
  const dir = project();
  const result = run(dir, "add", "--all");
  assert.equal(result.status, 0, result.stderr);
  assert.ok(existsSync(join(dir, "components/ui/toast.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/data-table.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/hero-dot-field.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/dot-field-background.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/dither-background.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/dither-background-webgl.ts")));
  assert.ok(existsSync(join(dir, "components/ui/hero-dither.tsx")));
});

test("hero-dot-field declares dot-field-background and writes a complete tree", () => {
  const dir = project();
  const result = run(dir, "add", "hero-dot-field");
  assert.equal(result.status, 0, result.stderr);

  const hero = readFileSync(join(dir, "components/ui/hero-dot-field.tsx"), "utf8");
  assert.match(hero, /from "\.\/dot-field-background"/);
  assert.match(hero, /from "\.\/button"/);

  assert.ok(existsSync(join(dir, "components/ui/dot-field-background.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/button.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/spinner.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/ellora/lib/motion.ts")));
  assert.ok(existsSync(join(dir, "components/ui/ellora/styles/index.css")));

  const manifest = JSON.parse(
    readFileSync(join(dir, ".ellora/manifest.json"), "utf8")
  );
  assert.ok(
    manifest.components["hero-dot-field"].files[
      "components/ui/dot-field-background.tsx"
    ]
  );

  const item = JSON.parse(
    readFileSync(
      new URL("../registry/hero-dot-field.json", import.meta.url),
      "utf8"
    )
  );
  assert.ok(item.registryDependencies.includes("dot-field-background"));
  assert.ok(
    item.files.some(
      (file) => file.path === "components/ui/dot-field-background.tsx"
    )
  );
});

test("dither-background bundles its local GL helper without extra npm dependencies", () => {
  const dir = project();
  const result = run(dir, "add", "dither-background");
  assert.equal(result.status, 0, result.stderr);

  const background = readFileSync(
    join(dir, "components/ui/dither-background.tsx"),
    "utf8"
  );
  assert.match(background, /from "\.\/dither-background-webgl"/);
  assert.ok(
    existsSync(join(dir, "components/ui/dither-background-webgl.ts"))
  );
  assert.ok(existsSync(join(dir, "components/ui/ellora/lib/cn.ts")));
  assert.ok(existsSync(join(dir, "components/ui/ellora/lib/motion.ts")));

  const item = JSON.parse(
    readFileSync(
      new URL("../registry/dither-background.json", import.meta.url),
      "utf8"
    )
  );
  assert.ok(
    item.files.some(
      (file) => file.path === "components/ui/dither-background-webgl.ts"
    )
  );
  assert.equal(item.dependencies.includes("three"), false);
});

test("hero-dither declares dither-background and writes a complete tree", () => {
  const dir = project();
  const result = run(dir, "add", "hero-dither");
  assert.equal(result.status, 0, result.stderr);

  const hero = readFileSync(join(dir, "components/ui/hero-dither.tsx"), "utf8");
  assert.match(hero, /from "\.\/dither-background"/);
  assert.match(hero, /from "\.\/button"/);

  assert.ok(existsSync(join(dir, "components/ui/dither-background.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/dither-background-webgl.ts")));
  assert.ok(existsSync(join(dir, "components/ui/button.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/spinner.tsx")));
  assert.ok(existsSync(join(dir, "components/ui/ellora/lib/motion.ts")));
  assert.ok(existsSync(join(dir, "components/ui/ellora/styles/index.css")));

  const manifest = JSON.parse(
    readFileSync(join(dir, ".ellora/manifest.json"), "utf8")
  );
  assert.ok(
    manifest.components["hero-dither"].files[
      "components/ui/dither-background.tsx"
    ]
  );
  assert.ok(
    manifest.components["hero-dither"].files[
      "components/ui/dither-background-webgl.ts"
    ]
  );

  const item = JSON.parse(
    readFileSync(
      new URL("../registry/hero-dither.json", import.meta.url),
      "utf8"
    )
  );
  assert.ok(item.registryDependencies.includes("dither-background"));
  assert.ok(item.registryDependencies.includes("button"));
  assert.ok(
    item.files.some(
      (file) => file.path === "components/ui/dither-background.tsx"
    )
  );
  assert.ok(
    item.files.some(
      (file) => file.path === "components/ui/dither-background-webgl.ts"
    )
  );
});
