import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { overlayCoreTests, refusedCoreTestPath } from "../scripts/verify-with-core.mjs";

const write = (root, files) => { for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); } };
const git = (cwd, ...args) => { const result = spawnSync("git", ["-c", "user.name=Synthetic", "-c", "user.email=synthetic@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args], { cwd, encoding: "utf8" }); assert.equal(result.status, 0, result.stderr); };

test("core-tests may carry Core's test folders and this module's manifest only", () => {
  for (const path of ["tests-ts/visits/composed.ts", "tests/visits-x.test.mjs", "tests-browser/visits-x.spec.ts", "module-tests/visits.json"]) assert.equal(refusedCoreTestPath(path, "visits"), undefined, path);
  for (const path of ["scripts/run-module-tests.mjs", "module-tests/hour-tracking.json", "package.json", "tests-ts/../scripts/x.mjs", "tests"]) assert.ok(refusedCoreTestPath(path, "visits"), path);
});

test("committed core-tests files replace Core's copies for the run and Core's files come back afterwards", (t) => {
  const scratch = mkdtempSync(join(tmpdir(), "visits-core-tests-"));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const core = join(scratch, "core"); const plugin = join(scratch, "plugin");
  write(core, { "tests-ts/visits/body.ts": "core copy\n", "tests-ts/fixtures/helper.ts": "core helper\n" });
  write(plugin, { "package.json": "{}\n", "core-tests/tests-ts/visits/body.ts": "plugin copy\n", "core-tests/tests-ts/visits/added/new.test.ts": "plugin test\n", "core-tests/module-tests/visits.json": "{}\n" });
  git(plugin, "init", "--quiet"); git(plugin, "add", "-A"); git(plugin, "commit", "--quiet", "-m", "Synthetic");
  write(plugin, { "core-tests/tests-ts/untracked.test.ts": "not committed\n" });

  const restore = overlayCoreTests(core, "visits", plugin);
  assert.equal(readFileSync(join(core, "tests-ts/visits/body.ts"), "utf8"), "plugin copy\n");
  assert.equal(readFileSync(join(core, "tests-ts/visits/added/new.test.ts"), "utf8"), "plugin test\n");
  assert.ok(existsSync(join(core, "module-tests/visits.json")));
  assert.ok(!existsSync(join(core, "tests-ts/untracked.test.ts")), "only committed files are copied");

  restore();
  assert.equal(readFileSync(join(core, "tests-ts/visits/body.ts"), "utf8"), "core copy\n");
  assert.equal(readFileSync(join(core, "tests-ts/fixtures/helper.ts"), "utf8"), "core helper\n");
  assert.ok(!existsSync(join(core, "tests-ts/visits/added")));
  assert.ok(!existsSync(join(core, "module-tests")));
});

test("a refused core-tests path copies nothing", (t) => {
  const scratch = mkdtempSync(join(tmpdir(), "visits-core-tests-"));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const core = join(scratch, "core"); const plugin = join(scratch, "plugin");
  write(core, { "tests-ts/visits/body.ts": "core copy\n" });
  write(plugin, { "core-tests/tests-ts/visits/body.ts": "plugin copy\n", "core-tests/scripts/compose-modules.mjs": "replaced\n" });
  git(plugin, "init", "--quiet"); git(plugin, "add", "-A"); git(plugin, "commit", "--quiet", "-m", "Synthetic");
  assert.throws(() => overlayCoreTests(core, "visits", plugin), /scripts\/compose-modules\.mjs is outside tests, tests-ts, tests-browser and module-tests/);
  assert.equal(readFileSync(join(core, "tests-ts/visits/body.ts"), "utf8"), "core copy\n");
});
