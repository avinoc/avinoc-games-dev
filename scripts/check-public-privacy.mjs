import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const rules = [
  ["private-key", /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/g],
  ["service-token", /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{35,}|(?:AKIA|ASIA)[A-Z0-9]{16}|xox[baprs]-[A-Za-z0-9-]{15,}|sk-(?:proj-|live_|ant-|svcacct-)[A-Za-z0-9_-]{24,}|AIza[A-Za-z0-9_-]{35})\b/g],
  ["credential-in-url", /\b(?:https?|postgres(?:ql)?|mysql|mongodb(?:\+srv)?|rediss?):\/\/[^\s:/@]+:[^\s/@]+@[^\s/]+/gi],
  ["credential-assignment", /(?:^|[^\w-])(?:["']?)(?:password|passwd|api[_-]?key|client[_-]?secret|access[_-]?token|refresh[_-]?token|poesessid|aws_secret_access_key)(?:["']?)\s*[:=]\s*["']([A-Za-z0-9_./+$@!~%-]{8,})["']/gim,
    m => !/^(?:your[_-]|example[_-]|placeholder|redacted|access_token$|refresh_token$)/i.test(m[1])],
  ["env-credential-assignment", /^\s*(?:PASSWORD|PASSWD|API_KEY|CLIENT_SECRET|ACCESS_TOKEN|REFRESH_TOKEN|POESESSID|AWS_SECRET_ACCESS_KEY)\s*=\s*([A-Za-z0-9_./+$@!~%-]{8,})\s*$/gm,
    m => !/^(?:your[_-]|example[_-]|placeholder|redacted)/i.test(m[1])],
  ["email-address", /[a-z0-9.!#$%&'*+/=?^_`{|}~-]+(?:@|%40|&#0*64;|&#x0*40;)[a-z0-9.-]+\.[a-z]{2,63}\b/gi,
    m => !/(?:@|%40|&#0*64;|&#x0*40;)(?:example\.(?:com|org|net)|[a-z0-9.-]+\.invalid)$/i.test(m[0]) && !(m[0].endsWith("@projectavinoc.com") && /(?:^|[\n"`])UID:[^\r\n]*$/i.test(m.input.slice(Math.max(0, m.index - 100), m.index)))],
  ["phone-link", /\btel:\+?\d[\d ().-]{6,}\d/g],
  ["phone-number", /(?<![\d\w])(?:\+1[ .-])?(?:\(\d{3}\)[ ]?|\d{3}[ .-])\d{3}[ .-]\d{4}(?![\d\w])/g],
  ["sensitive-identifier-field", /["'](?:ssn|socialSecurityNumber|passportNumber|driverLicen[cs]e(?:Number)?|homeAddress|streetAddress|creditCardNumber|routingNumber)["']\s*:\s*["'][^"'\r\n]{4,}/gi],
];

function withoutAstroAssetNames(text) {
  // Generated route CSS filenames, not addresses. Preserve line numbers.
  return text.replace(/\b[\w-]+@_@astro\.[A-Za-z0-9_-]{8}\.css\b/g, "[generated style name]");
}

export function textFindings(text) {
  text = withoutAstroAssetNames(text);
  const results = [];
  for (const [rule, pattern, accepts] of rules) {
    for (const match of text.matchAll(pattern)) {
      if (accepts && !accepts(match)) continue;
      const line = text.slice(0, match.index).split("\n").length;
      results.push({ rule, line });
      if (results.length >= 100) return results;
    }
  }
  return results;
}

function pathFinding(path) {
  const name = basename(path).toLowerCase();
  if ((name === ".env" || name.startsWith(".env.")) && !/\.(?:example|sample|template)$/.test(name)) return "environment-file";
  if (/\.(?:pem|key|p12|pfx|jks|kdbx|sqlite3?|har)$/.test(name) || /^(?:id_rsa|id_ed25519|\.netrc|\.git-credentials|credentials\.json|service-account\.json)$/.test(name)) return "private-file-type";
  if (/(?:^|\/)character[-_]export(?:er|s)?(?:[./_-]|$)/i.test(path) ||
      /^(?:bank|character|combat_achievements)\.json$/.test(name) ||
      /(?:^|\/)(?:private|agent_notes|dream_notes|internal-notes)(?:\/|$)/i.test(path)) return "private-export-or-notes";
  return null;
}

function* walk(root, relative = "") {
  for (const entry of readdirSync(join(root, relative), { withFileTypes: true })) {
    const path = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) yield* walk(root, path);
    else yield path;
  }
}

export function scan(root, paths) {
  const issues = [];
  for (const path of paths) {
    const riskyName = textFindings(path).length > 0;
    const displayPath = riskyName || /[\x00-\x1f\x7f]/.test(path) ? "[redacted filename]" : path;
    const blockedType = pathFinding(path);
    if (riskyName) issues.push({ path: displayPath, rule: "sensitive-filename" });
    if (blockedType) issues.push({ path: displayPath, rule: blockedType });
    const absolute = join(root, path);
    let stat;
    try { stat = lstatSync(absolute); } catch (err) {
      if (err.code === "ENOENT") continue; // A tracked file may be intentionally deleted in the candidate.
      throw err;
    }
    if (stat.isSymbolicLink()) {
      issues.push({ path: displayPath, rule: "unreviewed-symlink" });
      continue;
    }
    if (!stat.isFile() || blockedType) continue;
    const data = readFileSync(absolute);
    if (basename(path).toLowerCase() === ".npmrc" &&
        data.toString("utf8").trim() !== "legacy-peer-deps=true") {
      issues.push({ path: displayPath, rule: "review-npm-configuration" });
    }
    if (data.includes(0)) continue; // Binary contents require the media review checklist.
    // One known Pagefind vendor bundle contains upstream contributor addresses.
    // An updated or modified bundle must be reviewed; other rule classes still apply.
    const knownVendorCredits = path === "pagefind/pagefind-ui.js" &&
      createHash("sha256").update(data).digest("hex") === "e8bcce26c676fd7530b2ed77993b783e8b9efdd992047643c352bb9c6b849777";
    for (const finding of textFindings(data.toString("utf8"))) {
      if (knownVendorCredits && finding.rule === "email-address") continue;
      issues.push({ path: displayPath, ...finding });
    }
  }
  return issues;
}

function main(args) {
  const [mode, directory = "."] = args;
  if (!["--source", "--output"].includes(mode)) throw Error("Use --source [checkout] or --output [built site].");
  const root = resolve(directory);
  const paths = mode === "--output" ? walk(root) : new Set(
    execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" })
      .split("\0").filter(path => path && path !== "node_modules")
    );
  const results = scan(root, paths);
  if (results.length) {
    // Never write snippets, matched values, or unsafe filenames to CI logs.
    for (const { path, rule, line } of results) console.error(`${path}${line ? `:${line}` : ""} [${rule}]`);
    console.error(`Privacy gate blocked: ${results.length} potential finding(s). Review locally; don't copy matched data into logs.`);
    process.exitCode = 1;
  } else {
    console.log(`Privacy gate passed (${mode.slice(2)} text and file names; media review is separate).`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)); } catch {
    console.error("Privacy gate could not complete. Check the checkout or build input locally before publishing.");
    process.exitCode = 2;
  }
}
