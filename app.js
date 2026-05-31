const fields = {
  region: document.querySelector("#prospect-region"),
  score: document.querySelector("#prospect-score"),
  name: document.querySelector("#prospect-name"),
  summary: document.querySelector("#prospect-summary"),
  status: document.querySelector("#prospect-status"),
  action: document.querySelector("#prospect-action"),
};

const regionLookup = {
  copenhagen: { title: "Copenhagen Partners", postalHints: ["2100", "1364", "1408", "1432"] },
  frankfurt: { title: "Frankfurt Partners", postalHints: ["60311", "60439"] },
};

const world = {
  width: 1200,
  height: 720,
};

const regionLayouts = {
  frankfurt: { x: 240, y: 250, w: 320, h: 260 },
  copenhagen: { x: 700, y: 140, w: 330, h: 300 },
};

const embeddedPartnerMap = (() => {
  const map = { drawings: {}, popups: {} };
  const addPolygon = (id, title, description, nodes) => {
    map.drawings[id] = {
      id,
      type: "POLYGON",
      nodes: nodes.map(([lat, long]) => ({ lat, long })),
    };
    map.popups[id] = { id, title, description };
  };
  const addPoint = (id, title, description, lat, long) => {
    map.drawings[id] = { id, type: "POINT_REGULAR", nodes: [{ lat, long }] };
    map.popups[id] = { id, title, description };
  };
  const regionDescription =
    "Each restaurant on this map is a potential operating partner for the Harvesting Energy system: a place where organic waste, disposal costs, and energy recovery can be evaluated in context.";

  addPolygon("frankfurt-region", "Frankfurt Partners", regionDescription, [
    [50.163308208105796, 8.527303550714805],
    [50.16707706945972, 8.769999896322767],
    [49.99718399046828, 8.822951826273597],
    [49.992669511885026, 8.533272014649853],
    [50.163308208105796, 8.527303550714805],
  ]);
  addPoint("restaurant-klosterhof", "Restaurant Klosterhof", "Weißfrauenstraße 3, 60311, Frankfurt am Main, Altstadt, Hessen", 50.10938, 8.67718);
  addPoint("salzkammer", "Salzkammer", "Weißadlergasse 15, 60311, Frankfurt am Main, Altstadt, Hessen", 50.1114, 8.6782);
  addPoint("roemer-pils-brunnen", "Römer Pils Brunnen", "Töngesgasse 19, 60311, Frankfurt am Main, Altstadt, Hessen", 50.11328999999999, 8.683720000000001);
  addPoint("schwarzer-platz", "Schwarzer Platz", "Erich-Ollenhauer-Ring 8, 60439, Frankfurt am Main, Heddernheim, Hessen", 50.1599, 8.633799999999999);

  addPolygon("copenhagen-region", "Copenhagen Partners", regionDescription, [
    [55.715272124155646, 12.458428894581766],
    [55.73630423956327, 12.577450247248311],
    [55.62530112081174, 12.683727889790264],
    [55.57300933486117, 12.537588001006377],
    [55.715272124155646, 12.458428894581766],
  ]);
  addPoint("terra", "Tèrra", "Ryesgade 65, 2100, København Ø", 55.694664, 12.570705);
  addPoint("bistro-lupa", "Bistro Lupa", "Marstalsgade 8, 2100, København Ø", 55.703507000000016, 12.585158);
  addPoint("ark", "Ark", "Nørre Farimagsgade 63, 1364, København K", 55.6852, 12.5682);
  addPoint("kadeau", "Kadeau", "Wildersgade 10B, 1408, København K", 55.672216599999985, 12.588848099999996);
  addPoint("alchemist", "Alchemist", "Refshalevej 173C, 1432, København K", 55.693737000000006, 12.613745999999999);

  return map;
})();

