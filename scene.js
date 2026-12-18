// Das Wetterbild von elenii.org
// Wetterdaten: Open-Meteo (https://open-meteo.com), kostenlos und ohne Schlüssel.
// Zum Ausprobieren kann man an die Adresse z. B. ?wetter=regen&zeit=nacht anhängen.
//   wetter: klar, wolkig, bedeckt, regen, schnee, nebel, gewitter
//   zeit:   tag, morgen, abend, nacht
(function () {
  "use strict";

  // Absichtlich nur grob (ganze Grad), damit kein genauer Ort erkennbar ist.
  const WETTER_GEBIET = { lat: 49, lon: 7 };
  const ZEITZONE = "Europe/Paris";
  const API =
    "https://api.open-meteo.com/v1/forecast?latitude=" + WETTER_GEBIET.lat +
    "&longitude=" + WETTER_GEBIET.lon +
    "&current=temperature_2m,is_day,weather_code,cloud_cover,wind_speed_10m" +
    "&daily=sunrise,sunset" +
    "&timezone=" + encodeURIComponent(ZEITZONE) + "&forecast_days=1";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const svg = $("world");

  function el(name, attrs, parent) {
    const node = document.createElementNS(SVG_NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  // Stil-Variante zum Vergleich: ?stil=erwachsen
  const ERWACHSEN = new URLSearchParams(location.search).get("stil") === "erwachsen";
  if (ERWACHSEN) document.documentElement.classList.add("erwachsen");

  // ---------- Feste Teile der Landschaft ----------

  // Baumreihen links und rechts vom Haus
  const trees = $("l-trees");
  function treeRow(from, to) {
    for (let x = from; x < to; x += 170 + rand() * 70) {
      const base = 512 + rand() * 6;
      if (rand() < 0.18) {
        // Tanne: drei weiche Stufen
        const h = 150 + rand() * 40, w = h * 0.4;
        el("rect", { x: x - 3, y: base - 14, width: 6, height: 14, rx: 2 }, trees);
        for (let k = 0; k < 3; k++) {
          const top = base - h + k * h * 0.26, bot = base - 10 - (2 - k) * h * 0.18;
          const ww = w * (0.55 + k * 0.22);
          el("path", { d: `M${x} ${top} Q ${x + ww * 0.2} ${top + 6} ${x + ww} ${bot} Q ${x} ${bot + 8} ${x - ww} ${bot} Q ${x - ww * 0.2} ${top + 6} ${x} ${top} Z` }, trees);
        }
        el("path", { d: `M${x} ${base - h + 4} Q ${x + w * 0.3} ${base - h * 0.6} ${x + w * 0.7} ${base - 22}`, fill: "none", stroke: "#fff", "stroke-width": 3, opacity: 0.1, "stroke-linecap": "round" }, trees);
        continue;
      }
      const r = 62 + rand() * 18;
      el("rect", { x: x - 4, y: base - r * 0.9, width: 8, height: r * 0.9, rx: 3 }, trees);
      const blobs = [[0, -1.3, 1], [-0.6, -1.0, 0.7], [0.62, -1.02, 0.72], [0.1, -1.75, 0.62]];
      blobs.forEach(([dx, dy, rr]) => el("circle", { cx: x + dx * r, cy: base + dy * r, r: rr * r }, trees));
      // Licht oben links, Schatten unten rechts, ein paar Blätter
      el("circle", { cx: x - r * 0.3, cy: base - r * 1.7, r: r * 0.42, fill: "#fff", opacity: 0.09 }, trees);
      el("circle", { cx: x + r * 0.55, cy: base - r * 0.85, r: r * 0.5, fill: "#000", opacity: 0.1 }, trees);
      for (let k = 0; k < 9; k++) {
        el("ellipse", { cx: x + (rand() - 0.5) * r * 1.4, cy: base - r * (1 + rand() * 0.9), rx: 5, ry: 3, fill: "#fff", opacity: 0.08, transform: `rotate(${(rand() * 80 - 40).toFixed(0)})`, "transform-box": "fill-box", "transform-origin": "center" }, trees);
      }
    }
  }
  treeRow(60, 1340);

  // Steinmauer vor dem Garten: flache, geschichtete Bruchsteine wie bei uns
  const wall = $("fence");
  wall.removeAttribute("stroke");
  const SLATE = ["#8e959b", "#a3a9ad", "#7b8288", "#b5babd", "#969c98", "#6f767c", "#aab0aa"];
  const wallTop = (x) => 676 + (x - 100) * 0.012;
  function stoneWall(x0, x1) {
    const top = (x) => wallTop(x), H = 50;
    // Fugen (dunkel) als Grund
    el("path", { d: `M${x0} ${top(x0)} L${x1} ${top(x1)} V${top(x1) + H} L${x0} ${top(x0) + H} Z`, fill: "#4f5559" }, wall);
    let y = 0;
    while (y < H - 3) {
      const rh = Math.min(5 + rand() * 6, H - y);
      let x = x0 + rand() * 6;
      while (x < x1 - 4) {
        const w = Math.min(14 + rand() * 34, x1 - x);
        const c = SLATE[Math.floor(rand() * SLATE.length)];
        el("rect", { x: (x + 0.8).toFixed(1), y: (top(x) + y + 0.8).toFixed(1), width: (w - 1.6).toFixed(1), height: (rh - 1.6).toFixed(1), rx: 1.6, fill: c }, wall);
        if (rand() < 0.35) el("rect", { x: (x + 2).toFixed(1), y: (top(x) + y + 1).toFixed(1), width: (w * 0.5).toFixed(1), height: 1.4, fill: "#fff", opacity: 0.18 }, wall);
        x += w;
      }
      y += rh;
    }
    // Abdeckung oben: etwas größere Steine, hell vom Himmel beleuchtet
    let x = x0 - 2;
    while (x < x1) {
      const w = Math.min(26 + rand() * 20, x1 + 2 - x);
      el("path", { d: `M${x + 0.8} ${top(x) - 1} L${x + w - 0.8} ${top(x + w) - 1} L${x + w - 3} ${top(x + w) - 8} L${x + 3} ${top(x) - 8} Z`, fill: SLATE[Math.floor(rand() * 3) + 1] }, wall);
      el("path", { d: `M${x + 3} ${top(x) - 8} L${x + w - 3} ${top(x + w) - 8}`, stroke: "#fff", "stroke-width": 1.5, opacity: 0.25 }, wall);
      x += w;
    }
    // Schatten unten und etwas Moos
    el("path", { d: `M${x0} ${top(x0) + H - 6} L${x1} ${top(x1) + H - 6} V${top(x1) + H} L${x0} ${top(x0) + H} Z`, fill: "#000", opacity: 0.18 }, wall);
    for (let k = 0; k < (x1 - x0) / 60; k++) {
      const mx = x0 + 10 + rand() * (x1 - x0 - 20);
      el("ellipse", { cx: mx, cy: top(mx) + 10 + rand() * 30, rx: 5 + rand() * 6, ry: 2, fill: "#7fa65a", opacity: 0.75 }, wall);
    }
    el("ellipse", { cx: x0 + (x1 - x0) * 0.3, cy: top(x0) - 6, rx: 14, ry: 3, fill: "#7fa65a", opacity: 0.8 }, wall);
  }

  // Beet hinter der Mauer: Erde, Sträucher
  const bed = el("g", {}, wall);
  function shrub(x, y, r, c) {
    const g = el("g", {}, bed);
    [[0, 0, 1], [-0.7, 0.3, 0.7], [0.7, 0.3, 0.75], [0.15, -0.5, 0.7]].forEach(([dx, dy, rr]) =>
      el("circle", { cx: x + dx * r, cy: y + dy * r, r: rr * r, fill: c }, g));
    el("circle", { cx: x - r * 0.3, cy: y - r * 0.5, r: r * 0.35, fill: "#fff", opacity: 0.1 }, g);
    for (let k = 0; k < 5; k++) el("ellipse", { cx: x + (rand() - 0.5) * r * 1.6, cy: y + (rand() - 0.6) * r, rx: 3.5, ry: 2, fill: "#8cc77a", opacity: 0.7 }, g);
  }
  el("path", { d: `M95 ${wallTop(95) - 4} Q 100 ${wallTop(100) - 26} 140 ${wallTop(140) - 30} H 470 Q 482 ${wallTop(480) - 20} 480 ${wallTop(480) - 4} Z`, fill: "#6b5444" }, bed);
  el("path", { d: `M596 ${wallTop(596) - 4} Q 600 ${wallTop(600) - 22} 640 ${wallTop(640) - 26} H 930 Q 960 ${wallTop(960) - 20} 962 ${wallTop(962) - 4} Z`, fill: "#6b5444" }, bed);
  [[150, 20, "#4a8742"], [330, 18, "#5a9c4d"], [420, 22, "#4a8742"], [650, 24, "#3f7a37"]].forEach(([x, r, c]) => shrub(x, wallTop(x) - 14, r, c));

  // zwei Hortensien: dichtes Laub mit großen, runden Blütenbällen
  function hydrangea(x, y, hues) {
    const g = el("g", { transform: `translate(${x} ${y}) scale(1.3) translate(${-x} ${-y})` }, bed);
    [[0, 6, 34], [-30, 14, 24], [30, 14, 26], [-14, -6, 24], [16, -8, 24]].forEach(([dx, dy, r]) =>
      el("circle", { cx: x + dx, cy: y + dy, r, fill: "#3f7a37" }, g));
    for (let k = 0; k < 14; k++) {
      const a = rand() * Math.PI * 2, d = 18 + rand() * 18;
      el("path", { d: `M${x + Math.cos(a) * d} ${y + 8 + Math.sin(a) * d * 0.6} q 6 -7 12 0 q -6 7 -12 0 Z`, fill: rand() < 0.5 ? "#2f6229" : "#5c9a4c" }, g);
    }
    [[-18, -10, 15], [10, -20, 16], [26, 2, 13], [-28, 10, 12], [0, 4, 14]].forEach(([dx, dy, r], i) => {
      const cx = x + dx, cy = y + dy, c = hues[i % hues.length];
      el("circle", { cx, cy, r, fill: c[0] }, g);
      for (let k = 0; k < 16; k++) {
        const a = rand() * Math.PI * 2, d = rand() * r * 0.85;
        const fx = cx + Math.cos(a) * d, fy = cy + Math.sin(a) * d;
        el("path", { d: `M${fx} ${fy - 2.6} L${fx + 2.6} ${fy} L${fx} ${fy + 2.6} L${fx - 2.6} ${fy} Z`, fill: rand() < 0.5 ? c[1] : c[2] }, g);
      }
      el("circle", { cx: cx - r * 0.35, cy: cy - r * 0.35, r: r * 0.4, fill: "#fff", opacity: 0.15 }, g);
    });
  }
  hydrangea(250, wallTop(250) - 24, [["#7d8fd0", "#a3b2e6", "#6577bd"], ["#9a8ad0", "#b9abe3", "#7f6fbd"]]);
  hydrangea(905, wallTop(905) - 24, [["#c58bb8", "#dcaad0", "#a96d9c"], ["#9a8ad0", "#b9abe3", "#7f6fbd"]]);

  stoneWall(95, 480);
  stoneWall(596, 962);

  // Blumen: ein Beet hinter dem Zaun und viele auf der Wiese verstreut
  const flowers = $("flowers");
  const flowerColors = ["#f28cb1", "#f6c94c", "#ffffff", "#c99cf0", "#f2764b"];
  function flower(x, y, size, c) {
    el("path", { d: `M${x} ${y} v${size * 3}`, stroke: "#3f7a37", "stroke-width": 3 }, flowers);
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2;
      el("circle", { cx: x + Math.cos(ang) * size, cy: y + Math.sin(ang) * size, r: size * 0.8, fill: c }, flowers);
    }
    el("circle", { cx: x, cy: y, r: size * 0.6, fill: "#f6b23c" }, flowers);
  }
  if (false) [[120, 300, 0], [180, 460, 1], [620, 940, 2]].forEach(([a, b, o]) => {
    for (let x = a; x <= b; x += 26 + (x % 7)) flower(x, wallTop(x) - 12 - (x % 3) * 4, 5.5, flowerColors[((x / 26) | 0) % 5]);
  });
  // Gras-Büschel für mehr Natürlichkeit
  const grass = el("g", { stroke: "#4f8f45", "stroke-width": 2, "stroke-linecap": "round", fill: "none", opacity: 0.55 }, flowers);
  for (let i = 0; i < 300; i++) {
    const gx = 60 + rand() * 1300;
    const gy = rand() < 0.25 ? 640 + rand() * 30 : (rand() < 0.5 ? 790 + rand() * 110 : 900 + rand() * 500);
    if (gy < 700 && (gx > 270 && gx < 1000)) continue;
    const h = 5 + (Math.min(gy, 1100) - 600) / 30;
    el("path", { d: `M${gx - 3} ${gy - h * 0.7} L${gx} ${gy} L${gx + 3} ${gy - h} M${gx} ${gy} L${gx + 0.5} ${gy - h * 1.1}`, stroke: rand() < 0.5 ? "#4f8f45" : "#8cc77a" }, grass);
  }
  const nBefore = flowers.childNodes.length;
  for (let i = 0; i < 0; i++) {
    const x = Math.round(-100 + rand() * 1800);
    const y = Math.round(820 + rand() * 75); // nur vorne, unterhalb der Straße
    const size = 3 + (y - 540) / 70;
    flower(x, y, size, flowerColors[i % 5]);
  }
  [...flowers.childNodes].slice(nBefore).forEach((n) => n.classList.add("meadow"));

  // Das Dorf: runde, weiche Häuschen locker auf sanften Hügeln verteilt
  const MIT_DORF = false; // true = Version mit Dorf
  const village = $("village");
  const villageLights = $("village-lights");
  const WALLS = ["#eadfca", "#dcc7aa", "#cdd6d8", "#e8cdbd", "#d9d2e6"];
  const ROOFS = ["#8c5a4e", "#6e5f5a", "#7d5850", "#5f6a76"];

  // sanfte Hügel, auf denen das Dorf liegt
  const vhill = el("path", {
    id: "l-vhill", fill: "#86c06f",
    d: "M560 900 C 700 760 820 600 900 575 C 940 562 960 560 1000 560 C 1100 560 1160 600 1240 590 C 1330 578 1380 540 1480 545 C 1580 550 1700 600 1820 600 L1820 900 L760 900 Z",
  }, village);
  // liegt hinter dem Dorf und nimmt die Landschaftsfarbe an (ohne Tönung)
  $("l-hill").parentNode.insertBefore(vhill, $("l-hill"));

  const lit = (shape, attrs) => { if (rand() < 0.75) el(shape, Object.assign({}, attrs, { fill: "#ffd36b" }), villageLights); };
  function win(g, x, y, w, h, round) {
    const a = { x, y, width: w, height: h, rx: round ? w / 2 : 3 };
    el("rect", Object.assign({ fill: "#7f8fa3" }, a), g);
    el("rect", Object.assign({ fill: "none", stroke: "#f6f1e6", "stroke-width": 2.5 }, a), g);
    el("path", { d: `M${x + w / 2} ${y + 2} V${y + h - 2}`, stroke: "#f6f1e6", "stroke-width": 2 }, g);
    lit("rect", a);
  }
  function door(g, x, base, w, h, color) {
    el("path", { d: `M${x} ${base} V${base - h + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${base - h + w / 2} V${base} Z`, fill: color || "#7a5a48" }, g);
  }

  // verputztes Haus mit dunklem Ziegeldach, wie in der Gegend üblich
  function plasterHouse(x, base) {
    const g = el("g", {}, village), w = 104, h = 76;
    el("path", { d: `M${x} ${base} V${base - h} H${x + w} V${base} Z`, fill: "#ece6da" }, g);
    el("rect", { x, y: base - h, width: 6, height: h, fill: "#f8f4ea" }, g);
    el("rect", { x: x + w - 6, y: base - h, width: 6, height: h, fill: "#f8f4ea" }, g);
    el("path", { d: `M${x - 10} ${base - h + 2} Q ${x - 12} ${base - h - 4} ${x - 6} ${base - h - 8} L${x + w / 2 - 6} ${base - h - 60} Q ${x + w / 2} ${base - h - 66} ${x + w / 2 + 6} ${base - h - 60} L${x + w + 6} ${base - h - 8} Q ${x + w + 12} ${base - h - 4} ${x + w + 10} ${base - h + 2} Z`, fill: "#55504d" }, g);
    el("path", { d: `M${x + 14} ${base - h - 18} H${x + w - 14} M${x + 30} ${base - h - 36} H${x + w - 30}`, stroke: "#46413f", "stroke-width": 2, opacity: 0.6 }, g);
    win(g, x + 42, base - h - 36, 20, 26);
    win(g, x + 12, base - 50, 22, 28); win(g, x + 70, base - 50, 22, 28);
    door(g, x + 44, base, 18, 34, "#f6f1e6");
    el("path", { d: `M${x + 38} ${base - 36} H${x + 68} L${x + 64} ${base - 42} H${x + 42} Z`, fill: "#55504d" }, g);
    el("rect", { x: x + 10, y: base - 20, width: 26, height: 6, rx: 3, fill: "#f6f1e6" }, g);
    el("g", { fill: "#e46f6f" }, g).innerHTML = `<circle cx="${x + 15}" cy="${base - 21}" r="3.5"/><circle cx="${x + 23}" cy="${base - 22}" r="3.5"/><circle cx="${x + 31}" cy="${base - 21}" r="3.5"/>`;
  }

  // breites Häuschen mit rundem, weichem Dach und Schornstein
  function roundCottage(x, base) {
    const g = el("g", {}, village), w = 120, h = 48;
    el("rect", { x: x + 84, y: base - h - 52, width: 14, height: 30, rx: 3, fill: "#8a6e5c" }, g);
    el("path", { d: `M${x} ${base} V${base - h + 8} Q${x} ${base - h} ${x + 8} ${base - h} H${x + w - 8} Q${x + w} ${base - h} ${x + w} ${base - h + 8} V${base} Z`, fill: "#e9d6b4" }, g);
    el("path", { d: `M${x - 12} ${base - h + 6} C ${x - 4} ${base - h - 56} ${x + w + 4} ${base - h - 56} ${x + w + 12} ${base - h + 6} Q ${x + w / 2} ${base - h - 4} ${x - 12} ${base - h + 6} Z`, fill: "#b8915a" }, g);
    for (let k = 0; k < 4; k++) el("path", { d: `M${x + 6 + k * 4} ${base - h - 6 - k * 9} Q ${x + w / 2} ${base - h - 18 - k * 9} ${x + w - 6 - k * 4} ${base - h - 6 - k * 9}`, stroke: "#9c7745", "stroke-width": 2, fill: "none", opacity: 0.55 }, g);
    win(g, x + 14, base - 34, 22, 22, true); win(g, x + w - 36, base - 34, 22, 22, true);
    door(g, x + w / 2 - 12, base, 24, 38, "#6f8f6a");
    el("circle", { cx: x + w / 2 + 6, cy: base - 18, r: 2, fill: "#f3e6b0" }, g);
  }

  // schmales hohes Haus mit Mansarddach und Balkon
  function tallHouse(x, base) {
    const g = el("g", {}, village), w = 70, h = 112;
    el("path", { d: `M${x} ${base} V${base - h} H${x + w} V${base} Z`, fill: "#cfdbe0" }, g);
    el("path", { d: `M${x - 8} ${base - h + 2} L${x + 6} ${base - h - 34} Q ${x + w / 2} ${base - h - 46} ${x + w - 6} ${base - h - 34} L${x + w + 8} ${base - h + 2} Z`, fill: "#5f6a78" }, g);
    win(g, x + w / 2 - 9, base - h - 30, 18, 22, true);
    win(g, x + 12, base - h + 14, 16, 24); win(g, x + 42, base - h + 14, 16, 24);
    win(g, x + 12, base - 66, 16, 24); win(g, x + 42, base - 66, 16, 24);
    el("path", { d: `M${x + 6} ${base - 40} H${x + w - 6} M${x + 10} ${base - 40} V${base - 52} M${x + 22} ${base - 40} V${base - 52} M${x + 35} ${base - 40} V${base - 52} M${x + 48} ${base - 40} V${base - 52} M${x + 60} ${base - 40} V${base - 52} M${x + 6} ${base - 52} H${x + w - 6}`, stroke: "#55606c", "stroke-width": 2.5, "stroke-linecap": "round" }, g);
    door(g, x + 25, base, 20, 32, "#4f5d6e");
  }

  // Haus mit rundem Türmchen
  function towerHouse(x, base) {
    const g = el("g", {}, village), w = 92, h = 62;
    el("path", { d: `M${x} ${base} V${base - h} H${x + w} V${base} Z`, fill: "#efd2c4" }, g);
    el("path", { d: `M${x - 8} ${base - h + 2} L${x + 18} ${base - h - 38} H${x + w - 18} L${x + w + 8} ${base - h + 2} Z`, fill: "#7d5850" }, g);
    win(g, x + 40, base - 40, 18, 22); door(g, x + 66, base, 18, 30);
    const tx = x - 6;
    el("rect", { x: tx, y: base - h - 40, width: 36, height: h + 40, rx: 14, fill: "#f6e2d6" }, g);
    el("path", { d: `M${tx - 6} ${base - h - 34} Q ${tx + 18} ${base - h - 100} ${tx + 42} ${base - h - 34} Q ${tx + 18} ${base - h - 42} ${tx - 6} ${base - h - 34} Z`, fill: "#6b4e48" }, g);
    el("circle", { cx: tx + 18, cy: base - h - 82, r: 3, fill: "#e8c35a" }, g);
    win(g, tx + 10, base - h - 22, 16, 22, true);
    win(g, tx + 10, base - 40, 16, 22, true);
  }

  // kleines Café mit gestreifter Markise
  function cafe(x, base) {
    const g = el("g", {}, village), w = 96, h = 64;
    el("path", { d: `M${x} ${base} V${base - h} H${x + w} V${base} Z`, fill: "#d6e0c6" }, g);
    el("path", { d: `M${x - 8} ${base - h + 2} Q ${x + w / 2} ${base - h - 58} ${x + w + 8} ${base - h + 2} Z`, fill: "#6e5f5a" }, g);
    el("rect", { x: x + 10, y: base - 40, width: 44, height: 28, rx: 3, fill: "#7f8fa3" }, g);
    lit("rect", { x: x + 10, y: base - 40, width: 44, height: 28, rx: 3 });
    for (let k = 0; k < 5; k++) el("path", { d: `M${x + 6 + k * 11} ${base - 50} h11 v10 q -5.5 5 -11 0 Z`, fill: k % 2 ? "#f6f1e6" : "#d9726a" }, g);
    door(g, x + 64, base, 20, 34, "#5e7a6a");
    el("circle", { cx: x + 48, cy: base - h - 6, r: 8, fill: "#f6f1e6" }, g);
  }

  // großer, detailreicher Baum im Dorf
  function bigTree(x, base, r) {
    const g = el("g", {}, village);
    el("path", { d: `M${x - 6} ${base} Q ${x - 2} ${base - r} ${x - 3} ${base - r * 1.2} H${x + 3} Q ${x + 2} ${base - r} ${x + 6} ${base} Z`, fill: "#6d4a2f" }, g);
    [[0, -1.5, 0.9, "#4f8f45"], [-0.6, -1.15, 0.62, "#4a8742"], [0.62, -1.2, 0.65, "#4a8742"], [0.05, -2.05, 0.6, "#5a9c4d"], [-0.3, -1.9, 0.4, "#66a957"]].forEach(([dx, dy, rr, c]) =>
      el("circle", { cx: x + dx * r, cy: base + dy * r, r: rr * r, fill: c }, g));
    el("circle", { cx: x + 0.45 * r, cy: base - 1.05 * r, r: 0.45 * r, fill: "#000", opacity: 0.08 }, g);
    for (let k = 0; k < 6; k++) el("ellipse", { cx: x + (rand() - 0.5) * r * 1.4, cy: base - r * (1.2 + rand() * 0.9), rx: 4, ry: 2.5, fill: "#8cc77a", opacity: 0.8 }, g);
  }

  // dichte Hecke mit etwas Struktur
  function hedge(from, to, base) {
    const g = el("g", {}, village);
    el("path", { d: `M${from} ${base} V${base - 34} Q ${from} ${base - 52} ${from + 18} ${base - 52} H${to} V${base} Z`, fill: "#3f7a37" }, g);
    for (let x = from + 10; x < to; x += 16 + rand() * 10) {
      el("circle", { cx: x, cy: base - 46 + rand() * 6, r: 9 + rand() * 5, fill: "#3f7a37" }, g);
      el("ellipse", { cx: x + rand() * 8, cy: base - 30 + rand() * 22, rx: 4, ry: 2.5, fill: rand() < 0.5 ? "#5c9a4c" : "#2f6229", opacity: 0.9 }, g);
    }
    el("rect", { x: from, y: base - 10, width: to - from, height: 10, fill: "#000", opacity: 0.1 }, g);
  }

  // kleine Kapelle mit rundem Turm
  function chapel(x, base) {
    const g = el("g", {}, village);
    el("path", { d: `M${x} ${base} V${base - 48} Q${x} ${base - 58} ${x + 10} ${base - 58} H${x + 80} Q${x + 90} ${base - 58} ${x + 90} ${base - 48} V${base} Z`, fill: "#e6dfd2" }, g);
    el("path", { d: `M${x - 8} ${base - 54} C${x + 10} ${base - 96} ${x + 80} ${base - 96} ${x + 98} ${base - 54} Z`, fill: "#6e5f5a" }, g);
    el("rect", { x: x + 58, y: base - 128, width: 30, height: 128, rx: 12, fill: "#e6dfd2" }, g);
    el("path", { d: `M${x + 55} ${base - 120} C${x + 58} ${base - 150} ${x + 88} ${base - 150} ${x + 91} ${base - 120} Z`, fill: "#5f6a76" }, g);
    el("path", { d: `M${x + 73} ${base - 160} V${base - 142} M${x + 67} ${base - 154} H${x + 79}`, stroke: "#5f6a76", "stroke-width": 3 }, g);
    el("circle", { cx: x + 73, cy: base - 104, r: 7, fill: "#f3ead2" }, g);
    win(g, x + 14, base - 44, 12, 20, true); win(g, x + 34, base - 44, 12, 20, true);
    const d = `M${x + 66} ${base} V${base - 22} A7 7 0 0 1 ${x + 80} ${base - 22} V${base} Z`;
    el("path", { d, fill: "#7a5a48" }, g);
    el("path", { d, fill: "#ffcf6b", opacity: 0.8 }, villageLights);
  }

  if (MIT_DORF) {
    // kleine Dorfstraßen zwischen den Häusern (zuerst, damit die Häuser darüber liegen)
    const lane = (d, w) => {
      el("path", { d, fill: "none", stroke: "#a99a7e", "stroke-width": w + 4, "stroke-linecap": "round" }, village);
      el("path", { d, fill: "none", stroke: "#bfae8e", "stroke-width": w, "stroke-linecap": "round" }, village);
    };
    lane("M1012 772 C 1014 730 1028 690 1040 650 C 1050 620 1090 606 1132 594", 26);
    lane("M1040 650 C 1080 662 1150 660 1200 654 C 1240 650 1268 648 1272 646", 18);
    lane("M1132 594 C 1180 586 1250 580 1300 578 C 1330 577 1350 580 1370 584", 14);
    lane("M1200 654 C 1240 680 1300 700 1380 706", 18);

    // von hinten nach vorne
    bigTree(1010, 588, 34);
    tallHouse(1100, 590);
    chapel(1250, 574);
    roundCottage(915, 632);
    towerHouse(1185, 646);
    plasterHouse(855, 702);
    cafe(1065, 706);
    bigTree(1320, 694, 42);
  } else {
    vhill.remove();
    // statt Dorf: Hecke und große Bäume hinter dem Garten
    bigTree(1060, 614, 66);
    bigTree(1300, 604, 74);
    hedge(800, 1400, 640);
  }

  // Straßenlaternen entlang der Dorfstraße
  const lamps = $("lamps");
  const roadY = (x) => 772 - Math.sin((x + 200) / 2000 * Math.PI) * 10;
  [175, 700, 1010].forEach((x) => {
    const base = roadY(x) - 22;
    const H = 200, c = "#2f3b3a";
    // Sockel, sich verjüngender Mast, kleiner Ring
    el("path", { d: `M${x - 14} ${base + 2} Q ${x - 14} ${base - 14} ${x - 7} ${base - 18} L${x - 4} ${base - H} H${x + 4} L${x + 7} ${base - 18} Q ${x + 14} ${base - 14} ${x + 14} ${base + 2} Z`, fill: c }, lamps);
    el("rect", { x: x - 8, y: base - 60, width: 16, height: 6, rx: 3, fill: c }, lamps);
    // Laterne mit Dach und Spitze
    el("path", { d: `M${x - 10} ${base - H} H${x + 10} L${x + 14} ${base - H - 6} H${x - 14} Z`, fill: c }, lamps);
    el("path", { d: `M${x - 14} ${base - H - 6} L${x + 14} ${base - H - 6} L${x + 18} ${base - H - 48} L${x - 18} ${base - H - 48} Z`, fill: "#f3ecd6" }, lamps);
    el("path", { d: `M${x} ${base - H - 6} V${base - H - 48}`, stroke: c, "stroke-width": 3 }, lamps);
    el("path", { d: `M${x - 24} ${base - H - 46} Q ${x} ${base - H - 76} ${x + 24} ${base - H - 46} Z`, fill: c }, lamps);
    el("circle", { cx: x, cy: base - H - 72, r: 5, fill: c }, lamps);
    // Licht (je Laterne eine eigene Gruppe, damit man sie ausschalten kann)
    const lg = el("g", { class: "lampe-licht" }, villageLights);
    el("circle", { cx: x, cy: base - H - 27, r: 110, fill: "url(#window-glow)" }, lg);
    el("ellipse", { cx: x, cy: base + 18, rx: 80, ry: 16, fill: "url(#window-glow)" }, lg);
    el("path", { d: `M${x - 13} ${base - H - 7} L${x + 13} ${base - H - 7} L${x + 17} ${base - H - 47} L${x - 17} ${base - H - 47} Z`, fill: "#ffe08a" }, lg);
    el("path", { d: `M${x} ${base - H - 7} V${base - H - 47}`, stroke: c, "stroke-width": 3 }, lg);
    // Easter Egg: Laterne per Klick aus- und wieder einschalten
    const hit = el("rect", { x: x - 26, y: base - H - 80, width: 52, height: H + 84, fill: "transparent", "pointer-events": "all", class: "ei" }, lamps);
    hit.addEventListener("click", () => {
      if (lg.classList.contains("aus")) { lg.classList.remove("aus"); lg.classList.add("an-flackern"); setTimeout(() => lg.classList.remove("an-flackern"), 900); }
      else lg.classList.add("aus");
    });
  });

  // Laternen stehen vor der Mauer am Gehweg
  $("land-front").appendChild(lamps);
  $("land-front").parentNode.insertBefore(villageLights, $("land-front").nextSibling);

  // ---------- Weihnachtsschmuck (nur im Dezember bis 6. Januar) ----------
  // Testen: ?deko=alle | keine | kranz,lichter,bogen,schal,schleifen
  const DEKO_ALLE = ["kranz", "lichter", "bogen", "schal", "schleifen"];
  (function deko() {
    const q = new URLSearchParams(location.search).get("deko");
    const d = new Date();
    const saison = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
    const an = q === "alle" ? DEKO_ALLE : q === "keine" ? [] : q ? q.split(",") : saison ? DEKO_ALLE : [];
    an.forEach((k) => document.documentElement.classList.add("deko-" + k));
  })();
  const house = $("house"), houseLights = $("lights");
  const dg = (k, parent) => el("g", { class: "deko deko-" + k }, parent);

  // Kranz an der Haustür
  {
    const g = dg("kranz", house), cx = 436, cy = 620;
    el("circle", { cx, cy, r: 11, fill: "none", stroke: "#2f5a34", "stroke-width": 7 }, g);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      el("ellipse", { cx: cx + Math.cos(a) * 11, cy: cy + Math.sin(a) * 11, rx: 3.4, ry: 1.8, fill: k % 2 ? "#4b7d44" : "#3d6b3a", transform: `rotate(${(a * 180) / Math.PI + 90} ${cx + Math.cos(a) * 11} ${cy + Math.sin(a) * 11})` }, g);
    }
    [[-6, -8], [8, -6], [-9, 5], [5, 9]].forEach(([dx, dy]) => el("circle", { cx: cx + dx, cy: cy + dy, r: 1.8, fill: "#b8372f" }, g));
    el("path", { d: `M${cx} ${cy + 10} l-7 -4 l0 7 Z M${cx} ${cy + 10} l7 -4 l0 7 Z M${cx} ${cy + 10} l-4 9 M${cx} ${cy + 10} l4 9`, fill: "#a8322c", stroke: "#a8322c", "stroke-width": 2, "stroke-linejoin": "round" }, g);
  }

  // Glitzernde Eiszapfen-Lichter an Giebeln und Dachkante
  {
    const g = dg("lichter", house), gl = dg("lichter", houseLights);
    const lines = [[[276, 489], [346, 386], [416, 489]], [[474, 441], [531, 366], [588, 441]], [[386, 519], [642, 519]]];
    let seed = 7;
    const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const funkeln = (parent, x, y, size, fill) => {
      const f = el("path", {
        d: `M${x} ${y - size} L${x + size * 0.22} ${y - size * 0.22} L${x + size} ${y} L${x + size * 0.22} ${y + size * 0.22} L${x} ${y + size} L${x - size * 0.22} ${y + size * 0.22} L${x - size} ${y} L${x - size * 0.22} ${y - size * 0.22} Z`,
        fill, class: "glitzer",
      }, parent);
      f.style.animationDelay = (r() * 3).toFixed(2) + "s";
      f.style.animationDuration = (1.8 + r() * 1.8).toFixed(2) + "s";
    };
    lines.forEach((pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / (y1 === y2 ? 6.5 : 8.5));
        for (let k = (i === 0 ? 0 : 1); k <= n; k++) {
          const t = k / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 1.5;
          // längere Zapfen an der Traufe, kürzere an den Giebeln, immer etwas unregelmäßig
          const flach = y1 === y2;
          const len = (flach ? 8 : 5) + r() * (flach ? 14 : 8) + (k % 3 === 0 ? 4 : 0);
          const w = 1.4 + r() * 0.9;
          const d = `M${(x - w).toFixed(1)} ${y.toFixed(1)} Q${x.toFixed(1)} ${(y - 1).toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)} L${(x + 0.3).toFixed(1)} ${(y + len).toFixed(1)} Q${x.toFixed(1)} ${(y + len + 1).toFixed(1)} ${(x - 0.3).toFixed(1)} ${(y + len).toFixed(1)} Z`;
          // tagsüber: Eis
          el("path", { d, fill: "#eaf3f8", opacity: 0.88 }, g);
          el("path", { d: `M${(x - w * 0.4).toFixed(1)} ${(y + 1).toFixed(1)} L${(x - 0.1).toFixed(1)} ${(y + len * 0.75).toFixed(1)}`, stroke: "#ffffff", "stroke-width": 0.6, opacity: 0.9 }, g);
          if (r() < 0.35) funkeln(g, x, y + len * (0.5 + r() * 0.5), 2.6 + r() * 1.6, "#ffffff");
          // abends: leuchtende Zapfen
          el("path", { d, fill: "#f4f8ff", opacity: 0.95 }, gl);
          el("ellipse", { cx: x, cy: y + len * 0.6, rx: 3.5, ry: len * 0.55 + 3, fill: "#d6e6ff", opacity: 0.2 }, gl);
          if (r() < 0.45) funkeln(gl, x, y + len * (0.4 + r() * 0.6), 3 + r() * 2, "#ffffff");
        }
      }
    });
  }

  // Schwibbogen im linken Fenster (tagsüber Silhouette, abends brennen die Kerzen)
  {
    const arch = (parent) => {
      const g = dg("bogen", parent);
      el("path", { d: "M324 587 V578 Q346 548 368 578 V587 Z M328 584 V579 Q346 554 364 579 V584 Z", fill: "#3b2f2a", "fill-rule": "evenodd" }, g);
      [[330, 578], [338, 570], [346, 566], [354, 570], [362, 578]].forEach(([x, y]) => el("rect", { x: x - 1.3, y: y - 7, width: 2.6, height: 7, fill: "#efe6d2" }, g));
      return g;
    };
    arch(house);
    const lit = arch(houseLights);
    [[330, 578], [338, 570], [346, 566], [354, 570], [362, 578]].forEach(([x, y]) => {
      el("circle", { cx: x, cy: y - 10, r: 5, fill: "#ff9f2e", opacity: 0.45 }, lit);
      el("ellipse", { cx: x, cy: y - 9.5, rx: 1.8, ry: 3.2, fill: "#ff8a1c" }, lit);
    });
  }

  // roter Schal für die Katze
  {
    const g = dg("schal", $("cat"));
    el("path", { d: "M847 641 Q860 649 873 641 L873 647 Q860 655 847 647 Z", fill: "#b23a33" }, g);
    el("path", { d: "M865 648 l3 15 l6 -1.5 l-3 -14 Z", fill: "#9e3029" }, g);
    el("path", { d: "M852 644 v4 M858 646 v4 M864 646 v4", stroke: "#d9675e", "stroke-width": 1.2 }, g);
  }

  // rote Schleifen mit Tannengrün an den Laternen
  [175, 700, 1010].forEach((x) => {
    const base = roadY(x) - 22, y = base - 196;
    const g = dg("schleifen", lamps);
    el("path", { d: `M${x - 16} ${y} Q ${x} ${y + 8} ${x + 16} ${y}`, fill: "none", stroke: "#3d6b3a", "stroke-width": 5, "stroke-linecap": "round" }, g);
    el("path", { d: `M${x} ${y + 4} q -10 -8 -12 2 q 4 6 12 -2 Z M${x} ${y + 4} q 10 -8 12 2 q -4 6 -12 -2 Z`, fill: "#b23a33" }, g);
    el("path", { d: `M${x} ${y + 5} l -5 12 M${x} ${y + 5} l 5 12`, stroke: "#b23a33", "stroke-width": 3, "stroke-linecap": "round" }, g);
    el("circle", { cx: x, cy: y + 4, r: 2.6, fill: "#8f2b25" }, g);
  });

  // Schneehauben auf Dächern, Mauer und Hecke (nur wenn es wirklich schneit)
  {
    const g = el("g", { id: "schneedecke", opacity: 0 }, $("land-front"));
    const cap = (d, w) => el("path", { d, fill: "none", stroke: "#f4f6fa", "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    cap("M274 488 L346 384 L418 488", 7);
    cap("M472 440 L531 364 L590 440", 7);
    cap("M480 405 H600", 6);
    cap("M388 514 H640", 4);
    cap(`M95 ${wallTop(95) - 8} L480 ${wallTop(480) - 8}`, 6);
    cap(`M596 ${wallTop(596) - 8} L962 ${wallTop(962) - 8}`, 6);
    cap("M820 590 H1400", 7);
    [175, 700, 1010].forEach((x) => { const b = roadY(x) - 22; cap(`M${x - 20} ${b - 247} Q ${x} ${b - 262} ${x + 20} ${b - 247}`, 5); });
  }

  // Momo, unsere scheue Katze: rennt weg (mal hinters Haus, mal hinter die Mauer)
  // und schleicht nach einer Weile gemütlich zurück
  {
    const momo = $("momo");
    const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function makeRunner(parent) {
      const g = el("g", { class: "runner", style: "display:none", "pointer-events": "none" }, parent);
      const C = "#1c1b21";
      const legsA = el("g", { stroke: C, "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("path", { d: "M20 -14 L36 -3 M15 -14 L27 -1 M-20 -14 L-36 -4 M-16 -14 L-28 -1", fill: "none" }, legsA);
      const legsB = el("g", { stroke: C, "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("path", { d: "M20 -14 L14 -1 M15 -14 L8 -2 M-20 -14 L-12 -1 M-16 -14 L-6 -2", fill: "none" }, legsB);
      el("path", { d: "M-28 -24 Q -46 -30 -50 -46", fill: "none", stroke: C, "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("ellipse", { cx: 0, cy: -21, rx: 30, ry: 11, fill: C }, g);
      el("circle", { cx: 31, cy: -31, r: 10.5, fill: C }, g);
      el("path", { d: "M24 -38 L26 -49 L32 -40 Z M33 -39 L38 -49 L40 -36 Z", fill: C }, g);
      el("ellipse", { cx: 35, cy: -32, rx: 2.4, ry: 1.8, fill: "#7ddc4a" }, g);
      const schal = el("g", { class: "deko deko-schal" }, g);
      el("path", { d: "M22 -28 Q 25 -20 22 -14 L 18 -15 Q 21 -21 18 -27 Z", fill: "#b23a33" }, schal);
      return { g, legsA, legsB };
    }
    // Läufer hinter dem Haus (Ebene vor dem Haus eingefügt) und hinter der Mauer (Ebene der Katze)
    const hausEbene = el("g", {}, $("land")); $("land").insertBefore(hausEbene, $("house"));
    const mauerEbene = el("g", {}, $("land")); $("land").insertBefore(mauerEbene, momo.nextSibling);
    const ROUTEN = {
      haus:  { r: makeRunner(hausEbene),  pts: [[812, 672], [700, 664], [640, 650], [420, 648]] },
      mauer: { r: makeRunner(mauerEbene), pts: [[812, 672], [900, 668], [1000, 670], [1500, 666]] },
    };
    function travel(r, pts, speed, run, done) {
      const segs = []; let total = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push([pts[i], pts[i + 1], l]); total += l; }
      r.g.style.display = "";
      const t0 = performance.now();
      const step = (now) => {
        const d = Math.min(total, ((now - t0) / 1000) * speed);
        let rest = d, seg = segs[segs.length - 1], f = 1;
        for (const sg of segs) { if (rest <= sg[2]) { seg = sg; f = rest / sg[2]; break; } rest -= sg[2]; }
        const x = seg[0][0] + (seg[1][0] - seg[0][0]) * f, y = seg[0][1] + (seg[1][1] - seg[0][1]) * f;
        const dir = seg[1][0] >= seg[0][0] ? 1 : -1;
        const hop = run ? -Math.abs(Math.sin(d / 9)) * 6 : -Math.abs(Math.sin(d / 7)) * 1.2;
        r.g.setAttribute("transform", `translate(${x.toFixed(1)} ${(y + hop).toFixed(1)}) scale(${dir * 1.05} 1.05)`);
        const frame = Math.floor(d / (run ? 16 : 10)) % 2;
        r.legsA.style.display = frame ? "none" : ""; r.legsB.style.display = frame ? "" : "none";
        if (d < total) requestAnimationFrame(step); else { r.g.style.display = "none"; if (done) done(); }
      };
      requestAnimationFrame(step);
    }
    let away = false;
    const flee = () => {
      if (away) return;
      away = true;
      if (ruhig) {
        momo.style.transition = "opacity 0.6s"; momo.style.opacity = 0;
        setTimeout(() => { momo.style.opacity = 1; away = false; }, 9000);
        return;
      }
      const route = ROUTEN[Math.random() < 0.5 ? "haus" : "mauer"];
      momo.style.visibility = "hidden";
      travel(route.r, route.pts, 540, true, () => {
        setTimeout(() => travel(route.r, route.pts.slice().reverse(), 85, false, () => { momo.style.visibility = ""; away = false; }), 5000 + Math.random() * 5000);
      });
    };
    momo.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") flee(); });
    momo.addEventListener("pointerdown", flee);
    window.__momoFlee = (name) => { if (name) { const orig = Math.random; Math.random = () => (name === "haus" ? 0.1 : 0.9); flee(); Math.random = orig; } else flee(); };
  }

  // ---------- Easter Eggs ----------
  {
    const house = $("house"), houseLights = $("lights");
    // Rollläden: Klick auf ein Fenster lässt den Rollladen herunter (und wieder hoch)
    const FENSTER = [[320, 530, 52, 58], [500, 530, 66, 58], [331, 430, 30, 42], [513, 438, 36, 50]];
    FENSTER.forEach(([x, y, w, h], i) => {
      el("rect", { x: x - 4, y: y - 9, width: w + 8, height: 8, rx: 2, fill: "#e7dfcc" }, house);
      const tag = el("rect", { x: x - 1, y: y - 1, width: w + 2, height: h + 2, rx: 4, fill: "url(#lamellen)", class: "rollo" }, house);
      const nacht = el("rect", { x: x - 1, y: y - 1, width: w + 2, height: h + 2, rx: 4, fill: "url(#lamellen-nacht)", class: "rollo" }, houseLights);
      const hit = el("rect", { x: x - 4, y: y - 9, width: w + 8, height: h + 12, fill: "transparent", "pointer-events": "all", class: "ei" }, house);
      let laeuft = false;
      hit.addEventListener("click", () => {
        // langsam runter, kurz zu lassen, dann von selbst langsam wieder hoch
        if (laeuft) return;
        laeuft = true;
        tag.classList.add("zu"); nacht.classList.add("zu");
        setTimeout(() => { tag.classList.remove("zu"); nacht.classList.remove("zu"); }, 3500 + 2500);
        setTimeout(() => { laeuft = false; }, 3500 + 2500 + 3500);
      });
    });

    // Haustür: Klick öffnet sie kurz, warmes Licht fällt heraus
    const tuer = el("g", { class: "tuer-offen" }, house);
    el("path", { d: "M418 650 V572 Q418 560 430 560 H442 Q454 560 454 572 V650 Z", fill: "#f2c66d" }, tuer);
    el("path", { d: "M424 650 V600 H448 V650 Z", fill: "#e6b45a" }, tuer);
    el("path", { d: "M418 650 V572 Q418 562 424 561 L426 652 Z", fill: "#fbf7ee" }, tuer);
    const tuerLicht = el("g", { class: "tuer-offen" }, houseLights);
    el("path", { d: "M418 650 V572 Q418 560 430 560 H442 Q454 560 454 572 V650 Z", fill: "#ffd98a" }, tuerLicht);
    el("ellipse", { cx: 450, cy: 668, rx: 46, ry: 12, fill: "url(#window-glow)" }, tuerLicht);
    const tHit = el("rect", { x: 414, y: 556, width: 44, height: 96, fill: "transparent", "pointer-events": "all", class: "ei" }, house);
    tHit.addEventListener("click", () => {
      if (document.documentElement.classList.contains("tuer-auf")) return;
      document.documentElement.classList.add("tuer-auf");
      setTimeout(() => document.documentElement.classList.remove("tuer-auf"), 3500);
    });

    // Schornstein: Klick lässt ein paar Rauchwölkchen aufsteigen
    const sHit = el("rect", { x: 580, y: 360, width: 36, height: 70, fill: "transparent", "pointer-events": "all", class: "ei" }, house);
    sHit.addEventListener("click", () => {
      const g = el("g", { class: "puffs" }, house);
      [[598, 356, 14, 0], [604, 340, 18, 0.4], [596, 322, 22, 0.8]].forEach(([cx, cy, r, dl]) => {
        const c = el("circle", { cx, cy, r, fill: "#c8c6c2" }, g);
        c.style.animationDelay = dl + "s";
      });
      setTimeout(() => g.remove(), 4000);
    });

    // Apfelbaum: Klick lässt einen Apfel herunterfallen
    const tree = $("tree");
    const apples = [...tree.querySelectorAll('g[fill="#e2524a"] circle, circle[fill="#e2524a"]')];
    tree.addEventListener("click", () => {
      const left = apples.filter((a) => a.style.visibility !== "hidden");
      if (!left.length) return;
      const a = left[Math.floor(Math.random() * left.length)];
      const x = +a.getAttribute("cx"), y0 = +a.getAttribute("cy");
      a.style.visibility = "hidden";
      const f = el("circle", { cx: x, cy: y0, r: 6, fill: "#e2524a" }, $("land"));
      $("land").insertBefore(f, tree.nextSibling);
      const ground = 668, t0 = performance.now();
      let y = y0, v = 0, xx = x, last = t0, bounces = 0;
      const step = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        v += 1400 * dt; y += v * dt;
        if (y > ground) { y = ground; v = -v * 0.35; bounces++; }
        if (bounces) xx += 18 * dt;
        f.setAttribute("cy", y.toFixed(1)); f.setAttribute("cx", xx.toFixed(1));
        if (now - t0 < 2200) requestAnimationFrame(step);
        else setTimeout(() => { f.style.transition = "opacity 1s"; f.style.opacity = 0; setTimeout(() => { f.remove(); a.style.visibility = ""; }, 15000); }, 6000);
      };
      requestAnimationFrame(step);
    });
    tree.classList.add("ei");

    // Mond: Klick schickt eine Sternschnuppe über den Himmel
    const moon = $("moon");
    moon.addEventListener("click", () => {
      if (+moon.getAttribute("opacity") < 0.5) return;
      const sx = vb.x + vb.w * (0.15 + Math.random() * 0.35), sy = Math.max(vb.y + 40, 160 + Math.random() * 60);
      const line = el("line", { x1: 0, y1: 0, x2: 110, y2: 0, stroke: "url(#schnuppe)", "stroke-width": 3, "stroke-linecap": "round" }, $("stars").parentNode);
      $("stars").parentNode.insertBefore(line, $("stars").nextSibling);
      const t0 = performance.now();
      const step = (now) => {
        const t = (now - t0) / 1000;
        line.setAttribute("transform", `translate(${sx + t * 520} ${sy + t * 190}) rotate(20)`);
        line.setAttribute("opacity", t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.5) / 0.4));
        if (t < 0.9) requestAnimationFrame(step); else line.remove();
      };
      requestAnimationFrame(step);
    });
    moon.style.cursor = "default";
  }

  // Sterne
  const stars = $("stars");
  for (let i = 0; i < 180; i++) {
    const s = el("circle", {
      cx: Math.round(rand() * 1600), cy: Math.round(rand() * 1080 - 650),
      r: (rand() * 1.8 + 0.7).toFixed(1), fill: "#fff", class: "star",
    }, stars);
    s.style.animationDelay = (rand() * 3).toFixed(2) + "s";
  }

  // Projekt-Symbole
  const tooltip = $("tooltip");
  const projGroup = $("projects");

  function showTip(node, text) {
    const r = node.getBoundingClientRect();
    const host = svg.getBoundingClientRect();
    tooltip.textContent = text;
    tooltip.style.left = (r.left + r.width / 2 - host.left) + "px";
    tooltip.style.top = (r.top - host.top - 8) + "px";
    tooltip.hidden = false;
  }
  function hideTip() { tooltip.hidden = true; }

  // Hölzerner Wegweiser am Gartenweg: jedes Brett ist ein Projekt
  const POST = { x: 0, base: 866 }; // x wird in setViewBox verschoben
  const projs = window.PROJEKTE || [];
  const post = el("g", { class: "signpost", "aria-hidden": "true" }, projGroup);
  const postTop = POST.base - 70 - projs.length * 40;
  el("rect", { x: POST.x - 7, y: postTop, width: 14, height: POST.base - postTop, rx: 3, fill: "#8a5f3a" }, post);
  el("path", { d: `M${POST.x - 2} ${postTop + 10} V${POST.base - 6}`, stroke: "#6e4a2c", "stroke-width": 1.5, opacity: 0.7 }, post);
  el("path", { d: `M${POST.x - 10} ${postTop} L${POST.x} ${postTop - 10} L${POST.x + 10} ${postTop} Z`, fill: "#6e4a2c" }, post);
  el("ellipse", { cx: POST.x, cy: POST.base, rx: 22, ry: 5, fill: "#000", opacity: 0.15 }, post);

  projs.forEach((p, i) => {
    const g = el("g", {
      class: "project" + (p.link ? "" : " soon"),
      tabindex: 0,
      role: p.link ? "link" : "img",
      "aria-label": p.name + (p.link ? "" : " (kommt bald)"),
    }, projGroup);
    const right = i % 2 === 0;
    const w = p.name.length * 9.2 + 56, h = 30;
    const y = postTop + 14 + i * 40;
    const x0 = POST.x - w / 2 + (right ? -8 : 8);
    const tip = right ? x0 + w + 14 : x0 - 14;
    const pop = el("g", { class: "pop" }, g);
    pop.style.transformOrigin = `${right ? x0 : x0 + w}px ${y + h / 2}px`;
    const d = right
      ? `M${x0} ${y} H${x0 + w} L${tip} ${y + h / 2} L${x0 + w} ${y + h} H${x0} Z`
      : `M${x0 + w} ${y} H${x0} L${tip} ${y + h / 2} L${x0} ${y + h} H${x0 + w} Z`;
    el("path", { d, class: "board" }, pop);
    el("path", { d: `M${x0 + 6} ${y + 9} H${x0 + w - 10} M${x0 + 10} ${y + 21} H${x0 + w - 16}`, class: "grain" }, pop);
    el("circle", { cx: right ? x0 + 7 : x0 + w - 7, cy: y + h / 2, r: 2.2, fill: "#5a3c22" }, pop);
    const t = el("text", { x: x0 + w / 2 + (right ? -2 : 2), y: y + h / 2 + 1, class: "name" }, pop);
    t.textContent = ERWACHSEN ? p.name : p.symbol + " " + p.name;
    const label = p.link ? p.name : "kommt bald";
    g.addEventListener("mouseenter", () => { if (!p.link) showTip(pop, label); });
    g.addEventListener("focus", () => { if (!p.link) showTip(pop, label); });
    g.addEventListener("mouseleave", hideTip);
    g.addEventListener("blur", hideTip);
    const go = () => {
      if (p.link) window.location.href = p.link;
      else { showTip(pop, label); setTimeout(hideTip, 1800); }
    };
    g.addEventListener("click", go);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  });

  // ---------- Wetter-Arten ----------

  // WMO-Wettercode -> Art, Text und Symbol
  function describe(code) {
    if (code === 0) return { kind: "klar", text: "klar", icon: "☀️", nightIcon: "🌙" };
    if (code === 1) return { kind: "klar", text: "überwiegend klar", icon: "🌤️", nightIcon: "🌙" };
    if (code === 2) return { kind: "wolkig", text: "teils bewölkt", icon: "⛅", nightIcon: "☁️" };
    if (code === 3) return { kind: "bedeckt", text: "bedeckt", icon: "☁️" };
    if (code === 45 || code === 48) return { kind: "nebel", text: "Nebel", icon: "🌫️" };
    if (code >= 51 && code <= 57) return { kind: "regen", text: "Nieselregen", icon: "🌦️", amount: 0.4 };
    if (code >= 61 && code <= 67) {
      const amount = code === 61 ? 0.6 : code === 63 ? 1 : 1.6;
      return { kind: "regen", text: code === 61 ? "leichter Regen" : code === 65 ? "starker Regen" : "Regen", icon: "🌧️", amount };
    }
    if (code >= 71 && code <= 77) return { kind: "schnee", text: "Schnee", icon: "🌨️", amount: code === 75 ? 1.6 : 1 };
    if (code >= 80 && code <= 82) return { kind: "regen", text: "Regenschauer", icon: "🌦️", amount: code === 82 ? 1.6 : 1.1 };
    if (code === 85 || code === 86) return { kind: "schnee", text: "Schneeschauer", icon: "🌨️", amount: 1.2 };
    if (code >= 95) return { kind: "gewitter", text: "Gewitter", icon: "⛈️", amount: 1.5 };
    return { kind: "wolkig", text: "wechselhaft", icon: "⛅" };
  }

  const TEST_CODES = { klar: 0, wolkig: 2, bedeckt: 3, nebel: 45, regen: 63, schnee: 73, gewitter: 95 };

  // ---------- Tageszeit ----------

  const minutes = (iso) => {
    const [h, m] = iso.slice(11, 16).split(":").map(Number);
    return h * 60 + m;
  };

  function phaseOf(now, rise, set) {
    if (now < rise - 40 || now > set + 40) return "nacht";
    if (now < rise + 30) return "morgen";
    if (now > set - 30) return "abend";
    return "tag";
  }

  // ---------- Farben ----------

  // Farben je Tageszeit: Himmel oben, Himmel unten, Berge, Hügel, Baumreihen, Wiese, Garten
  const PALETTE = {
    tag:    { sky: ["#5aaee8", "#bfe4f7", "#eef3ea"], far: "#a9cbe6", mid: "#9fcf8f", trees: "#5d9a56", ground: "#86c06f", front: "#77b562" },
    morgen: { sky: ["#5a62b5", "#e3a9b5", "#f8c79a"], far: "#a59ad0", mid: "#8d9aa8", trees: "#4a5a72", ground: "#7a8f84", front: "#6c8279" },
    abend:  { sky: ["#3a3e98", "#c98fb8", "#f3a477"], far: "#8a7fc0", mid: "#6f7b98", trees: "#2f3b5e", ground: "#5d6e78", front: "#52626f" },
    nacht:  { sky: ["#2533b5", "#6d6ee0", "#b7a3ec"], far: "#4a5ccf", mid: "#3646b8", trees: "#18206a", ground: "#2a3aa0", front: "#22308c" },
  };
  // Farbstimmung über Haus, Bäumen und Garten: t = Farbton, m = wie stark, b = Helligkeit
  const MOOD = {
    tag:    { t: [1, 0.98, 0.94], m: 0.2, b: 1 },
    morgen: { t: [1, 0.82, 0.8], m: 0.4, b: 0.92 },
    abend:  { t: [0.9, 0.72, 0.9], m: 0.5, b: 0.78 },
    nacht:  { t: [0.45, 0.55, 1.2], m: 0.85, b: 0.55 },
  };

  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (p, s) => (p >> s) & 255;
    const c = (s) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
    return "#" + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
  }

  // ---------- Bild zeichnen ----------

  let precip = { kind: null, amount: 0, wind: 0 };
  let lastState = null;
  const vb = { x: 0, w: 1600, y: 0 };

  // Auf schmalen Bildschirmen (Handy hochkant) den Ausschnitt um das Haus legen
  let extra = 0;
  function setViewBox() {
    const aspect = innerHeight / innerWidth;
    // Ausschnitt nah am Haus: das Bild wirkt dichter und gemütlicher
    const W = 1300, H = 731, X0 = 50;
    if (aspect > (H / W) * 1.05) {
      const w = Math.max(650, Math.min(W, 900 / aspect));
      const h = w * aspect;
      // Hochformat: Boden nach unten verlängern, damit Haus und Garten höher in die Mitte rücken
      extra = Math.round(Math.max(0, h - 1100) * 0.45);
      vb.x = 575 - w / 2; vb.w = w; vb.y = 900 + extra - h;
    } else {
      extra = 0;
      vb.x = X0; vb.w = W; vb.y = 900 - H;
    }
    svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${900 + extra - vb.y}`);
    // Wegweiser immer rechts im Bild, auf der Wiese
    projGroup.setAttribute("transform", `translate(${Math.min(1180, vb.x + vb.w - 165)} ${Math.round(extra * 0.55)})`);
  }

  function render(state) {
    lastState = state;
    const w = describe(state.code);
    const dark = state.phase === "nacht";
    const gloomy = ["bedeckt", "regen", "schnee", "gewitter", "nebel"].includes(w.kind);
    const grey = dark ? "#262b40" : "#8d97a3";
    const tint = (c) => (gloomy ? mix(c, grey, dark ? 0.35 : 0.45) : c);

    const ready = document.body.classList.contains("ready");
    document.body.className = "phase-" + state.phase + (state.temp < 10 ? " cozy" : "") + (ready ? " ready" : "");

    // Himmel und Ebenen
    const pal = PALETTE[state.phase];
    $("sky-top").setAttribute("stop-color", tint(pal.sky[0]));
    $("sky-bottom").setAttribute("stop-color", tint(pal.sky[1]));
    $("sky-glow").setAttribute("stop-color", tint(pal.sky[2]));
    $("l-far").setAttribute("fill", tint(pal.far));
    $("l-mid").setAttribute("fill", tint(pal.mid));
    $("l-trees").setAttribute("fill", tint(pal.trees));
    $("l-ground").setAttribute("fill", tint(pal.ground));
    $("l-hill").setAttribute("fill", tint(mix(pal.ground, pal.front, 0.5)));
    if ($("l-vhill")) $("l-vhill").setAttribute("fill", tint(mix(pal.ground, pal.mid, 0.35)));
    $("l-front").setAttribute("fill", tint(pal.front));
    $("stars").setAttribute("opacity", dark && state.cloud < 70 ? 1 - state.cloud / 100 : 0);

    // Sonne / Mond auf einem Bogen
    const sun = $("sun"), moon = $("moon");
    const arc = (t) => ({ x: vb.x + 90 + t * (vb.w - 180), y: 440 - Math.sin(Math.PI * t) * Math.min(200, 440 - vb.y - 175) });
    if (!dark) {
      const t = Math.min(1, Math.max(0, (state.now - state.rise) / (state.set - state.rise)));
      const p = arc(t);
      sun.setAttribute("transform", `translate(${p.x} ${p.y})`);
      sun.setAttribute("opacity", gloomy ? 0.25 : 1);
      moon.setAttribute("opacity", 0);
    } else {
      const nightLen = 1440 - (state.set - state.rise);
      const since = (state.now - state.set + 1440) % 1440;
      const p = arc(Math.min(1, Math.max(0, since / nightLen)));
      moon.setAttribute("transform", `translate(${p.x} ${p.y})`);
      moon.setAttribute("opacity", gloomy ? 0.3 : 1);
      sun.setAttribute("opacity", 0);
    }

    // Wolken
    const clouds = $("clouds");
    clouds.innerHTML = "";
    const count = Math.round((state.cloud / 100) * 7);
    const cloudColor = w.kind === "gewitter" ? "#5d6472"
      : gloomy ? (dark ? "#2e3447" : "#a7b0ba")
      : { tag: "#ffffff", morgen: "#f6d6d2", abend: "#cfa9d3", nacht: "#4553b8" }[state.phase];
    const speed = Math.max(40, 160 - state.wind * 3);
    for (let i = 0; i < count; i++) {
      const g = el("g", { class: "cloud" }, clouds);
      g.style.animationDuration = speed * (0.8 + (i % 3) * 0.2) + "s";
      g.style.animationDelay = -(speed * i) / Math.max(count, 1) + "s";
      const y = vb.y + 40 + ((i * 97) % Math.min(220, 440 - vb.y - 120));
      const s = 0.7 + ((i * 37) % 10) / 15;
      const inner = el("g", { transform: `translate(0 ${y}) scale(${s})`, fill: cloudColor, opacity: 0.9 }, g);
      el("ellipse", { cx: 0, cy: 20, rx: 110, ry: 34 }, inner);
      el("circle", { cx: -40, cy: 0, r: 44 }, inner);
      el("circle", { cx: 25, cy: -15, r: 56 }, inner);
      el("circle", { cx: 75, cy: 10, r: 36 }, inner);
    }

    // Haus und Garten abdunkeln (leicht bläulich), Fenster leuchten
    const mood = MOOD[state.phase];
    const m = gloomy ? Math.min(0.9, mood.m + 0.2) : mood.m;
    const t = gloomy ? mood.t.map((v, i) => v * 0.6 + [0.85, 0.88, 0.95][i] * 0.4) : mood.t;
    const b = mood.b * (gloomy && !dark ? 0.9 : 1);
    const L = [0.2126, 0.7152, 0.0722];
    const rows = [0, 1, 2].map((c) =>
      [0, 1, 2].map((j) => ((c === j ? (1 - m) * b : 0) + m * b * t[c] * L[j] * 1.1).toFixed(3)).join(" ") + " 0 0");
    $("dim-matrix").setAttribute("values", rows.join("  ") + "  0 0 0 1 0");
    $("village-lights").setAttribute("opacity", dark ? 1 : state.phase === "tag" ? 0 : 0.85);
    $("lights").setAttribute("opacity", dark ? 1 : state.phase === "tag" ? (w.kind === "gewitter" ? 0.5 : 0) : 0.8);
    $("schneedecke").setAttribute("opacity", w.kind === "schnee" ? 1 : 0);
    $("fog").setAttribute("opacity", w.kind === "nebel" ? (dark ? 0.25 : 0.55) : 0);

    // Wind im Baum
    ["tree", "tree-small"].forEach((id) => {
      const tree = $(id);
      tree.style.setProperty("--sway", Math.min(5, 0.5 + state.wind / 10) + "deg");
      tree.style.setProperty("--sway-speed", Math.max(1.2, 6 - state.wind / 8) + "s");
    });

    // Niederschlag
    precip = { kind: w.kind, amount: w.amount || 0, wind: state.wind };
    resetParticles();

    svg.setAttribute("aria-description", "Wetter gerade: " + w.text);
  }

  // ---------- Regen, Schnee und Blitz ----------

  const canvas = $("weather");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let lastFlash = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    resetParticles();
  }

  function resetParticles() {
    particles = [];
    const isRain = precip.kind === "regen" || precip.kind === "gewitter";
    const isSnow = precip.kind === "schnee";
    if (!isRain && !isSnow) return;
    const area = (innerWidth * innerHeight) / (1280 * 720);
    const n = Math.round((isRain ? 260 : 160) * precip.amount * area);
    for (let i = 0; i < n; i++) particles.push(newParticle(isRain, true));
  }

  function newParticle(isRain, anywhere) {
    return {
      x: Math.random() * (innerWidth + 200) - 100,
      y: anywhere ? Math.random() * innerHeight : -20,
      v: isRain ? 9 + Math.random() * 6 : 0.8 + Math.random() * 1.2,
      len: isRain ? 10 + Math.random() * 10 : 1.5 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function tick(time) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const isRain = precip.kind === "regen" || precip.kind === "gewitter";
    const drift = Math.min(precip.wind / 10, 4);

    if (isRain) {
      ctx.strokeStyle = "rgba(220, 232, 245, 0.55)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (const p of particles) {
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + drift * 2, p.y + p.len);
        p.y += p.v; p.x += drift;
        if (p.y > innerHeight) Object.assign(p, newParticle(true, false));
      }
      ctx.stroke();
    } else if (precip.kind === "schnee") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.len, 0, Math.PI * 2);
        ctx.fill();
        p.y += p.v;
        p.x += Math.sin(time / 1000 + p.phase) * 0.5 + drift / 3;
        if (p.y > innerHeight) Object.assign(p, newParticle(false, false));
      }
    }

    if (precip.kind === "gewitter" && time - lastFlash > 7000 && Math.random() < 0.01) {
      lastFlash = time;
      const f = $("flash");
      f.classList.remove("on");
      void f.offsetWidth;
      f.classList.add("on");
    }

    if (!reduceMotion) requestAnimationFrame(tick);
  }

  // ---------- Daten holen ----------

  const params = new URLSearchParams(location.search);

  function localNowMinutes() {
    const parts = new Intl.DateTimeFormat("de-DE", {
      timeZone: ZEITZONE, hour: "2-digit", minute: "2-digit", hour12: false,
    }).formatToParts(new Date());
    const h = +parts.find((p) => p.type === "hour").value;
    const m = +parts.find((p) => p.type === "minute").value;
    return (h % 24) * 60 + m;
  }

  function applyTestOverrides(state) {
    const w = params.get("wetter");
    const z = params.get("zeit");
    if (w && w in TEST_CODES) {
      state.code = TEST_CODES[w];
      state.cloud = { klar: 5, wolkig: 50, bedeckt: 95, nebel: 90, regen: 95, schnee: 95, gewitter: 100 }[w];
      state.test = true;
    }
    if (z) {
      const at = { tag: 780, morgen: state.rise + 5, abend: state.set - 5, nacht: 60 }[z];
      if (at !== undefined) { state.now = at; state.phase = phaseOf(at, state.rise, state.set); state.test = true; }
    }
    return state;
  }

  async function load() {
    let state;
    try {
      const res = await fetch(API, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const d = await res.json();
      const rise = minutes(d.daily.sunrise[0]);
      const set = minutes(d.daily.sunset[0]);
      state = {
        code: d.current.weather_code,
        temp: d.current.temperature_2m,
        cloud: d.current.cloud_cover,
        wind: d.current.wind_speed_10m,
        now: localNowMinutes(), rise, set,
      };
      state.phase = phaseOf(state.now, rise, set);
      if (!d.current.is_day && state.phase === "tag") state.phase = "nacht";
    } catch (e) {
      state = guessState();
    }
    applyTestOverrides(state);
    render(state);
  }

  // Ohne Wetterdaten: nur Tageszeit mit ungefähren Sonnenzeiten je nach Jahreszeit
  function guessState() {
    const now = localNowMinutes();
    const day = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 1)) / 864e5);
    const len = (12.2 + 3.9 * Math.cos((2 * Math.PI * (day - 172)) / 365)) * 60;
    const noon = 13 * 60 + 35;
    const state = { code: 1, temp: NaN, cloud: 20, wind: 8, now, rise: noon - len / 2, set: noon + len / 2 };
    state.phase = phaseOf(now, state.rise, state.set);
    return state;
  }

  setViewBox();
  sizeCanvas();
  addEventListener("resize", () => {
    setViewBox();
    sizeCanvas();
    if (lastState) render(lastState);
  });
  // Szene sofort zeigen, das echte Wetter blendet danach sanft über
  render(applyTestOverrides(guessState()));
  setTimeout(() => document.body.classList.add("ready"), 50);
  load();
  setInterval(load, 15 * 60 * 1000);
  requestAnimationFrame(tick);
})();
