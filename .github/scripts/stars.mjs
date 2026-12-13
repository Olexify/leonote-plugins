// Counts each listed repository's GitHub stars and writes them into plugins.json with today's date.
// Leaves the file untouched when no count changed. Run by .github/workflows/stars.yml.
import fs from "node:fs";
const file = "plugins.json";
const list = JSON.parse(fs.readFileSync(file, "utf8"));
const headers = { accept: "application/vnd.github+json", "user-agent": "leonote-plugins-stars" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const seen = new Map();
let changed = false;
for (const row of list.plugins || []) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(row.repo || "")) continue;
  if (!seen.has(row.repo)) {
    const r = await fetch(`https://api.github.com/repos/${row.repo}`, { headers });
    seen.set(row.repo, r.ok ? (await r.json()).stargazers_count : null);
  }
  const n = seen.get(row.repo);
  if (Number.isInteger(n) && n !== row.stars) { row.stars = n; changed = true; }
}
if (changed) {
  list.updated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(file, JSON.stringify(list, null, 2));
}
console.log(changed ? "stars updated" : "no change");
