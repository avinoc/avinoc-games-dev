import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { textFindings } from "../scripts/check-public-privacy.mjs";

test("public privacy gate flags representative credentials and contact fields", () => {
  const example = [
    `api_key = "${"test" + "Secret" + "NotReal"}"`,
    `https://user:${"dummy" + "secret"}@example.net`,
    `"contact": "fixture${"@"}unpublished.invalid.test"`,
    `<a href="tel:${"+1" + " 202 555 " + "0149"}">`,
    `{ "${"home" + "Address"}": "synthetic address only" }`,
    `-----BEGIN ${"PRIVATE" + " KEY"}-----`,
  ].join("\n");
  const types = new Set(textFindings(example).map(finding => finding.rule));
  for (const rule of ["credential-assignment", "credential-in-url", "email-address", "phone-link", "sensitive-identifier-field", "private-key"]) {
    assert.ok(types.has(rule), rule);
  }
  assert.equal(textFindings(["Contact tester@example.net.", "UID:sample" + "@" + "projectavinoc.com", ""].join("\n")).length, 0);
});

test("public privacy gate blocks an output leak without logging its value", () => {
  const directory = mkdtempSync(join(tmpdir(), "avinoc-privacy-test-"));
  const email = "private-test" + "@" + "fixture.example.test";
  try {
    writeFileSync(join(directory, "index.html"), "<p>" + email + "</p>");
    writeFileSync(join(directory, ".env"), "fixture=true");
    const entry = fileURLToPath(new URL("../scripts/check-public-privacy.mjs", import.meta.url));
    const result = spawnSync(process.execPath, [entry, "--output", directory], { encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /index.html:1 \[email-address\]/);
    assert.match(result.stderr, /\.env \[environment-file\]/);
    assert.ok(!result.stderr.includes(email));
  } finally {
    rmSync(directory, { force: true, recursive: true });
  }
});
