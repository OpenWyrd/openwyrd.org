// openwyrd.org build script.
//
// Reads `src/*.md` (local pages), fetches mirrored markdown from sibling
// public repos (openwyrd/mop), renders to HTML using a single template,
// and writes to `dist/`. Path mapping per README.md.
//
// No CF Pages framework preset — pure static output. Direct-upload safe.

import { readFile, writeFile, readdir, mkdir, copyFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname, basename, extname, relative } from "node:path";
import { Marked } from "marked";

const SRC = "src";
const PUBLIC_DIR = "public";
const DIST = "dist";

// Each entry: { route, source }
//   route   — URL path under /
//   source  — { type: "local", path } | { type: "remote", url }
const ROUTES = [
  { route: "/", source: { type: "local", path: "src/index.md" } },
  {
    route: "/manifesto",
    source: {
      type: "remote",
      url: "https://raw.githubusercontent.com/openwyrd/mop/main/MANIFESTO.md",
    },
  },
  {
    route: "/spec",
    source: {
      type: "remote",
      url: "https://raw.githubusercontent.com/openwyrd/mop/main/spec/MOP-001.md",
    },
  },
  {
    route: "/governance",
    source: {
      type: "remote",
      url: "https://raw.githubusercontent.com/openwyrd/mop/main/governance/CHARTER.md",
    },
  },
  {
    route: "/canary",
    source: {
      type: "remote",
      url: "https://raw.githubusercontent.com/openwyrd/mop/main/CANARY.md",
    },
  },
];

const NAV = [
  { href: "/", label: "Home" },
  { href: "/manifesto", label: "Manifesto" },
  { href: "/spec", label: "Spec" },
  { href: "/governance", label: "Governance" },
  { href: "/canary", label: "Canary" },
];

const md = new Marked({ gfm: true, breaks: false });

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n")) return { frontmatter: {}, body: raw };
  const end = raw.indexOf("\n---\n", 4);
  if (end === -1) return { frontmatter: {}, body: raw };
  const block = raw.slice(4, end);
  const body = raw.slice(end + 5);
  const fm = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^([\w-]+):\s*(.*)$/);
    if (m) fm[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return { frontmatter: fm, body };
}

function extractTitle(body, frontmatter) {
  if (frontmatter.title) return frontmatter.title;
  const m = body.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : "OpenWyrd";
}

function htmlTemplate({ title, content, route }) {
  const navHtml = NAV.map(({ href, label }) => {
    const active = href === route || (href !== "/" && route.startsWith(href));
    return `<a href="${href}" class="nav-link${active ? " active" : ""}">${label}</a>`;
  }).join("");
  const escapedTitle = title.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>${escapedTitle}${title === "OpenWyrd" ? "" : " · OpenWyrd"}</title>
<meta property="og:site_name" content="OpenWyrd">
<meta property="og:title" content="${escapedTitle}">
<meta property="og:type" content="website">
<link rel="stylesheet" href="/site.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head>
<body>
<header class="site-header">
  <a href="/" class="brand">OpenWyrd</a>
  <nav class="site-nav">${navHtml}</nav>
</header>
<main class="prose">
${content}
</main>
<footer class="site-footer">
  <p>Wire spec, conformance, governance — all open. <a href="https://github.com/openwyrd">github.com/openwyrd</a>.</p>
</footer>
</body>
</html>
`;
}

async function fetchSource(source) {
  if (source.type === "local") {
    return await readFile(source.path, "utf8");
  }
  const res = await fetch(source.url);
  if (!res.ok) throw new Error(`fetch ${source.url}: ${res.status}`);
  return await res.text();
}

function routeToPath(route) {
  if (route === "/") return "index.html";
  return `${route.slice(1)}/index.html`;
}

async function copyPublic() {
  if (!existsSync(PUBLIC_DIR)) return;
  const entries = await readdir(PUBLIC_DIR, { withFileTypes: true, recursive: true });
  for (const e of entries) {
    if (!e.isFile()) continue;
    const rel = relative(PUBLIC_DIR, join(e.parentPath, e.name));
    const out = join(DIST, rel);
    await mkdir(dirname(out), { recursive: true });
    await copyFile(join(e.parentPath, e.name), out);
  }
}

async function build() {
  await mkdir(DIST, { recursive: true });
  await copyPublic();

  for (const { route, source } of ROUTES) {
    const raw = await fetchSource(source);
    const { frontmatter, body } = parseFrontmatter(raw);
    const title = extractTitle(body, frontmatter);
    const html = await md.parse(body);
    const page = htmlTemplate({ title, content: html, route });
    const out = join(DIST, routeToPath(route));
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, page);
    console.log(`  ${route.padEnd(16)} → ${routeToPath(route)}`);
  }

  console.log(`\n✓ built ${ROUTES.length} pages → ${DIST}/`);
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
