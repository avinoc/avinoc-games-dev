import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = new URL("../dist/", import.meta.url);
const origin = "https://projectavinoc.com";
const urls = new Set();
const xml = (v) => v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

async function scan(folder) {
  for (const entry of await readdir(folder, {withFileTypes:true})) {
    if (entry.name.startsWith(".") || entry.name.startsWith("_")) continue;
    const path = join(folder, entry.name);
    if (entry.isDirectory()) await scan(path);
    else if (entry.name === "index.html") {
      const page = await readFile(path, "utf8");
      const canonical = page.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
      if (!canonical) continue;
      const url = new URL(canonical.replaceAll("&amp;", "&"));
      if (url.origin !== origin || url.search || url.hash || /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(page)) continue;
      urls.add(url.href);
    }
  }
}
await scan(fileURLToPath(dir));
if (!urls.has(origin+"/") || !urls.has(origin+"/tools/")) throw new Error("Sitemap is missing release entry points.");
await writeFile(new URL("sitemap.xml", dir), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map((url)=>'  <url><loc>'+xml(url)+'</loc></url>').join("\n")+'\n</urlset>\n');
const isStaging = process.env.GITHUB_REF_NAME === "dev";
await writeFile(new URL("robots.txt", dir), isStaging ? "User-agent: *\nDisallow: /\n" : "User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n");
console.log("Sitemap: "+urls.size+" canonical pages.");
