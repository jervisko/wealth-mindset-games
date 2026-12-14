// Pulls the latest uploads from the Wealth Mindset POV channel feed into data/videos.json.
import { readFile, writeFile } from 'node:fs/promises';

const CHANNEL = 'UCj1yzzgHGkNROmf_zR4JZhQ';
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`;
const OUT = 'data/videos.json';

const decode = s => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
const pick = (xml, tag) => { const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return m ? decode(m[1]) : ''; };

const res = await fetch(FEED, { headers: { 'user-agent': 'wealth-mindset-games-bot' } });
if (!res.ok) { console.error(`Feed request failed: ${res.status}`); process.exit(1); }
const xml = await res.text();

const fresh = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
  id: pick(e, 'yt:videoId'),
  title: pick(e, 'title'),
  published: pick(e, 'published'),
  description: pick(e, 'media:description').slice(0, 1500),
})).filter(v => v.id && v.title);

let old = [];
try { old = JSON.parse(await readFile(OUT, 'utf8')).videos || []; } catch {}

const byId = new Map(old.map(v => [v.id, v]));
let added = 0;
for (const v of fresh) {
  if (!byId.has(v.id)) added++;
  byId.set(v.id, { ...byId.get(v.id), ...v });
}
const videos = [...byId.values()].sort((a, b) => (b.published || '').localeCompare(a.published || ''));

const next = JSON.stringify({ channel: CHANNEL, videos }, null, 2) + '\n';
let prev = '';
try { prev = await readFile(OUT, 'utf8'); } catch {}
if (next !== prev) await writeFile(OUT, next);
console.log(`${fresh.length} in feed, ${added} new, ${videos.length} total.`);
