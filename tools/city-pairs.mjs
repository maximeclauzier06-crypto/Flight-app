// ---------------------------------------------------------------------------
// tools/city-pairs.mjs — makes the city-pair pages: "Brussels and Stockholm:
// where to meet halfway" (meet/brussels-stockholm.html...), the page that
// lists them all (city-pairs.html) and their lines in sitemap.xml.
//
// Run it with Node (version 18 or newer), from the site's folder:
//
//   node tools/city-pairs.mjs              today's prices, then every page
//   node tools/city-pairs.mjs --offline    the pages again from the prices saved
//                                          last time (after changing words or layout)
//   node tools/city-pairs.mjs --only=brussels-stockholm   new prices for one pair
//
// Once a month is enough. It asks the search function, as the home page does
// (the same public key, read from app.js), with `details=0`: only what
// Travelpayouts already gave us recently, about 2 new calls per question, so it
// never comes near the rate limit. These questions are not written to the
// anonymous search log (it only counts searches made on halfwaytrips.com).
// The prices are saved in tools/city-pairs-data.json; a pair whose question
// fails keeps its last prices.
//
// The pages take their top bar, footer and <head> from destinations.html
// (with ../ in front of the links, as they live in meet/): change those there,
// then run this again with --offline. Their look: "City-pair pages" in
// styles.css; their map: city-pairs.js.
// ---------------------------------------------------------------------------

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = join(ROOT, "tools", "city-pairs-data.json");
const SITE = "https://halfwaytrips.com";

// --- Which cities and pairs ----------------------------------------------------

// Each city with all its airports ("Stockholm (all airports)" in the search).
const CITIES = [
  { code: "LON", name: "London" },
  { code: "PAR", name: "Paris" },
  { code: "BRU", name: "Brussels" },
  { code: "BER", name: "Berlin" },
  { code: "STO", name: "Stockholm" },
  { code: "OSL", name: "Oslo" },
  { code: "MAD", name: "Madrid" },
  { code: "ROM", name: "Rome" },
  { code: "NCE", name: "Nice" },
];
// Left out: a short train ride or a short flight apart — nobody looks for a middle there.
const CLOSE = ["Brussels-Paris", "London-Paris", "Brussels-London", "Oslo-Stockholm", "Nice-Rome", "Berlin-Brussels", "Nice-Paris"];

// The stays asked about; each person's lowest price over all of them counts.
const STAYS = [
  { nights: "2", weekendOnly: "true" }, // a weekend
  { nights: "3", weekendOnly: "true" }, // a long weekend
  { nights: "7" },                      // a week
];
const SHOWN = 8;                       // meeting cities on a page
const MIN_PLACES = 3;                  // fewer than this: no page for the pair (yet)
const SKIP_COUNTRIES = new Set(["Russia", "Belarus"]); // fares there aren't bookable for most visitors
const PAUSE_MS = 1500;                 // between two questions

// --- Small helpers ---------------------------------------------------------------

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const eur = (n) => `€${n}`;
const slugOf = (name) => name.toLowerCase().replace(/[^a-z]+/g, "-");
const today = new Date().toISOString().slice(0, 10);
const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const byName = [...CITIES].sort((x, y) => x.name.localeCompare(y.name));
const PAIRS = [];
byName.forEach((a, i) => byName.slice(i + 1).forEach((b) => {
  if (!CLOSE.includes(`${a.name}-${b.name}`)) PAIRS.push({ a, b, slug: `${slugOf(a.name)}-${slugOf(b.name)}` });
}));

// --- Asking the search function ---------------------------------------------------

const appJs = readFileSync(join(ROOT, "app.js"), "utf8");
const SEARCH_URL = appJs.match(/const SEARCH_FUNCTION_URL = "([^"]+)"/)?.[1];
const KEY = appJs.match(/const SUPABASE_ANON_KEY =\s*"([^"]+)"/)?.[1];

