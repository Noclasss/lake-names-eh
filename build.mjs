// Builds index.html from game.html + province outlines + lake rows (from the official CGNDB API).
import fs from 'node:fs';
import assert from 'node:assert';

const D = Math.PI / 180, R = 6371;
// Lambert conformal conic, same constants as in game.html
const p1 = 49 * D, p2 = 77 * D, l0 = -91.87 * D, f0 = 63.39 * D;
const t = p => Math.tan(Math.PI / 4 + p / 2);
const n = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(t(p2) / t(p1));
const F = Math.cos(p1) * t(p1) ** n / n, r0 = F / t(f0) ** n;
const fwd = (lat, lon) => { const r = F / t(lat * D) ** n, a = n * (lon * D - l0); return [R * r * Math.sin(a), -R * (r0 - r * Math.cos(a))]; };
const inv = (x, y) => { x /= R; y = -y / R; const r = Math.sign(n) * Math.hypot(x, r0 - y), a = Math.atan2(x, r0 - y);
  return [(2 * Math.atan((F / r) ** (1 / n)) - Math.PI / 2) / D, (l0 + a / n) / D]; };

// self-check: projection round-trips
for (const [la, lo] of [[65.69, -123.21], [43.84, -65.11], [54.79, -68.96]]) {
  const [a, b] = inv(...fwd(la, lo)); assert(Math.abs(a - la) < 1e-6 && Math.abs(b - lo) < 1e-6, 'projection round-trip');
}

const area = r => r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0) / 2;
const gj = JSON.parse(fs.readFileSync(new URL('./canada.geojson', import.meta.url)));
let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
const provs = gj.features.map(f => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    const pts = ring.map(([lo, la]) => fwd(la, lo));
    if (Math.abs(area(pts)) < 600) continue; // shortcut: drops islands under ~600 km², fine since no game lake sits on one
    const out = [];
    for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 6) out.push(p); }
    if (out.length < 4) continue;
    for (const [x, y] of out) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    d += 'M' + out.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L') + 'Z';
  }
  return `<path d="${d}"><title>${f.properties.name.replace(' Territory', '')}</title></path>`;
});

const lakes = JSON.parse('[' + fs.readFileSync(new URL('./lakes.rows', import.meta.url), 'utf8').trim().replace(/,$/, '') + ']');
assert(lakes.length >= 40, 'lake rows');
for (const [id, name, pr, la, lo] of lakes) {
  assert(/^[A-Z]{5}$/.test(id) && name && pr >= 10 && la > 41 && la < 84 && lo > -142 && lo < -52, 'bad row ' + name);
  const [x, y] = fwd(la, lo); assert(x >= minX && x <= maxX && y >= minY && y <= maxY, 'lake off map ' + name);
}

const fakes = fs.readFileSync(new URL('./fakes.txt', import.meta.url), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
assert(fakes.length >= 10 && new Set(fakes).size === fakes.length, 'fakes: need 10+ unique (a game can draw 10 fakes)');
for (const f of fakes) assert(!lakes.some(l => l[1] === f), 'fake is also a real lake: ' + f);

const pad = 60, vb = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad].map(Math.round).join(' ');
const html = fs.readFileSync(new URL('./game.html', import.meta.url), 'utf8')
  .replace('__VIEWBOX__', vb).replace('__PROVS__', provs.join('')).replace('__LAKES__', JSON.stringify(lakes)).replace('__FAKES__', JSON.stringify(fakes));
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('ok', lakes.length, 'lakes', (html.length / 1024).toFixed(0) + ' KB', 'viewBox', vb);
