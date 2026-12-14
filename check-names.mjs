// Checks every name in the game against Canada's official names database (CGNDB):
// each real lake must match its record exactly; each fake must match no Canadian place name at all.
// Run: node check-names.mjs   (needs internet)
import fs from 'node:fs';

const API = 'https://geogratis.gc.ca/services/geoname/en/geonames';
const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };
const rows = JSON.parse('[' + fs.readFileSync(new URL('./lakes.rows', import.meta.url), 'utf8').trim().replace(/,$/, '') + ']');
const fakes = fs.readFileSync(new URL('./fakes.txt', import.meta.url), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
let bad = 0;

for (const [id, name, pr, lat, lon] of rows) {
  const g = await get(`${API}/${id}.json`);
  const ok = g.name === name && g.status.code === 'official' && g.province.code === String(pr) && g.latitude === lat && g.longitude === lon;
  if (!ok) { bad++; console.log('REAL MISMATCH', id, name, '->', g.name, g.status.code, g.province.code, g.latitude, g.longitude); }
}

const core = n => n.replace(/^Lac /, '').replace(/ (Lake|Pond)$/, '').toLowerCase();
for (const f of fakes) {
  const c = core(f);
  const g = await get(`${API}.json?q=${encodeURIComponent(c)}&num=1000`);
  const hits = g.items.filter(i => i.name.toLowerCase().includes(c));
  if (hits.length) { bad++; console.log('FAKE IS REAL', f, '->', hits.slice(0, 3).map(h => `${h.name} (${h.province.code})`).join(', ')); }
}
if (new Set(fakes).size !== fakes.length) { bad++; console.log('duplicate fake'); }
console.log(bad ? `${bad} problem(s)` : `ok: ${rows.length} real lakes match, ${fakes.length} fakes match no Canadian place`);
process.exit(bad ? 1 : 0);