const cityBasemaps = {
  frankfurt: {
    label: "Frankfurt am Main",
    streets: ["Töngesgasse", "Weißadlergasse", "Zeil", "Innenstadt"],
    svg: `
      <path class="map-corridor" d="M0 176 C46 150 86 160 126 178 C176 202 226 194 285 160 L285 245 L0 245 Z" />
      <path class="map-park" d="M218 28 C260 34 280 62 270 96 C244 112 210 102 198 74 C194 54 202 38 218 28 Z" />
      <path class="map-road major" d="M22 88 C72 64 118 58 164 72 C204 84 230 110 270 126" />
      <path class="map-road major" d="M62 22 L244 218" />
      <path class="map-road" d="M26 48 L260 48" />
      <path class="map-road" d="M18 118 L274 118" />
      <path class="map-road" d="M38 148 L248 148" />
      <path class="map-road" d="M112 18 L112 160" />
      <path class="map-road" d="M158 24 L158 172" />
      <path class="map-road" d="M204 40 L204 196" />
      <text x="28" y="40">Innenstadt</text>
      <text x="148" y="112">Altstadt</text>
      <text x="104" y="206">South district</text>
    `,
  },
  copenhagen: {
    label: "Copenhagen, Denmark",
    streets: ["Ryesgade", "Nørre Farimagsgade", "Wildersgade", "Refshalevej"],
    svg: `
      <path class="map-corridor" d="M232 0 L290 0 L290 275 L238 275 C258 208 250 154 226 112 C210 82 214 40 232 0 Z" />
      <path class="map-corridor" d="M20 44 C70 22 116 30 142 68 C110 92 58 96 18 76 Z" />
      <path class="map-park" d="M58 150 C92 130 128 138 144 166 C128 198 84 206 54 184 C44 170 46 158 58 150 Z" />
      <path class="map-road major" d="M28 88 C82 92 126 114 162 148 C194 178 226 196 268 204" />
      <path class="map-road major" d="M178 34 C150 80 148 132 170 184 C184 216 182 244 164 272" />
      <path class="map-road" d="M48 52 L248 238" />
      <path class="map-road" d="M70 28 L258 206" />
      <path class="map-road" d="M34 130 L220 130" />
      <path class="map-road" d="M42 176 L234 176" />
      <path class="map-road" d="M112 36 L112 246" />
      <text x="42" y="38">Østerbro</text>
      <text x="130" y="126">København K</text>
      <text x="184" y="222">Refshalevej</text>
    `,
  },
};

let expressData;
let mapWorld;
let mapRecords = [];
let regionRecords = new Map();
let currentRegionKey = "copenhagen";
let mapMode = "overview";
let currentMapView = { centerX: world.width / 2, centerY: world.height / 2, scale: 1 };

function rawBounds(nodes) {
  return nodes.reduce(
    (bounds, node) => ({
      minLat: Math.min(bounds.minLat, node.lat),
      maxLat: Math.max(bounds.maxLat, node.lat),
      minLng: Math.min(bounds.minLng, node.long),
      maxLng: Math.max(bounds.maxLng, node.long),
    }),
    { minLat: Infinity, maxLat: -Infinity, minLng: Infinity, maxLng: -Infinity }
  );
}

function projectInRegion(lat, lng, region) {
  const layout = regionLayouts[region.key];
  const pad = 42;
  const xRatio = (lng - region.rawBounds.minLng) / Math.max(region.rawBounds.maxLng - region.rawBounds.minLng, 0.0001);
  const yRatio = (region.rawBounds.maxLat - lat) / Math.max(region.rawBounds.maxLat - region.rawBounds.minLat, 0.0001);
  const x = layout.x + pad + xRatio * (layout.w - pad * 2);
  const y = layout.y + pad + yRatio * (layout.h - pad * 2);
  return { x, y };
}

function boundsFromPoints(points) {
  return points.reduce(
    (bounds, point) => ({
      minX: Math.min(bounds.minX, point.x),
      minY: Math.min(bounds.minY, point.y),
      maxX: Math.max(bounds.maxX, point.x),
      maxY: Math.max(bounds.maxY, point.y),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
  );
}

function addRegionBasemap(key) {
  const layout = regionLayouts[key];
  const basemap = cityBasemaps[key];
  if (!layout || !basemap) return;
  const panel = document.createElement("div");
  panel.className = "map-region-base";
  panel.style.left = `${layout.x}px`;
  panel.style.top = `${layout.y}px`;
  panel.style.width = `${layout.w}px`;
  panel.style.height = `${layout.h}px`;
  panel.innerHTML = `
    <svg viewBox="0 0 ${layout.w} ${layout.h}" aria-hidden="true">${basemap.svg}</svg>
    <span class="city-label">${basemap.label}</span>
    <span class="street-list">${basemap.streets.join(" · ")}</span>
  `;
  mapWorld.appendChild(panel);
}

function addWorldConnectors() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "map-world-routes");
  svg.setAttribute("viewBox", `0 0 ${world.width} ${world.height}`);
  svg.innerHTML = `
    <path d="M532 374 C620 300 734 254 874 232" />
  `;
  mapWorld.appendChild(svg);
}

