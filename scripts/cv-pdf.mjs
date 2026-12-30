// Génère les CV PDF (FR et EN) à partir des pages /cv et /en/cv du site construit (dist/).
// Usage : npm run build && node scripts/cv-pdf.mjs [--force]
// Contrainte : une seule page A4. Si le contenu déborde, la mise en page est réduite (jusqu'à 85 %) ;
// au-delà, le script échoue plutôt que de produire un CV de deux pages.
// Les PDF ne sont régénérés que si le HTML du CV a changé (empreinte dans public/documents/cv-hash.json),
// pour éviter des fichiers différents à chaque exécution (les PDF contiennent une date de création).
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const DIST = 'dist';
const OUT = 'public/documents';
const HASH_FILE = join(OUT, 'cv-hash.json');
const force = process.argv.includes('--force');
const jobs = [
  { lang: 'fr', page: 'cv.html', url: '/cv', file: 'CV_Maeva_FR.pdf', label: 'CV' },
  { lang: 'en', page: 'en/cv.html', url: '/en/cv', file: 'CV_Maeva_EN.pdf', label: 'Résumé' },
];

// Empreinte du contenu : HTML sans la date de mise à jour du pied de page
const strip = (h) => h.replace(/<p class="cv-ft">[\s\S]*?<\/p>/, '');
const hashes = {};
for (const j of jobs) hashes[j.lang] = createHash('sha256').update(strip(await readFile(join(DIST, j.page), 'utf8'))).digest('hex');
let previous = {};
try { previous = JSON.parse(await readFile(HASH_FILE, 'utf8')); } catch {}
const todo = jobs.filter((j) => force || previous[j.lang] !== hashes[j.lang]);
if (!todo.length) { console.log('CV inchangé : aucun PDF régénéré.'); process.exit(0); }

// Petit serveur statique sur dist/ (format « file » d'Astro : /cv → cv.html)
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let f = join(DIST, p);
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); } catch { if (!extname(f)) f += '.html'; }
  let body;
  try { body = await readFile(f); } catch { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
  res.end(body);
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
try {
  for (const j of todo) {
    const page = await browser.newPage();
    await page.goto(base + j.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Ajuste l'échelle pour tenir sur une page (hauteur utile A4 : 297 − 10 − 11 mm)
    await page.emulateMedia({ media: 'print' });
    await page.setViewportSize({ width: Math.round((210 - 24) * 96 / 25.4), height: 1200 });
    const zoom = await page.evaluate(() => {
      const avail = (297 - 21) * 96 / 25.4 - 2, sheet = document.querySelector('.sheet');
      // getBoundingClientRect tient déjà compte du zoom CSS
      const h = () => sheet.getBoundingClientRect().height;
      let z = 1;
      while (h() > avail && z > 0.85) { z = +(z - 0.01).toFixed(2); document.body.style.zoom = z; }
      return h() <= avail ? z : null;
    });
    if (!zoom) throw new Error(`${j.file} : le contenu dépasse une page A4 même réduit à 85 %. Raccourcir le contenu.`);
    await page.pdf({
      path: join(OUT, j.file), format: 'A4', printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font:7px system-ui,sans-serif;color:#8a8f88;padding:0 12mm 4mm;display:flex;justify-content:space-between">
        <span>Maeva Gaudin · ${j.label}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    });
    await page.close();
    const pages = ((await readFile(join(OUT, j.file), 'latin1')).match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (pages !== 1) throw new Error(`${j.file} : ${pages} pages au lieu d'une.`);
    console.log(`${j.file} généré (1 page, échelle ${Math.round(zoom * 100)} %).`);
  }
} finally {
  await browser.close();
  server.close();
}
await writeFile(HASH_FILE, JSON.stringify({ ...previous, ...Object.fromEntries(todo.map((j) => [j.lang, hashes[j.lang]])) }, null, 2) + '\n');