async function ask(pair, stay) {
  const query = new URLSearchParams({
    origins: `${pair.a.code},${pair.b.code}`, counts: "1,1", currency: "eur", maxGapHours: "3",
    mode: "flexible", flexNights: "0", details: "0", ...stay,
  });
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(`${SEARCH_URL}?${query}`, { headers: { Authorization: `Bearer ${KEY}`, apikey: KEY } });
      const answer = await response.json();
      if (response.ok && !answer.error && !answer.debug?.rateLimited) return answer;
      console.log(`  ${pair.slug}, ${stay.nights} nights: ${answer.error ?? (answer.debug?.rateLimited ? "too many requests" : `HTTP ${response.status}`)} — again in a moment`);
    } catch (error) {
      console.log(`  ${pair.slug}, ${stay.nights} nights: ${error.message} — again in a moment`);
    }
    await sleep(20_000 * attempt);
  }
  return null;
}

// Per meeting city: each person's lowest return fare (per person), and
// whether they have a direct flight there.
function mergeAnswers(answers) {
  const byCode = new Map();
  for (const answer of answers) {
    const items = [
      ...answer.results.map((r) => ({ ...r, each: r.travelers.map((t) => ({ price: t.price, direct: t.transfers === 0 })) })),
      ...answer.goodPlaces.map((g) => ({ ...g, each: g.travelers.map((t) => ({ price: t.price, direct: t.direct })) })),
    ];
    for (const item of items) {
      if (SKIP_COUNTRIES.has(item.country) || item.lat == null || item.lon == null) continue;
      const place = byCode.get(item.destination) ?? {
        code: item.destination, name: item.destinationName, country: item.country,
        lat: +item.lat.toFixed(4), lon: +item.lon.toFixed(4), each: [null, null],
      };
      item.each.forEach((e, i) => {
        const known = place.each[i];
        place.each[i] = known ? { price: Math.min(known.price, e.price), direct: known.direct || e.direct } : { ...e };
      });
      byCode.set(item.destination, place);
    }
  }
  const all = [...byCode.values()]
    .filter((p) => p.each.every(Boolean))
    .map((p) => ({ ...p, total: p.each[0].price + p.each[1].price }))
    .sort((x, y) => x.total - y.total);
  return {
    places: all.slice(0, SHOWN),
    reachable: all.length,
    directForBoth: all.filter((p) => p.each.every((e) => e.direct)).length,
  };
}

async function fetchPair(pair) {
  const answers = [];
  for (const stay of STAYS) {
    const answer = await ask(pair, stay);
    if (!answer) return null;
    answers.push(answer);
    await sleep(PAUSE_MS);
  }
  const homes = answers[0].origins.map((o) => ({ code: o.code, name: o.name, lat: +o.lat.toFixed(4), lon: +o.lon.toFixed(4) }));
  return { updated: today, homes, ...mergeAnswers(answers) };
}

// --- The pages ------------------------------------------------------------------