function addGlobeOverview() {
  const globe = document.createElement("div");
  globe.className = "globe-overview";
  globe.setAttribute("aria-label", "Launch region globe overview");
  globe.innerHTML = `
    <div class="globe-sphere" aria-hidden="true">
      <img class="globe-earth" src="./assets/earth-globe-atlantic-no-glow.png" alt="" />
      <svg class="globe-overlay" viewBox="0 0 620 620" aria-hidden="true">
        <path class="globe-route route-one" d="M420 196 C444 178 466 172 490 170" />
      </svg>
      <button type="button" class="globe-pin globe-pin-frankfurt" data-region="frankfurt" aria-label="Land on Frankfurt partner map">
        <span>Frankfurt</span>
      </button>
      <button type="button" class="globe-pin globe-pin-copenhagen" data-region="copenhagen" aria-label="Land on Copenhagen partner map">
        <span>Copenhagen</span>
      </button>
    </div>
    <p class="globe-caption">Two launch regions. Nine restaurant partners.</p>
  `;
  globe.querySelectorAll(".globe-pin").forEach((button) => {
    button.addEventListener("click", () => selectRegion(button.dataset.region));
  });
  mapWorld.appendChild(globe);
}

function spreadClusteredMarkers(records) {
  const clusters = [];
  const visited = new Set();
  const threshold = 30;

  records.forEach((record) => {
    if (visited.has(record.id)) return;
    const cluster = [record];
    visited.add(record.id);

    for (let changed = true; changed; ) {
      changed = false;
      records.forEach((candidate) => {
        if (visited.has(candidate.id)) return;
        const isClose = cluster.some((item) => Math.hypot(item.x - candidate.x, item.y - candidate.y) < threshold);
        if (isClose) {
          cluster.push(candidate);
          visited.add(candidate.id);
          changed = true;
        }
      });
    }

    clusters.push(cluster);
  });

  clusters
    .filter((cluster) => cluster.length > 1)
    .forEach((cluster) => {
      const centerX = cluster.reduce((sum, item) => sum + item.x, 0) / cluster.length;
      const centerY = cluster.reduce((sum, item) => sum + item.y, 0) / cluster.length;
      const radius = Math.min(34, 18 + cluster.length * 3);
      cluster
        .sort((a, b) => a.title.localeCompare(b.title))
        .forEach((record, index) => {
          const angle = -Math.PI / 2 + (index / cluster.length) * Math.PI * 2;
          record.x = centerX + Math.cos(angle) * radius;
          record.y = centerY + Math.sin(angle) * radius;
          record.button.style.left = `${record.x}px`;
          record.button.style.top = `${record.y}px`;
        });
    });
}

function normalizeRegion(title = "") {
  const lower = title.toLowerCase();
  if (lower.includes("copenhagen")) return "copenhagen";
  if (lower.includes("frankfurt")) return "frankfurt";
  return "";
}

function setPanel({ region, score = "Partner network", name, summary, status, action }) {
  fields.region.textContent = region;
  fields.score.textContent = score;
  fields.name.textContent = name;
  fields.summary.textContent = summary || "";
  fields.summary.hidden = !summary;
  fields.status.textContent = status;
  fields.action.textContent = action;
}

function isPartnerPoint(drawing, popup) {
  return drawing?.type?.startsWith("POINT") && popup?.description && !popup.title?.includes("Region");
}

function applyMapTransform() {
  const shell = document.querySelector(".live-map-shell").getBoundingClientRect();
  const x = shell.width / 2 - currentMapView.centerX * currentMapView.scale;
  const y = shell.height / 2 - currentMapView.centerY * currentMapView.scale - 8;
  mapWorld.style.transform = `translate(${x}px, ${y}px) scale(${currentMapView.scale})`;
}

