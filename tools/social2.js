// Gerador de posts do Instagram, estilo 2 (dez/2026): cada post com a cara do cliente, texto curto, telas grandes.
// Uso: node tools/social2.js <spec.json> <pasta-saida>
// Saída: 01.jpg, 02.jpg… em 2160x2700 (formato 4:5 em 2x, bem nítido no Instagram).
//
// Spec: { "date": "...", "theme": "belle|marcola|agito|drt-lime|drt-blue|drt-paper", "caption": "...", "slides": [ ... ] }
// Kinds:
//  hook    {kicker, title, em, sub, shot, tilt}    capa: frase grande + celular grande saindo pela borda
//  poster  {kicker, title, sub, sticker}           cartaz: texto gigante em caixa alta
//  number  {kicker, num, unit, label, sub, shot}   número forte de um projeto real
//  phone   {kicker, title, text, shot}             uma tela de celular grande
//  duo     {kicker, title, text, shots:[a,b]}      duas telas lado a lado
//  desktop {kicker, title, text, shot}             tela de computador (prints d-*.png)
//  list    {kicker, title, items:[[t, d]...]}      lista curta (máx. 4)
//  cta     {title, em, text}                       chamada final: "Commentez « SITE »" (a automação da Meta manda a mensagem)
// shot = caminho de um print de tools/shots.js (social/shots/<cliente>/m-*.png ou d-*.png), relativo ao spec.
// Texto: **negrito** e *destaque* (cor de destaque).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const FD = 'file://' + path.join(__dirname, 'social-fonts') + '/';
const T = {
  belle:      { bg: '#F1D9DE', bg2: '#E9C4CC', ink: '#3F2C25', soft: '#6A4E42', acc: '#B0846C', btn: '#3F2C25', btnInk: '#F3E8DC', display: "'G'", dw: 400, up: false, track: '-.02em', em: "'G'", emStyle: 'normal' },
  marcola:    { bg: '#0A0A0A', bg2: '#1b1f0a', ink: '#F4F4F2', soft: '#B9B9B4', acc: '#D4FF3A', btn: '#D4FF3A', btnInk: '#0A0A0A', display: "'A'", dw: 900, stretch: '68%', up: true, track: '-.01em', em: "'IS'", emStyle: 'italic' },
  agito:      { bg: '#1a0f0d', bg2: '#7a1d17', ink: '#FFFFFF', soft: '#E8D6D2', acc: '#E2483D', btn: '#E2483D', btnInk: '#fff', display: "'U'", dw: 800, up: false, track: '-.04em', em: "'U'", emStyle: 'normal' },
  carolina:   { bg: '#F7EBEE', bg2: '#EFD3DA', ink: '#3B2028', soft: '#6B4A53', acc: '#7A2A44', btn: '#7A2A44', btnInk: '#FFF', display: "'N'", dw: 300, up: false, track: '-.02em', em: "'NI'", emStyle: 'italic', body: ['hanken-grotesk-latin-400-normal.woff2', 'hanken-grotesk-latin-600-normal.woff2'] },
  dkrenov:    { bg: '#F4F2EE', bg2: '#ffe2d4', ink: '#1B1D20', soft: '#2D3035', acc: '#FE4B01', btn: '#FE4B01', btnInk: '#FFF', display: "'A'", dw: 800, stretch: '100%', up: false, track: '-.03em', em: "'A'", emStyle: 'normal' },
  'drt-lime': { bg: '#D4FF3A', bg2: '#c4ef2a', ink: '#0A0A0A', soft: '#1f1f1f', acc: '#1D44D6', btn: '#0A0A0A', btnInk: '#D4FF3A', display: "'A'", dw: 900, stretch: '62%', up: true, track: '-.01em', em: "'A'", emStyle: 'normal' },
  'drt-blue': { bg: '#1D44D6', bg2: '#2f57f0', ink: '#FFFFFF', soft: '#DCE3FF', acc: '#D4FF3A', btn: '#D4FF3A', btnInk: '#0A0A0A', display: "'A'", dw: 900, stretch: '62%', up: true, track: '-.01em', em: "'A'", emStyle: 'normal' },
  'drt-paper':{ bg: '#F6F7F7', bg2: '#e6e9ea', ink: '#0B1A21', soft: '#3b5664', acc: '#1D44D6', btn: '#0B1A21', btnInk: '#F6F7F7', display: "'A'", dw: 900, stretch: '62%', up: true, track: '-.01em', em: "'A'", emStyle: 'normal' },
};
const md = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/&lt;br>/g, '<br>').replace(/\n/g, '<br>');
function css(t) { return `
@font-face{font-family:A;src:url(${FD}archivo.woff2);font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:G;src:url(${FD}gloock.woff2)}
@font-face{font-family:U;src:url(${FD}unbounded.woff2);font-weight:200 900}
@font-face{font-family:IS;src:url(${FD}instrument-serif-italic.woff);font-style:italic}
@font-face{font-family:N;src:url(${FD}noto-300.woff2);font-weight:300}
@font-face{font-family:NI;src:url(${FD}noto-300-italic.woff2);font-weight:300;font-style:italic}
@font-face{font-family:M;src:url(${FD}jetbrains-mono.woff2);font-weight:100 800}
@font-face{font-family:B;src:url(${FD}${t.body ? t.body[0] : t.display === "'G'" ? 'manrope-latin-400-normal.woff2' : t.display === "'U'" ? 'instrument-sans.woff2' : 'archivo.woff2'});font-weight:400}
@font-face{font-family:B;src:url(${FD}${t.body ? t.body[1] : t.display === "'G'" ? 'manrope-latin-600-normal.woff2' : t.display === "'U'" ? 'instrument-sans.woff2' : 'archivo.woff2'});font-weight:700}
*{margin:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:${t.bg};color:${t.ink};font-family:B,A;position:relative;-webkit-font-smoothing:antialiased}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 80% 78%,${t.bg2} 0,transparent 58%)}
.k{position:absolute;left:72px;top:72px;font:600 22px/1 M;letter-spacing:.2em;text-transform:uppercase;color:${t.acc};opacity:.95}
.brand{position:absolute;z-index:5;left:72px;bottom:60px;font:700 21px/1 M;letter-spacing:.22em;color:${t.ink};opacity:.85}
.pg{position:absolute;z-index:5;right:72px;bottom:60px;font:600 21px/1 M;letter-spacing:.12em;color:${t.ink};opacity:.55}
h1{font-family:${t.display};font-weight:${t.dw};font-stretch:${t.stretch || '100%'};letter-spacing:${t.track};line-height:${t.up ? .88 : 1};${t.up ? 'text-transform:uppercase;' : ''}color:${t.ink}}
h1 em{font-family:${t.em};font-style:${t.emStyle};color:${t.acc};text-transform:none;font-weight:${t.em === "'IS'" ? 400 : t.em === "'NI'" ? 300 : t.dw};letter-spacing:${t.em === "'IS'" ? '-.01em' : t.track}}
.txt{font:400 34px/1.38 B;color:${t.soft}} .txt b{color:${t.ink};font-weight:700} .txt em{font-style:normal;color:${t.acc};font-weight:700}
.pill{display:inline-flex;align-items:center;gap:14px;background:${t.btn};color:${t.btnInk};border-radius:80px;padding:24px 36px;font:700 28px/1 B}
.phone{position:absolute;background:#0d0d0d;border-radius:78px;padding:17px;box-shadow:0 70px 140px rgba(0,0,0,.38),0 0 0 2px rgba(255,255,255,.06) inset}
.phone img{display:block;width:100%;border-radius:62px}
.phone:after{content:"";position:absolute;top:34px;left:50%;width:120px;height:34px;margin-left:-60px;border-radius:20px;background:#0d0d0d}
.browser{position:absolute;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 60px 120px rgba(0,0,0,.35)}
.browser .bar{height:46px;background:#ececec;display:flex;align-items:center;gap:10px;padding:0 20px}.browser .bar i{width:13px;height:13px;border-radius:50%;background:#cfcfcf}
.browser img{display:block;width:100%}
.sticker{position:absolute;width:210px;height:210px;border-radius:50%;background:${t.btn};color:${t.btnInk};display:grid;place-items:center;text-align:center;font:800 27px/1.1 B;transform:rotate(-12deg)}
`; }
const img = (src, base) => 'file://' + path.resolve(base, src);
const phone = (src, base, st) => `<div class="phone" style="${st}"><img src="${img(src, base)}"></div>`;
function slide(s, t, base, i, n) {
  const k = s.kicker ? `<div class="k">${md(s.kicker)}</div>` : '';
  const foot = `<div class="brand">DRT CREATION</div><div class="pg">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</div>`;
  let b = '';
  switch (s.kind) {
    case 'hook': b = `<div class="glow"></div>${k}<h1 data-fit style="position:absolute;left:66px;right:66px;top:126px;font-size:${s.size || (t.up ? 150 : 124)}px">${md(s.title)}${s.em ? `<br><em>${md(s.em)}</em>` : ''}</h1>`
      + (s.shot ? `<div class="txt" style="position:absolute;left:72px;top:${s.subTop || 600}px;width:380px;font-size:31px">${md(s.sub || '')}</div><div style="position:absolute;left:72px;top:${(s.subTop || 600) + 250}px"><span class="pill">Glissez →</span></div>` + phone(s.shot, base, `left:500px;top:${s.phoneTop || 520}px;width:540px;transform:rotate(${s.tilt ?? 6}deg)`)
        : `<div class="txt" style="position:absolute;left:72px;right:72px;bottom:190px">${md(s.sub || '')}</div>`); break;
    case 'poster': b = `${k}<h1 data-fit style="position:absolute;left:60px;right:60px;top:130px;font-size:${s.size || 230}px">${md(s.title)}</h1>`
      + `<div class="txt" style="position:absolute;right:72px;bottom:170px;width:520px;font-size:34px;color:${t.ink}">${md(s.sub || '')}</div>`
      + (s.sticker !== false ? `<div class="sticker" style="left:72px;bottom:150px">${md(s.sticker || 'GLISSEZ<br>→')}</div>` : ''); break;
    case 'number': b = `<div class="glow"></div>${k}<div style="position:absolute;left:56px;top:110px;font:${t.dw} ${s.size || 380}px/0.9 ${t.display};font-stretch:${t.stretch || '100%'};letter-spacing:-.04em;color:${t.ink}">${md(s.num)}<span style="color:${t.acc}">${md(s.unit || '')}</span></div>`
      + `<div style="position:absolute;left:72px;top:${s.labelTop || 520}px;width:${s.shot ? 460 : 900}px;font:700 46px/1.15 B;color:${t.ink}">${md(s.label)}</div>`
      + `<div class="txt" style="position:absolute;left:72px;top:${(s.labelTop || 520) + 230}px;width:${s.shot ? 440 : 900}px;font-size:30px">${md(s.sub || '')}</div>`
      + (s.shot ? phone(s.shot, base, `left:590px;top:${s.phoneTop || 470}px;width:440px;transform:rotate(${s.tilt ?? -6}deg)`) : ''); break;
    case 'phone': b = `<div class="glow"></div>${k}<h1 data-fit style="position:absolute;left:72px;right:72px;top:122px;font-size:${s.size || (t.up ? 104 : 84)}px">${md(s.title)}</h1>`
      + `<div class="txt" style="position:absolute;left:72px;top:${s.textTop || 380}px;width:370px;font-size:31px">${md(s.text || '')}</div>`
      + phone(s.shot, base, `left:${s.left || 470}px;top:${s.phoneTop || 330}px;width:${s.w || 560}px;transform:rotate(${s.tilt ?? 0}deg)`); break;
    case 'duo': b = `<div class="glow"></div>${k}<h1 data-fit style="position:absolute;left:72px;right:72px;top:122px;font-size:${s.size || (t.up ? 104 : 84)}px">${md(s.title)}</h1>`
      + `<div class="txt" style="position:absolute;left:72px;right:72px;top:${s.textTop || 330}px;font-size:31px">${md(s.text || '')}</div>`
      + phone(s.shots[0], base, `left:70px;top:${s.phoneTop || 520}px;width:450px;transform:rotate(-5deg)`) + phone(s.shots[1], base, `left:560px;top:${(s.phoneTop || 520) + 60}px;width:450px;transform:rotate(5deg)`); break;
    case 'desktop': b = `<div class="glow"></div>${k}<h1 data-fit style="position:absolute;left:72px;right:72px;top:122px;font-size:${s.size || (t.up ? 104 : 84)}px">${md(s.title)}</h1>`
      + `<div class="txt" style="position:absolute;left:72px;right:72px;top:${s.textTop || 330}px;font-size:31px">${md(s.text || '')}</div>`
      + `<div class="browser" style="left:72px;top:${s.top || 560}px;width:936px"><div class="bar"><i></i><i></i><i></i></div><img src="${img(s.shot, base)}"></div>`; break;
    case 'list': b = `${k}<h1 data-fit style="position:absolute;left:72px;right:72px;top:122px;font-size:${s.size || (t.up ? 120 : 92)}px">${md(s.title)}</h1>`
      + `<div style="position:absolute;left:72px;right:72px;top:${s.top || 470}px;display:grid;gap:34px">` + s.items.map((it, j) => `<div style="display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:baseline;border-top:3px solid ${t.ink}22;padding-top:26px"><div style="font:${t.dw} 64px/1 ${t.display};font-stretch:${t.stretch || '100%'};color:${t.acc}">${j + 1}</div><div><div style="font:700 40px/1.15 B;color:${t.ink}">${md(it[0])}</div>${it[1] ? `<div class="txt" style="font-size:28px;margin-top:8px">${md(it[1])}</div>` : ''}</div></div>`).join('') + '</div>'; break;
    case 'cta': b = `<div class="glow"></div><div class="k">${md(s.kicker || 'Votre commerce, maintenant')}</div><h1 data-fit style="position:absolute;left:66px;right:66px;top:150px;font-size:${s.size || (t.up ? 150 : 116)}px">${md(s.title || 'Commentez')}<br><em>${md(s.em || '« SITE »')}</em></h1>`
      + `<div class="txt" style="position:absolute;left:72px;right:200px;top:${s.textTop || 720}px;font-size:36px">${md(s.text || 'Je vous envoie un message, je regarde votre présence en ligne et je vous dis, simplement, ce qui vous fait perdre des clients.')}</div>`
      + `<div style="position:absolute;left:72px;bottom:150px"><span class="pill" style="font-size:32px;padding:28px 42px">@drtcreation · drtcreation.com</span></div>`; break;
    default: throw new Error('kind? ' + s.kind);
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${b}<div style="position:absolute;left:0;right:0;bottom:0;height:170px;z-index:4;background:linear-gradient(transparent,${t.bg} 85%)"></div>${s.kind === 'cta' ? '<div class="brand">DRT CREATION</div>' : foot}</body></html>`;
}
(async () => {
  const [specPath, out] = process.argv.slice(2);
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')); const t = T[spec.theme]; if (!t) throw new Error('theme? ' + Object.keys(T));
  const base = path.dirname(path.resolve(specPath)); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  for (let i = 0; i < spec.slides.length; i++) {
    const s = spec.slides[i]; const f = path.join(out, `.tmp-${i}.html`);
    fs.writeFileSync(f, slide(s, s.theme ? T[s.theme] : t, base, i, spec.slides.length));
    await p.goto('file://' + path.resolve(f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    const warn = await p.evaluate(() => { const w = []; document.querySelectorAll('h1,.txt,.k').forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > 1081 || e.scrollWidth > e.clientWidth + 2) w.push((e.textContent || '').slice(0, 40)); }); return w; });
    if (warn.length) console.warn(`slide ${i + 1}: passa da borda →`, warn.join(' | '));
    await p.screenshot({ path: path.join(out, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 92 });
    fs.unlinkSync(f);
  }
  await b.close(); console.log('ok', spec.slides.length, 'slides →', out);
})();
