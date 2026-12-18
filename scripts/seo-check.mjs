// Read-only SEO / indexing check of a deployed site. Sends GET requests only;
// writes nothing anywhere (unlike `npm run smoke`).
//
//   npm run seo:check                                     # expects: launched production site
//   npm run seo:check -- https://ourway-activities.gr prelaunch   # Coming Soon still on
//   npm run seo:check -- https://our-way-activities-website.vercel.app test   # test copy
//
// Modes: "launched" (default) → pages indexable, canonical + hreflang on the
// official domain, sitemap advertised, unknown URLs 404.
// "prelaunch" / "test" → every page carries noindex, robots.txt has no sitemap.
const BASE = (process.argv[2] || "https://ourway-activities.gr").replace(/\/$/, "");
const MODE = process.argv[3] || "launched";
const OFFICIAL = "https://ourway-activities.gr";
const launched = MODE === "launched";

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`);
};
const get = (path) => fetch(BASE + path, { redirect: "manual", headers: { "User-Agent": "ourway-seo-check" } });
const tag = (html, re) => html.match(re)?.[1] ?? null;

const pages = ["/el", "/en", "/el/activities", "/en/activities", "/el/journeys", "/el/tailor-made", "/en/tailor-made", "/el/gallery", "/el/contact"];

for (const path of pages) {
  const r = await get(path);
  const html = await r.text();
  const xRobots = r.headers.get("x-robots-tag") ?? "";
  const metaRobots = tag(html, /<meta name="robots" content="([^"]+)"/) ?? "";
  const noindex = /noindex/i.test(xRobots + " " + metaRobots);
  const canonical = tag(html, /<link rel="canonical" href="([^"]+)"/);
  const lang = tag(html, /<html[^>]*\slang="([^"]+)"/);
  const hreflangs = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => m[1]);

  check(`${path} 200`, r.status === 200, `status ${r.status}`);
  if (launched) {
    check(`${path} indexable`, !noindex, noindex ? `x-robots="${xRobots}" meta="${metaRobots}"` : "");
    check(`${path} canonical`, canonical === `${OFFICIAL}${path}`, canonical ?? "missing");
    check(`${path} html lang`, lang === path.split("/")[1], lang ?? "missing");
    check(`${path} hreflang el/en/x-default`, ["el", "en", "x-default"].every((l) => hreflangs.includes(l)), hreflangs.join(",") || "none");
  } else {
    check(`${path} noindex`, noindex, `x-robots="${xRobots}" meta="${metaRobots}"`);
  }
}

const robots = await (await get("/robots.txt")).text();
const advertised = /^Sitemap:/im.test(robots);
check("robots.txt sitemap line", launched ? advertised : !advertised, advertised ? "advertised" : "not advertised");
check("robots.txt does not block the site", !/^Disallow:\s*\/\s*$/im.test(robots));

if (launched) {
  const sm = await get("/sitemap.xml");
  const xml = await sm.text();
  check("sitemap.xml 200", sm.status === 200, `status ${sm.status}`);
  check("sitemap uses the official domain", xml.includes(`<loc>${OFFICIAL}/el</loc>`) && !/vercel\.app|netlify\.app|localhost/.test(xml));
  check("sitemap has no admin/preview URLs", !/\/admin|\/preview\//.test(xml));
  const nf = await get("/el/this-page-does-not-exist");
  check("unknown URL returns 404", nf.status === 404, `status ${nf.status}`);
}

const admin = await get("/admin/login");
check("admin login noindex", /noindex/i.test((admin.headers.get("x-robots-tag") ?? "") + (await admin.text())));

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} passed (${MODE}, ${BASE})`);
process.exit(failed ? 1 : 0);
