// ---------------------------------------------------------------------------
// city-pairs.js — the map on a city-pair page (meet/brussels-stockholm.html...).
//
// The page holds its own data (<script type="application/json" id="pp-data">,
// written by tools/city-pairs.mjs): the two home cities and the cheapest
// places to meet. This draws them on a map of Europe — real countries, as on
// the home page (d3-geo and topojson-client, loaded by the page from a CDN) —
// at the map box's own size: on computers it is as tall as the list beside it.
//
// Pointing at a city (in the list or on the map) lights its row, makes its dot
// bigger and moves the two dotted routes there; a dot opens "Compare dates".
// Without the libraries (no internet...) the page simply has no map: the list
// says everything.
// ---------------------------------------------------------------------------

(() => {
  const box = document.querySelector(".pp-map-box");
  const svg = document.getElementById("pp-map");
  const source = document.getElementById("pp-data");
  if (!box || !svg || !source || typeof d3 === "undefined" || typeof topojson === "undefined") return;

  const WORLD_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json";
  const data = JSON.parse(source.textContent);
  const rows = [...document.querySelectorAll(".pp-list li")];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

  let land = null;
  let borders = null;
  let proj = null;
  let focused = 1;

  // A gentle curve from one point to another (as the routes on the home page)
  function curve([x1, y1], [x2, y2]) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    return `M${x1} ${y1} Q${mx - dy * 0.15} ${my + dx * 0.15} ${x2} ${y2}`;
  }

  // The whole map, drawn to the box's size.
  function draw() {
    const W = Math.round(box.clientWidth), H = Math.round(box.clientHeight);
    if (!W || !H) return;
    const small = W < 500; // phones: smaller dots, names without prices
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const points = [...data.homes, ...data.places].map((p) => [p.lon, p.lat]);
    const side = small ? 34 : 60;
    proj = d3.geoMercator().fitExtent([[side, 40], [W - side, H - 36]], { type: "MultiPoint", coordinates: points });
    const path = d3.geoPath(proj);
    let out = `<path class="land" d="${path(land)}"></path><path class="borders" d="${path(borders)}"></path>`;
    out += '<path class="pp-route c0" id="pp-r0"></path><path class="pp-route c1" id="pp-r1"></path>';

    // Every dot first, then each name where it covers no dot and no other
    // name: on the right, else on the left, above or below.
    const pin = small ? 9 : 11;
    const dots = [
      ...data.homes.map((h, i) => ({ ...h, home: true, i, r: 7 })),
      ...data.places.map((p) => ({ ...p, r: pin + 3 })),
    ].map((d) => {
      const [x, y] = proj([d.lon, d.lat]);
      return { ...d, x, y };
    });
    const taken = dots.map((d) => ({ x: d.x - d.r, y: d.y - d.r, w: 2 * d.r, h: 2 * d.r }));
    const overlaps = (b) =>
      b.x < 4 || b.y < 4 || b.x + b.w > W - 4 || b.y + b.h > H - 4 ||
      taken.some((o) => b.x < o.x + o.w + 5 && o.x - 5 < b.x + b.w && b.y < o.y + o.h + 3 && o.y - 3 < b.y + b.h);
    let labels = "";
    for (const d of dots) {
      const size = d.home ? 14 : small ? 12 : 13;
      const words = d.home || small ? d.name : `${d.name} €${d.total}`;
      const w = words.length * size * 0.6, h = size * 1.1, gap = d.r + 7, vgap = d.r + 4;
      const spots = [
        { x: d.x + gap, y: d.y - h / 2, anchor: "start", tx: d.x + gap },
        { x: d.x - gap - w, y: d.y - h / 2, anchor: "end", tx: d.x - gap },
        { x: d.x - w / 2, y: d.y - vgap - h, anchor: "middle", tx: d.x },
        { x: d.x - w / 2, y: d.y + vgap, anchor: "middle", tx: d.x },
      ];
      const spot = spots.find((s) => !overlaps({ x: s.x, y: s.y, w, h })) ?? spots[0];
      taken.push({ x: spot.x, y: spot.y, w, h });
      labels += `<text text-anchor="${spot.anchor}" style="font-size:${size}px" x="${spot.tx}" y="${spot.y + h * 0.8}">${esc(words)}</text>`;
    }
    for (const d of dots) {
      out += d.home
        ? `<circle class="pp-home c${d.i}" cx="${d.x}" cy="${d.y}" r="${d.r}"></circle>`
        : `<a class="pin" data-n="${d.n}" href="${esc(d.href)}" aria-label="${esc(d.name)}: compare dates">` +
          `<circle class="pp-meet-halo" cx="${d.x}" cy="${d.y}" r="${d.r}"></circle>` +
          `<circle class="pp-meet" cx="${d.x}" cy="${d.y}" r="${pin}"></circle>` +
          `<text class="pin-n" style="font-size:${small ? 10 : 11}px" x="${d.x}" y="${d.y + 4}" text-anchor="middle">${d.n}</text></a>`;
    }
    svg.innerHTML = out + labels;
    svg.querySelectorAll(".pin").forEach((p) => {
      p.addEventListener("mouseenter", () => focus(Number(p.dataset.n)));
      p.addEventListener("mouseleave", () => focus(1));
    });
    focus(focused);
  }

  // One meeting city in focus: its row lit, its dot bigger, the two routes going there.
  function focus(n) {
    if (!proj) return;
    focused = n;
    const place = data.places[n - 1];
    const to = proj([place.lon, place.lat]);
    data.homes.forEach((h, i) => svg.querySelector(`#pp-r${i}`).setAttribute("d", curve(proj([h.lon, h.lat]), to)));
    svg.querySelectorAll(".pin").forEach((p) => p.classList.toggle("on", Number(p.dataset.n) === n));
    rows.forEach((r) => r.classList.toggle("on", Number(r.dataset.n) === n));
  }

  rows.forEach((r) => {
    r.addEventListener("mouseenter", () => focus(Number(r.dataset.n)));
    r.addEventListener("mouseleave", () => focus(1));
  });

  fetch(WORLD_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((world) => {
      land = topojson.feature(world, world.objects.land);
      borders = topojson.mesh(world, world.objects.countries, (a, b) => a !== b);
      draw();
      let wait;
      addEventListener("resize", () => {
        clearTimeout(wait);
        wait = setTimeout(draw, 150);
      });
    })
    .catch(() => {
      // no map: the list takes the whole width
      box.parentElement.style.gridTemplateColumns = "1fr";
      box.remove();
    });
})();
