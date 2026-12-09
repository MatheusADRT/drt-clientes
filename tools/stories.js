// Stories (9:16) e capas de destaques do Instagram, em 2160x3840 (2x).
// Uso: node tools/stories.js <spec.json> <pasta-saida>
// Spec: { "items": [ {kind:"cover", name, icon, bg, fg} | {kind:"story", theme, kicker, title, em, text, shot} ] }
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const FD = 'file://' + path.join(__dirname, 'social-fonts') + '/';
const TH = { blue: ['#1D44D6', '#FFFFFF', '#D4FF3A'], lime: ['#D4FF3A', '#0A0A0A', '#1D44D6'], paper: ['#F6F7F7', '#0B1A21', '#1D44D6'], agito: ['#1a0f0d', '#FFFFFF', '#E2483D'], marcola: ['#0A0A0A', '#F4F4F2', '#D4FF3A'], belle: ['#F1D9DE', '#3F2C25', '#B0846C'], carolina: ['#F7EBEE', '#3B2028', '#7A2A44'], dkrenov: ['#F4F2EE', '#1B1D20', '#FE4B01'] };
const md = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;br>/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const css = `@font-face{font-family:A;src:url(${FD}archivo.woff2);font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:M;src:url(${FD}jetbrains-mono.woff2);font-weight:100 800}
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;font-family:A;-webkit-font-smoothing:antialiased}
h1{font:900 150px/.88 A;font-stretch:62%;text-transform:uppercase;letter-spacing:-.01em} h1 em{font-style:normal}
.k{font:600 26px/1 M;letter-spacing:.2em;text-transform:uppercase}
.t{font:400 40px/1.35 A} .t b{font-weight:700}
.phone{position:absolute;background:#0d0d0d;border-radius:84px;padding:18px;box-shadow:0 70px 140px rgba(0,0,0,.35)}.phone img{display:block;width:100%;border-radius:68px}`;
function html(it, base) {
  if (it.kind === 'cover') { const [bg, fg, ac] = TH[it.theme || 'blue'];
    return `<body style="background:${bg};color:${fg};display:grid;place-items:center"><div style="text-align:center"><div style="font:900 ${it.size || 300}px/1 A;font-stretch:62%;color:${ac}">${md(it.icon)}</div><div class="k" style="font-size:44px;margin-top:40px;color:${fg}">${md(it.name)}</div></div></body>`; }
  const [bg, fg, ac] = TH[it.theme || 'blue'];
  return `<body style="background:${bg};color:${fg};position:relative">
  <div class="k" style="position:absolute;left:84px;top:190px;color:${ac}">${md(it.kicker || '')}</div>
  <h1 style="position:absolute;left:78px;right:78px;top:250px;font-size:${it.size || 150}px">${md(it.title)}${it.em ? `<br><em style="color:${ac}">${md(it.em)}</em>` : ''}</h1>
  <div class="t" style="position:absolute;left:84px;right:84px;top:${it.textTop || 640}px;opacity:.9">${md(it.text || '')}</div>
  ${it.shot ? `<div class="phone" style="left:200px;top:${it.phoneTop || 880}px;width:680px"><img src="file://${path.resolve(base, it.shot)}"></div>` : ''}
  ${it.list ? `<div style="position:absolute;left:84px;right:84px;top:${it.listTop || 700}px;display:grid;gap:44px">` + it.list.map((l, j) => `<div style="display:grid;grid-template-columns:110px 1fr;align-items:baseline;border-top:4px solid ${fg}22;padding-top:34px"><div style="font:900 80px/1 A;font-stretch:62%;color:${ac}">${j + 1}</div><div style="font:700 50px/1.15 A">${md(l[0])}<div class="t" style="font-weight:400;font-size:36px;margin-top:10px;opacity:.85">${md(l[1] || '')}</div></div></div>`).join('') + '</div>' : ''}
  <div style="position:absolute;left:0;right:0;bottom:0;height:260px;background:linear-gradient(transparent,${bg} 70%)"></div>
  <div class="k" style="position:absolute;left:84px;bottom:150px;font-size:28px">DRT CREATION · drtcreation.com</div></body>`;
}
(async () => { const [sp, out] = process.argv.slice(2); const spec = JSON.parse(fs.readFileSync(sp, 'utf8')); const base = path.dirname(path.resolve(sp)); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  for (let i = 0; i < spec.items.length; i++) { const it = spec.items[i]; const f = path.join(out, '.t.html'); fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>${html(it, base)}</html>`);
    await p.goto('file://' + path.resolve(f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, (it.file || String(i + 1).padStart(2, '0')) + '.jpg'), type: 'jpeg', quality: 92 }); fs.unlinkSync(f); }
  await b.close(); console.log('ok', spec.items.length, '→', out); })();