const template = readFileSync(join(ROOT, "destinations.html"), "utf8").replace(/ aria-current="page"/g, "");
const VERSION = template.match(/styles\.css\?v=([^"]+)"/)[1];

// One page from destinations.html: its <head>, top bar and footer, our <main>.
function page({ title, description, canonical, main, end = "", up = "" }) {
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${canonical}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${canonical}`)
    .replace(/<main>[\s\S]*<\/main>/, `<main>${main}\n  </main>`)
    .replace("</body>", `${end}</body>`);
  // Pages in meet/: every link to our own files starts with ../
  if (up) html = html.replace(/((?:href|src)=")(?!https?:|\/|#|mailto:|data:)/g, `$1${up}`);
  return html;
}

const fromParams = (homes) => homes.map((h) => `from=${h.code}:${encodeURIComponent(h.name)}`).join("&");
const searchHref = (homes) => `index.html?${fromParams(homes)}&stay=weekend&go=1`;
const datesHref = (homes, p) => `index.html?${fromParams(homes)}&to=${p.code}&name=${encodeURIComponent(p.name)}&stay=weekend&go=1`;
const titleOf = (pair) => `${pair.a.name} and ${pair.b.name}`;

function pairPage(pair, d, related) {
  const [A, B] = d.homes;
  const [p1, p2, p3] = d.places;
  const names = `${pair.a.name} and ${pair.b.name}`;
  const second = d.directForBoth >= 3
    ? { n: d.directForBoth, words: "places with direct flights from both" }
    : { n: d.reachable, words: "places you can both fly to" };
  const directWords = (p) => {
    const [x, y] = p.each.map((e) => e.direct);
    if (x && y) return ` · direct<span class="cp-wide"> from both</span>`;
    if (x || y) return ` · direct from ${esc((x ? A : B).name)}`;
    return "";
  };
  const rows = d.places.map((p, i) => `
            <li data-n="${i + 1}">
              <span class="cp-n">${i + 1}</span>
              <strong>${esc(p.name)}<small>${esc(p.country)}</small></strong>
              <span class="cp-sum">${eur(p.total)}</span>
              <span class="cp-sub"><i class="cp-dot c0"></i>${eur(p.each[0].price)} · <i class="cp-dot c1"></i>${eur(p.each[1].price)}${directWords(p)}</span>
              <a class="cp-go" href="${esc(datesHref(d.homes, p))}" data-umami-event="city-pair-dates" data-umami-event-pair="${pair.slug}" data-umami-event-to="${p.code}">Compare dates →</a>
            </li>`).join("");
  const main = `
    <section class="page-hero">
      <div class="hero-badge">CITY PAIRS</div>
      <h1>${esc(names)}: where to meet halfway</h1>
      <p>Living in ${esc(names)}? Here are the cities you can all fly to for the lowest total price — for couples, friends and family.</p>
    </section>

    <!-- Made by tools/city-pairs.mjs from the prices in tools/city-pairs-data.json: change the words there, not here -->
    <article class="doc">
      <div class="cp-flow">
        <div class="cp-top">
          <div class="cp-fact"><b>${eur(p1.total)}</b><span>for both of you, at the cheapest</span></div>
          <div class="cp-fact"><b>${second.n}</b><span>${second.words}</span></div>
          <div class="cp-live">
            <div><b>Find where to meet</b><span>From ${esc(names)}, on your dates</span></div>
            <a class="btn" href="${esc(searchHref(d.homes))}" data-umami-event="city-pair-search" data-umami-event-pair="${pair.slug}">See live prices <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <p class="lead cp-intro">From ${esc(names)}, the cheapest place to meet right now is <strong>${esc(p1.name)}</strong>.</p>
        <h2 class="cp-h2">The cheapest places to meet</h2>
        <div class="cp-split">
          <div class="cp-map-box"><svg class="cp-map" id="cp-map" role="img" aria-label="Map of ${esc(names)} and the cheapest places to meet"></svg></div>
          <ol class="cp-list">${rows}
          </ol>
        </div>
      </div>
      <p class="small cp-note">The lowest return fares per person we found recently, in euros, for flights with at most one stop (<i class="cp-dot c0"></i>from ${esc(A.name)}, <i class="cp-dot c1"></i>from ${esc(B.name)}). Prices change every day: the search shows today's prices for your own dates. Updated ${longDate(d.updated)}.</p>

      <h2>Other city pairs</h2>
      <div class="cp-pairs">${related.map((r) => `<a href="meet/${r.slug}.html">${esc(titleOf(r))}</a>`).join("")}<a class="cp-all" href="city-pairs.html">All city pairs →</a></div>
    </article>`;
  const mapData = {
    homes: d.homes.map((h) => ({ name: h.name, lat: h.lat, lon: h.lon })),
    places: d.places.map((p, i) => ({ n: i + 1, name: p.name, lat: p.lat, lon: p.lon, total: p.total, href: `../${datesHref(d.homes, p)}` })),
  };
  const end = `  <!-- The map (city-pairs.js): its data, and the two small map libraries the home page uses too -->
  <script type="application/json" id="cp-data">${JSON.stringify(mapData).replace(/</g, "\\u003c")}</script>
  <script src="https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js" defer></script>
  <script src="https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/dist/d3-geo.min.js" defer></script>
  <script src="https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js" defer></script>
  <script src="city-pairs.js?v=${VERSION}" defer></script>
`;
  return page({
    title: `${names}: where to meet halfway — Halfway Trips`,
    description: `Living in ${names}? The cheapest places to meet: ${p1.name} (${eur(p1.total)} for both of you), ${p2.name} and ${p3.name}. Compare live prices for your dates.`,
    canonical: `${SITE}/meet/${pair.slug}.html`,
    main, end, up: "../",
  }).replace(/href="\.\.\/meet\//g, 'href="'); // (links between pair pages stay in meet/)
}

function listPage(made, data) {
  const cards = made.map((pair) => {
    const d = data.pairs[pair.slug];
    const [p1] = d.places;
    const direct = d.directForBoth >= 3 ? ` · ${d.directForBoth} places with direct flights from both` : "";
    return `
        <a class="dest-card" href="meet/${pair.slug}.html"><span class="dc-city">${esc(titleOf(pair))}</span><span class="dc-country">Cheapest right now: ${esc(p1.name)}</span><span class="dc-why">${eur(p1.total)} for both of you${direct}.</span><span class="dc-go">See where to meet →</span></a>`;
  }).join("");
  const cities = CITIES.map((c) => c.name);
  const main = `
    <section class="page-hero">
      <div class="hero-badge">CITY PAIRS</div>
      <h1>Where to meet halfway: popular city pairs</h1>
      <p>Living in two of Europe's big cities? Pick your two to see the cheapest places to meet, with the price for both of you.</p>
    </section>

    <!-- Made by tools/city-pairs.mjs: change the words there, not here -->
    <article class="doc">
      <p class="lead">Between ${esc(cities.slice(0, -1).join(", "))} and ${esc(cities.at(-1))}: each page shows the cities you can both fly to for the lowest total price, on a map.</p>
      <div class="dest-grid">${cards}
      </div>
      <p class="small cp-note">The lowest return fares per person we found recently, in euros. Updated ${longDate(today)}.</p>

      <div class="cta-box">
        <p>Your cities aren't here? The search works from any airport</p>
        <a class="btn" href="index.html">Find where to meet <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  return page({
    title: "City pairs: where to meet halfway — Halfway Trips",
    description: `Where to meet halfway between two of Europe's big cities — ${cities.join(", ")} — with the price for both of you.`,
    canonical: `${SITE}/city-pairs.html`,
    main,
  });
}

// The pages' lines in sitemap.xml, between two markers (added the first time).
function updateSitemap(made, data) {
  const file = join(ROOT, "sitemap.xml");
  const START = "  <!-- City pairs: written by tools/city-pairs.mjs -->";
  const END = "  <!-- end of city pairs -->";
  const lines = [
    `  <url><loc>${SITE}/city-pairs.html</loc><lastmod>${today}</lastmod></url>`,
    ...made.map((p) => `  <url><loc>${SITE}/meet/${p.slug}.html</loc><lastmod>${data.pairs[p.slug].updated}</lastmod></url>`),
  ];
  const block = [START, ...lines, END].join("\n");
  let xml = readFileSync(file, "utf8");
  xml = xml.includes(START)
    ? xml.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block)
    : xml.replace("</urlset>", `${block}\n</urlset>`);
  writeFileSync(file, xml);
}

// --- Run --------------------------------------------------------------------------

const offline = process.argv.includes("--offline");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const data = existsSync(DATA_FILE) ? JSON.parse(readFileSync(DATA_FILE, "utf8")) : { pairs: {} };

if (!offline) {
  if (!SEARCH_URL || !KEY) throw new Error("Couldn't find the search function's address and key in app.js");
  for (const pair of PAIRS) {
    if (only && pair.slug !== only) continue;
    const fresh = await fetchPair(pair);
    if (fresh) {
      data.pairs[pair.slug] = fresh;
      console.log(`${pair.slug}: ${fresh.places.map((p) => `${p.name} ${eur(p.total)}`).join(", ")}`);
    } else {
      console.log(`${pair.slug}: no answer — ${data.pairs[pair.slug] ? "keeps its last prices" : "no page yet"}`);
    }
  }
  writeFileSync(DATA_FILE, `${JSON.stringify(data, null, 1)}\n`);
}

const made = PAIRS.filter((pair) => {
  const d = data.pairs[pair.slug];
  if (d && d.places.length >= MIN_PLACES) return true;
  console.log(`${pair.slug}: ${d ? "not enough places yet" : "no prices yet"} — no page`);
  return false;
});
mkdirSync(join(ROOT, "meet"), { recursive: true });
for (const pair of made) {
  const related = made.filter((r) => r !== pair && [r.a, r.b].some((c) => c === pair.a || c === pair.b));
  writeFileSync(join(ROOT, "meet", `${pair.slug}.html`), pairPage(pair, data.pairs[pair.slug], related));
}
writeFileSync(join(ROOT, "city-pairs.html"), listPage(made, data));
updateSitemap(made, data);
console.log(`\n${made.length} pair pages in meet/, plus city-pairs.html and sitemap.xml.`);
