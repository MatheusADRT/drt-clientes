// Prints em alta resolução dos sites dos clientes, para o Instagram.
// Uso: node tools/shots.js <cliente> <pasta-saida>   (o site precisa estar rodando localmente, ver SITES)
// Celular: 390x844 em 3x (1170x2532, igual a um iPhone). Computador: 1440x900 em 2x (2880x1800).
const { chromium } = require('playwright');
const SITES = {
  belle:   { url: 'http://localhost:8765', lang: 'fr', pages: [['home','/',null],['soins','/','#soins'],['studio','/','#studio'],['infos','/','#infos'],['cils','/extensions-de-cils/',null]],
             init: () => { try { localStorage.setItem('bs-consent', JSON.stringify({v:1,at:Date.now(),analytics:false})); localStorage.setItem('bs-lang','fr'); } catch (e) {} }, hide: ['.ck'] },
  marcola: { url: 'http://localhost:8771', lang: 'fr', pages: [['home','/fr/',null],['como','/fr/','#como'],['servicos','/fr/','#servicos'],['equipe','/fr/','#equipe'],['avaliacoes','/fr/','#avaliacoes'],['onde','/fr/','#onde'],['baixar','/fr/','#baixar']], hide: ['#privacy','.cookie','[class*=cookie]'] },
  'marcola-app': { url: 'http://localhost:8790', lang: 'fr', pages: [['home','/?lang=fr',null]], init: () => { try { localStorage.setItem('lang','fr'); localStorage.setItem('mb-lang','fr'); } catch (e) {} }, hide: [] },
  dkrenov: { url: 'http://localhost:8772', lang: 'fr', pages: [['home','/',null],['services','/','#services'],['histoire','/','#histoire'],['contact','/','#contact']], init: () => { try { localStorage.setItem('dk-lang','fr'); } catch (e) {} }, hide: ['[class*=cookie]','[id*=cookie]','[class*=consent]'] },
  carolina: { url: 'http://localhost:8773', lang: 'fr', pages: [['home','/',null],['zones','/','#zones'],['avis','/','#avis'],['contact','/','#contact'],['saint-gilles','/epilation-laser-saint-gilles/',null]], init: () => { try { localStorage.setItem('lang','fr'); } catch (e) {} }, hide: ['#ckBanner','.ckb'] },
  agito:   { url: 'http://localhost:8770', lang: 'fr', pages: [['home','/fr',null],['menu','/fr','#menu'],['sobre','/fr','#sobre'],['visite','/fr','#visite']], hide: ['#agConsent','#closed','#scrim','.cart-btn'], time: '2026-12-10T19:30:00+01:00' },
};
(async () => {
  const [name, out] = process.argv.slice(2); const s = SITES[name]; if (!s) throw new Error('cliente? ' + Object.keys(SITES));
  require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const [dev, opt] of [['m', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }], ['d', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }]]) {
    const c = await b.newContext({ ...opt, locale: 'fr-BE', timezoneId: 'Europe/Brussels' });
    if (s.init) await c.addInitScript(s.init);
    await c.addInitScript(() => { try { localStorage.setItem('agConsent', 'denied'); } catch (e) {} });
    await c.clock.setFixedTime(new Date(s.time || '2026-12-10T15:10:00+01:00'));
    const p = await c.newPage();
    for (const [n, path, sel] of s.pages) {
      await p.goto(s.url + path, { waitUntil: 'networkidle' });
      await p.addStyleTag({ content: '.rise,.rv,.pop,[class*=reveal]{animation:none!important;opacity:1!important;transform:none!important} *{transition:none!important;caret-color:transparent!important}' });
      await p.evaluate((h) => h.forEach((q) => document.querySelectorAll(q).forEach((e) => e.remove())), s.hide || []);
      if (sel) await p.evaluate((q) => { const e = document.querySelector(q); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 60); }, sel);
      await p.waitForTimeout(1200);
      await p.evaluate((h) => h.forEach((q) => document.querySelectorAll(q).forEach((e) => e.remove())), s.hide || []);
      await p.screenshot({ path: `${out}/${dev}-${n}.png` });
    }
    await c.close();
  }
  await b.close(); console.log('ok', name);
})();