function moveToBounds(bounds, zoom = 1.95) {
  const shell = document.querySelector(".live-map-shell").getBoundingClientRect();
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  const availableW = shell.width * 0.72;
  const availableH = shell.height * 0.62;
  const fitScale = Math.min(availableW / Math.max(bounds.maxX - bounds.minX, 80), availableH / Math.max(bounds.maxY - bounds.minY, 80), zoom);
  const scale = Math.max(0.72, Math.min(fitScale, 2.6));
  currentMapView = { centerX, centerY, scale };
  applyMapTransform();
}

function selectOverview() {
  if (!mapWorld) return;
  mapMode = "overview";
  mapWorld.classList.add("overview");
  document.querySelectorAll(".store-button").forEach((button) => {
    button.classList.remove("active");
  });
  document.querySelector("[data-map-back]")?.setAttribute("hidden", "");
  document.querySelectorAll(".custom-marker").forEach((marker) => marker.classList.remove("active"));
  currentMapView = { centerX: 411, centerY: 292, scale: 0.72 };
  applyMapTransform();
  setPanel({
    region: "Harvesting Energy Outreach",
    score: "Partner network",
    name: "Launch-region overview",
    summary:
      "Frankfurt and Copenhagen were selected as focused launch contexts for testing restaurant outreach, waste intake, operating savings, and partner-facing reporting.",
    status: "9 restaurant partners",
    action: "Select a city pin, use a region button, or enter a postal code to open a city-level partner map.",
  });
}

function selectRegion(key) {
  const record = regionRecords.get(key);
  if (!record) return;
  currentRegionKey = key;
  mapMode = "region";
  mapWorld.classList.remove("overview");
  document.querySelector("[data-map-back]")?.removeAttribute("hidden");
  document.querySelectorAll(".store-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.region === key);
  });
  document.querySelectorAll(".custom-marker").forEach((marker) => marker.classList.remove("active"));
  moveToBounds(record.bounds);
  setPanel({
    region: "Harvesting Energy Outreach",
    score: "Partner network",
    name: record.title,
    summary:
      `${record.title.replace(" Partners", "")} is used as a practical launch context: a dense restaurant area where the team can test site outreach, intake logging, waste volume, energy recovery, and savings assumptions.`,
    status: `${record.partners.length} partner locations in this region.`,
    action: "Select a partner marker to view its restaurant address.",
  });
}

function selectPartner(id) {
  const record = mapRecords.find((item) => item.id === id);
  if (!record) return;
  mapMode = "region";
  mapWorld.classList.remove("overview");
  document.querySelector("[data-map-back]")?.removeAttribute("hidden");
  document.querySelectorAll(".custom-marker").forEach((marker) => {
    marker.classList.toggle("active", marker.dataset.id === id);
  });
  moveToBounds({ minX: record.x - 36, minY: record.y - 36, maxX: record.x + 36, maxY: record.y + 36 }, 2.35);
  setPanel({
    region: record.regionTitle,
    score: "Restaurant partner",
    name: record.title,
    summary: "",
    status: record.description,
    action: "Use the address to review site fit during outreach and intake.",
  });
}

function matchPostalCode(value) {
  const cleaned = value.trim().toLowerCase();
  if (!cleaned) return undefined;
  return Object.entries(regionLookup).find(([, config]) =>
    config.postalHints.some((hint) => cleaned.startsWith(hint))
  )?.[0];
}

function buildMap(data) {
  mapRecords = [];
  regionRecords = new Map();
  const target = document.querySelector("#live-map");
  target.innerHTML = `
    <div class="map-world">
      <div class="map-grid"></div>
      <svg class="map-shapes" viewBox="0 0 ${world.width} ${world.height}" aria-hidden="true"></svg>
    </div>
  `;
  mapWorld = target.querySelector(".map-world");
  const svg = target.querySelector(".map-shapes");
  addGlobeOverview();
  Object.keys(regionLayouts).forEach(addRegionBasemap);
  addWorldConnectors();

  Object.entries(data.drawings).forEach(([id, drawing]) => {
    const popup = data.popups[id];
    if (drawing.type === "POLYGON" && popup?.title?.includes("Partners")) {
      const key = normalizeRegion(popup.title);
      const layout = regionLayouts[key];
      const raw = rawBounds(drawing.nodes);
      const draftRegion = { key, rawBounds: raw };
      const points = drawing.nodes.map((node) => projectInRegion(node.lat, node.long, draftRegion));
      const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      polygon.setAttribute("points", points.map((point) => `${point.x},${point.y}`).join(" "));
      polygon.dataset.region = key;
      svg.appendChild(polygon);

      const bounds = boundsFromPoints(points);
      const label = document.createElement("span");
      label.className = "map-region-label";
      label.textContent = popup.title;
      label.style.left = `${bounds.minX + 10}px`;
      label.style.top = `${bounds.minY + 10}px`;
      mapWorld.appendChild(label);

      regionRecords.set(key, {
        key,
        title: popup.title,
        description: popup.description,
        rawBounds: raw,
        bounds,
        partners: [],
      });
    }
  });

  Object.entries(data.drawings).forEach(([id, drawing]) => {
    const popup = data.popups[id];
    if (!isPartnerPoint(drawing, popup)) return;
    const node = drawing.nodes[0];
    const rawRegion = [...regionRecords.entries()].find(([, record]) =>
      node.long >= record.rawBounds.minLng &&
      node.long <= record.rawBounds.maxLng &&
      node.lat >= record.rawBounds.minLat &&
      node.lat <= record.rawBounds.maxLat
    );
    const key = rawRegion?.[0] || "";
    const point = rawRegion ? projectInRegion(node.lat, node.long, rawRegion[1]) : { x: 0, y: 0 };
    const region = [...regionRecords.entries()].find(([, record]) =>
      point.x >= record.bounds.minX &&
      point.x <= record.bounds.maxX &&
      point.y >= record.bounds.minY &&
      point.y <= record.bounds.maxY
    );
    const regionTitle = region?.[1]?.title || "Harvesting Energy Partners";
    const button = document.createElement("button");
    button.className = "custom-marker";
    button.dataset.id = id;
    button.dataset.title = popup.title;
    button.style.left = `${point.x}px`;
    button.style.top = `${point.y}px`;
    button.setAttribute("aria-label", `${popup.title}: ${popup.description}`);
    button.addEventListener("click", () => selectPartner(id));
    mapWorld.appendChild(button);

    const record = {
      id,
      key,
      regionTitle,
      title: popup.title,
      description: popup.description,
      x: point.x,
      y: point.y,
      button,
    };
    mapRecords.push(record);
    if (regionRecords.has(key)) regionRecords.get(key).partners.push(record);
  });

  spreadClusteredMarkers(mapRecords);
  selectOverview();
}

document.querySelectorAll(".store-button").forEach((button) => {
  if (!button.dataset.region) return;
  button.addEventListener("click", () => selectRegion(button.dataset.region));
});

document.querySelector("[data-map-back]")?.addEventListener("click", selectOverview);

document.querySelector("#zip-search")?.addEventListener("input", (event) => {
  const key = matchPostalCode(event.target.value);
  if (key) selectRegion(key);
});

document.querySelectorAll(".bar-chart").forEach((chart) => {
  const values = chart.dataset.values.split(",").map((value) => Number(value));
  const unit = chart.dataset.unit;
  const max = Math.max(...values);
  chart.innerHTML = values
    .map((value, index) => {
      const height = Math.max(8, Math.round((value / max) * 100));
      return `<div class="bar" style="height:${height}%"><span>${value} ${unit}</span><em>Y${index + 1}</em></div>`;
    })
    .join("");
});

function loadPartnerMap() {
  expressData = embeddedPartnerMap;
  buildMap(expressData);

  if (window.location.protocol === "file:") return;

  fetch("./assets/expressmap.json")
    .then((response) => response.json())
    .then((data) => {
      expressData = data;
      buildMap(expressData);
    })
    .catch(() => {
      expressData = embeddedPartnerMap;
      buildMap(expressData);
    });
}

loadPartnerMap();
