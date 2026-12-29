// Сборка сайта: node src/build.mjs → dist/. Без зависимостей.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { LANGS, SITE, CFG, UI, CATS, TASKS, POPULAR, SEGS, SEGS2, WHY, HOW, REVS, FAQ } from './content.mjs';
import { NAMES } from './data/names.mjs'; import { DESC, KIND, KIND_OF } from './data/descs.mjs';
import { scene, pack, ic, HAT, DROP, topicArt } from './art.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'dist'), SRC = path.join(ROOT, 'src');
const load = f => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(SRC, 'data', f), 'utf8'), c); return c.window; };
const RAW = load('data.js').HH_DATA, PAR = load('partners.js').HH_PARTNERS;
const POSTS = []; for (const f of fs.readdirSync(path.join(SRC, 'blog')).sort()) POSTS.push((await import('./blog/' + f)).default);
fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const u = (l, p) => (l === 'ru' ? (p || '/') : '/' + l + (p === '/' ? '' : p));
const HL = { ru: 'ru', uz: 'uz', en: 'en' }, LOC = { ru: 'ru_RU', uz: 'uz_UZ', en: 'en_US' };
const money = (n, l) => { const s = String(n).replace(/\B(?=(\d{3})+$)/g, l === 'en' ? ',' : '\u00A0'); return l === 'en' ? 'UZS\u00A0' + s : s + '\u00A0' + UI.cur[l]; };
const UN = { L: { ru: 'л', uz: 'l', en: 'L' }, ml: { ru: 'мл', uz: 'ml', en: 'ml' }, g: { ru: 'г', uz: 'g', en: 'g' }, kg: { ru: 'кг', uz: 'kg', en: 'kg' }, r: { ru: 'рул.', uz: 'rulon', en: 'rolls' }, p: { ru: 'пач.', uz: 'pachka', en: 'packs' }, pc: { ru: 'шт.', uz: 'dona', en: 'pcs' }, tab: { ru: 'табл.', uz: 'tabletka', en: 'tablets' } };
const vol = (v, l) => { const m = v.match(/^([\d.,]+) (L|ml|g|kg|r|p|pc|tab)$/); if (m) return `${m[1]} ${m[2] === 'pc' && m[1] === '1' && l === 'en' ? 'pc' : UN[m[2]][l]}`; const t = v.replace(/СМ/g, 'см').replace(/КГ/g, 'кг').replace(/М(?![а-я])/g, 'м').replace(/ Х /g, ' × ').replace(/^(\d+)\/(\d+)$/, '$1 × $2 см'); if (l === 'ru') return t; const o = { 'см': ['sm', 'cm'], 'кг': ['kg', 'kg'], 'мл': ['ml', 'ml'], 'л': ['l', 'L'], 'г': ['g', 'g'], 'м': ['m', 'm'] }; return t.replace(/см|кг|мл|л|г|м/g, x => o[x][l === 'uz' ? 0 : 1]).replace(',', l === 'en' ? '.' : ','); };

// ---------- товары ----------
const nm = new Map(NAMES.map(n => [n.key, n]));
const clean = d => d.replace(/\s*5л SL$/, '').replace(/лечебно- /g, 'лечебно-').replace(/жиро- /g, 'жиро-').replace(/Гелеобраздное/g, 'Гелеобразное').replace(/Концентированное/g, 'Концентрированное').replace(/для удаление/g, 'для удаления').replace(/\s*[■▪•·]\s*/g, '\n').replace(/ПРЕИМУЩЕСТВА:/, '').replace(/;\n/g, '\n').trim();
const P = RAW.products.map(p => {
  const tay = p.id.startsWith('tay-'), key = tay ? p.code : p.id.match(/^hh-\d+/)[0], n = nm.get(key), k = KIND[KIND_OF[key]];
  const vs = p.variants.map(v => ({ v: v.v === '—' ? n.pack : v.v, p: v.p })).sort((a, b) => a.p - b.p);
  const ru = p.desc ? clean(p.desc) : '';
  return { id: p.id, key, code: tay ? p.code : '', brand: p.brand, cat: p.cat, slug: n.slug, img: p.img ? p.img.slice(0, -4) : null, gal: (p.gallery || []).map(g => g.slice(0, -4)).filter(g => g !== '30_1'), vs,
    name: { ru: n.ru, uz: n.uz, en: n.en }, desc: tay ? { ru, ...DESC[key] } : { ru: k.ru + (ru && key !== 'hh-41' ? '\n' + ru[0].toUpperCase() + ru.slice(1) : ''), uz: k.uz, en: k.en }, chem: ['kitchen', 'dish', 'disinfect', 'rooms', 'toilet', 'coffee'].includes(p.cat) };
});
P.sort((a, b) => !!b.img - !!a.img);
const byKey = new Map(P.map(p => [p.key, p])), CAT = Object.keys(CATS), count = c => P.filter(p => p.cat === c).length;
const big = p => p.vs.reduce((a, b) => { const f = x => parseFloat(x.v.replace(',', '.')) * (/мл|ml/.test(x.v) ? .001 : 1) || 0; return f(b) > f(a) ? b : a; });
const url = p => '/product/' + p.slug;
const full = (p, l) => (p.code ? (l === 'ru' ? 'Тайгета ' : 'Taygeta ') + (l === 'ru' ? p.code : p.code.replace('Д', 'D')) + '. ' : '') + p.name[l];
const media = (p, l, s = 360, eager) => p.img ? `<img src="/img/p/${p.img}-${s}.webp" ${s === 360 ? '' : `srcset="/img/p/${p.img}-360.webp 360w, /img/p/${p.img}-800.webp 800w" sizes="(max-width:800px) 92vw, 520px" `}alt="${esc(full(p, l))}" width="${s}" height="${s}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : pack(l === 'ru' ? p.code : p.code.replace('Д', 'D'), p.cat, big(p).v.replace(/ L/, ' л').replace(/ ml/, ' мл'), esc(UI.illus[l] + ': ' + full(p, l)));
const card = (p, l, h = 'h3') => `<article class="pc" data-id="${p.id}" data-cat="${p.cat}" data-brand="${esc(p.brand || '')}" data-price="${p.vs[0].p}" data-s="${esc([p.code, p.brand, ...LANGS.map(x => p.name[x]), CATS[p.cat].n[l], p.desc[l].slice(0, 160)].join(' ').toLowerCase())}">
<a class="pc-m" href="${u(l, url(p))}" tabindex="-1" aria-hidden="true">${media(p, l)}</a>
<div class="pc-b"><p class="pc-k">${esc(p.brand && !p.code ? p.brand : p.code ? (l === 'ru' ? p.brand : 'Taygeta') + ' ' + (l === 'ru' ? p.code : p.code.replace('Д', 'D')) : CATS[p.cat].n[l])}</p><${h} class="pc-n"><a href="${u(l, url(p))}">${esc(p.name[l])}</a></${h}>
<p class="pc-v">${p.vs.map(v => vol(v.v, l)).filter(Boolean).map(esc).join(', ') || UI.ask[l]}</p>
<div class="pc-f"><b>${p.vs.length > 1 && l !== 'uz' ? `<small>${UI.from[l]}</small> ` : ''}${money(p.vs[0].p, l)}</b><button class="add" type="button" data-add="${p.id}" aria-label="${esc(UI.add[l] + ': ' + p.name[l])}">${ic('plus')}</button></div></div></article>`;
const grid = (list, l, h) => `<div class="pg">${list.map(p => card(p, l, h)).join('')}</div>`;

// ---------- каркас ----------
const hash = {}; const asset = (f, body) => { const h = crypto.createHash('sha1').update(body).digest('hex').slice(0, 8), n = f.replace(/\.(\w+)$/, `.${h}.$1`); fs.mkdirSync(path.join(OUT, 'a'), { recursive: true }); fs.writeFileSync(path.join(OUT, 'a', n), body); hash[f] = '/a/' + n; };
const mincss = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};,>]) ?/g, '$1').replace(/: /g, ':').replace(/;}/g, '}').trim();
asset('site.css', mincss(fs.readFileSync(path.join(SRC, 'site.css'), 'utf8')));
asset('site.js', fs.readFileSync(path.join(SRC, 'site.js'), 'utf8'));
// Праздничная тема включается сама с 10 декабря по 15 января по времени Ташкента.
const BOOT = `(function(d){var t=new Date(Date.now()+18e6),m=t.getUTCMonth(),n=t.getUTCDate();if((m==11&&n>9)||(m==0&&n<16))d.classList.add('ny');d.classList.add('js');try{if(localStorage.hh_snow=='0')d.classList.add('nosnow')}catch(e){}})(document.documentElement)`;
const org = { '@type': ['Organization', 'Store'], '@id': SITE + '/#org', name: 'HORECA HUB', legalName: '"HORECA HUB" MCHJ', taxID: '312109726', url: SITE + '/', logo: SITE + '/icon-512.png', image: SITE + '/og/ru.jpg', telephone: CFG.tel, priceRange: 'UZS', currenciesAccepted: 'UZS', address: { '@type': 'PostalAddress', streetAddress: 'Shota Rustaveli ko\'chasi, 160a', addressLocality: 'Tashkent', addressRegion: 'Yakkasaray district', addressCountry: 'UZ' }, geo: { '@type': 'GeoCoordinates', latitude: CFG.lat, longitude: CFG.lon }, openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '10:00', closes: '18:00' }, areaServed: { '@type': 'Country', name: 'Uzbekistan' }, sameAs: [`https://yandex.uz/maps/org/horecahub/${CFG.yandexOrg}/`, 'https://t.me/' + CFG.tg], contactPoint: { '@type': 'ContactPoint', telephone: CFG.tel, contactType: 'sales', availableLanguage: ['ru', 'uz', 'en'] } };
const bc = (l, items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u(l, p) })) });
const crumbs = (l, items) => `<nav class="bc wrap" aria-label="breadcrumb"><ol>${items.map(([n, p], i) => i < items.length - 1 ? `<li><a href="${u(l, p)}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`).join('')}</ol></nav>`;
const pages = [];
const logo = l => `<a href="${u(l, '/')}" class="logo" aria-label="HORECA HUB, ${UI.home[l]}"><span class="lm">${HAT}<svg viewBox="0 0 24 24" fill="none" stroke="#04120D" stroke-width="2.300" stroke-linejoin="round" aria-hidden="true"><path d="${DROP}"/></svg></span><span class="lt"><b>HORECA HUB</b></span></a>`;
const NAV = [['/catalog', 'n_catalog'], ['/calculator', 'n_calc'], ['/blog', 'n_blog'], ['/#partners', 'n_partners'], ['/contacts', 'n_contacts']];
const href = (l, p) => p.startsWith('/#') ? (l === 'ru' ? p : '/' + l + p.slice(1)) : u(l, p);
const langs = (l, p) => `<div class="lang" role="group" aria-label="Язык, Til, Language">${LANGS.map(x => `<a href="${u(x, p)}" hreflang="${x}" lang="${x}" data-lang="${x}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</div>`;
const garland = `<div class="garl ny-only" aria-hidden="true">${'<i></i>'.repeat(48)}</div>`;
const tgL = t => `https://t.me/${CFG.tg}` + (t ? '?text=' + encodeURIComponent(t) : ''), waL = t => `https://wa.me/${CFG.wa}` + (t ? '?text=' + encodeURIComponent(t) : '');

function page(l, p, { title, desc, body, ld = [], og = `/og/${l}.jpg`, type = 'website', noindex, date, cls = '', only }) {
  const T = k => UI[k][l], can = SITE + (u(l, p) === '/' ? '/' : u(l, p));
  if (!noindex) pages.push({ l, p, date });
  const js = { l, tg: CFG.tg, wa: CFG.wa, cur: T('cur'), cart: `/a/cart.${l}.json`, t: Object.fromEntries(['added', 'cartE', 'cartEL', 'del', 'more', 'less', 'qty', 'ask', 'ordT', 'ordC', 'total', 'fName', 'fPhone', 'fComp', 'fMsg', 'fErr', 'found', 'nyT', 'nyS', 'cMax', 'snowOn', 'snowOff'].map(k => [k, T(k)])) };
  const html = `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${can}">
${LANGS.map(x => `<link rel="alternate" hreflang="${HL[x]}" href="${SITE + u(x, p)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE + p}">`}
<meta property="og:type" content="${type}"><meta property="og:site_name" content="HORECA HUB"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${can}"><meta property="og:image" content="${SITE + og}"><meta property="og:locale" content="${LOC[l]}">${/^\/og/.test(og) ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}
<meta name="twitter:card" content="summary_large_image">
${CFG.googleVerify ? `<meta name="google-site-verification" content="${CFG.googleVerify}">` : ''}${CFG.yandexVerify ? `<meta name="yandex-verification" content="${CFG.yandexVerify}">` : ''}
<meta name="theme-color" content="#0B2433">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="HORECA HUB" href="${u(l, '/blog')}/rss.xml">
<script>${BOOT}</script>
${(l === 'ru' ? ['geologica-cyrillic', 'golos-cyrillic'] : ['geologica-latin', 'golos-latin']).map(f => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="stylesheet" href="${hash['site.css']}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script><script defer src="/_vercel/insights/script.js"></script>
${CFG.metrikaId ? `<script>(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${CFG.metrikaId},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});window.HH_YM=${CFG.metrikaId}</script>` : ''}${CFG.ga4Id ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${CFG.ga4Id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${CFG.ga4Id}')</script>` : ''}
</head>
<body class="${cls}">
<a class="skip" href="#main">${T('skip')}</a>
<header class="hd"><div class="wrap hd-in">${logo(l)}
<nav class="nav" aria-label="${T('menu')}">${NAV.map(([h, k]) => `<a href="${href(l, h)}"${p === h || p.startsWith(h + '/') ? ' aria-current="page"' : ''}>${T(k)}</a>`).join('')}</nav>
<div class="hd-a">${langs(l, only || p)}<a class="tel" href="tel:${CFG.tel}">${ic('phone')}<span>${CFG.telShow}</span></a>
<button class="ib cart-b" type="button" data-cart aria-label="${T('cart')}">${ic('bag')}<span class="cn" hidden>0</span></button>
<button class="ib burger" type="button" data-menu aria-label="${T('menu')}"><span></span><span></span></button></div></div>${garland}</header>
<main id="main">${body}</main>
<footer class="ft"><div class="wrap"><div class="ft-g">
<div class="ft-l"><img src="/img/sign.webp" alt="HoReCa Hub" width="152" height="67" loading="lazy"><p>${T('tagline')}. ${T('rights')}.</p><div class="ft-m"><a href="${tgL()}" target="_blank" rel="noopener">${ic('tg')}Telegram</a><a href="${waL()}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div></div>
<nav aria-label="${T('n_catalog')}"><h2>${T('n_catalog')}</h2><ul class="two">${CAT.map(c => `<li><a href="${u(l, '/catalog/' + c)}">${CATS[c].n[l]}</a></li>`).join('')}</ul></nav>
<nav aria-label="${T('n_blog')}"><h2>${T('n_blog')}</h2><ul>${POSTS.map(b => `<li><a href="${u(l, '/blog/' + b.slug)}">${b[l].short}</a></li>`).join('')}</ul></nav>
<div><h2>${T('n_contacts')}</h2><ul><li><a href="tel:${CFG.tel}">${CFG.telShow}</a></li><li>${T('addr')}</li><li>${T('hoursNote')}</li><li><a href="${u(l, '/contacts')}">${T('req')}</a></li></ul></div></div>
<div class="ft-b"><span>© ${new Date().getFullYear()} "HORECA HUB" MCHJ</span><span>${T('prices')}</span><button type="button" class="snow-t ny-only" data-snow aria-pressed="true">${ic('flake')}<span>${T('snow')}</span></button></div></div></footer>
<div class="mb"><a class="btn b1" href="tel:${CFG.tel}">${ic('phone')}${T('call')}</a><a class="btn b2" href="${tgL()}" target="_blank" rel="noopener">${ic('tg')}Telegram</a></div>
<dialog class="dr" id="menu" aria-label="${T('menu')}"><div class="dr-h">${logo(l)}<button class="ib" type="button" data-close aria-label="${T('close')}">${ic('x')}</button></div><nav>${NAV.map(([h, k]) => `<a href="${href(l, h)}">${T(k)}</a>`).join('')}</nav>${langs(l, only || p)}<a class="btn b1" href="tel:${CFG.tel}">${ic('phone')}${CFG.telShow}</a></dialog>
<dialog class="dr dr-r" id="cart" aria-label="${T('cart')}"><div class="dr-h"><h2>${T('cart')}</h2><button class="ib" type="button" data-close aria-label="${T('close')}">${ic('x')}</button></div><div class="ct-l" id="cl"></div><div class="ct-f" hidden><p class="tot"><span>${T('total')}</span><b id="cs"></b></p><a class="btn b2" id="ctg" target="_blank" rel="noopener">${ic('tg')}${T('fTg')}</a><a class="btn b3" id="cwa" target="_blank" rel="noopener">${ic('wa')}${T('fWa')}</a><button type="button" class="lk" data-clear>${T('clear')}</button><p class="nt">${T('prices')}</p></div></dialog>
<div class="toast" role="status" aria-live="polite"></div>
${LANGS.filter(x => x !== l).map(x => `<div class="lq" data-lq="${x}" lang="${x}" hidden><span>${UI.langQ[x]}</span><a href="${u(x, only || p)}" data-lang="${x}">${UI.langGo[x]}</a><button type="button" aria-label="${UI.close[x]}">${ic('x')}</button></div>`).join('')}
<canvas id="snow" class="ny-only" aria-hidden="true"></canvas>
<script id="hh" type="application/json">${JSON.stringify(js).replace(/</g, '\\u003c')}</script>
<script src="${hash['site.js']}" defer></script>
</body></html>`;
  const f = path.join(OUT, noindex && p === '/404' ? (l === 'ru' ? '404.html' : l + '/404.html') : (u(l, p) === '/' ? 'index.html' : u(l, p).slice(1) + '.html'));
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html.replace(/\n{2,}/g, '\n'));
}

// ---------- повторяющиеся блоки ----------
const chemP = P.filter(p => p.code && p.vs.some(v => /л|L/.test(v.v)) && p.cat !== 'hands' && !['H-102', 'H-104', 'H-112', 'H-113', 'K-208', 'K-216', 'K-219', 'K-207', 'H-107', 'K-209 Д', 'P-504', 'M-713', 'M-714', 'M-721'].includes(p.key));
const maxDil = p => { const m = p.desc.ru.match(/1:(\d+)/); return m ? +m[1] : 0; };
const ltr = v => { const m = v.match(/^([\d.,]+) (л|L|мл)$/); return m ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'мл' ? .001 : 1) : 0; };
const calc = l => { const T = k => UI[k][l]; return `<form class="calc" id="calc" onsubmit="return false"><div class="ca-i"><label>${T('cProd')}<select id="c-p">${chemP.map(p => { const b = p.vs.map(v => ({ L: ltr(v.v), p: v.p })).filter(v => v.L).sort((a, c) => c.L - a.L)[0]; return `<option value="${p.key}" data-l="${b.L}" data-c="${b.p}" data-m="${maxDil(p)}"${p.key === 'K-205' ? ' selected' : ''}>${esc((l === 'ru' ? p.code : p.code) + ': ' + p.name[l])}</option>`; }).join('')}</select></label>
<div class="ca-2"><label>${T('cRatio')}<input id="c-r" type="number" inputmode="numeric" min="1" max="1000" value="50"></label><label>${T('cVol')}<input id="c-v" type="number" inputmode="decimal" min="0.1" max="1000" step="0.1" value="10"></label></div><div class="ca-q" role="group" aria-label="${T('cRatio')}">${[10, 20, 50, 100, 200].map(n => `<button type="button" data-r="${n}">1:${n}</button>`).join('')}</div><p class="ca-w" id="c-w" hidden></p><p class="nt">${T('cNote')}</p></div>
<div class="ca-o"><svg class="bk" viewBox="0 0 200 180" aria-hidden="true"><defs><clipPath id="bkc"><path d="M34 44h132l-16 118q-2 10-12 10H62q-10 0-12-10z"/></clipPath></defs><path d="M40 44Q100-26 160 44" fill="none" stroke="#9DB6C2" stroke-width="5"/><g clip-path="url(#bkc)"><path d="M30 40h140v140H30z" fill="#E6F1F6"/><path class="bw" d="M30 62q17-9 35 0t35 0 35 0 35 0v120H30z"/><path class="bkl" id="c-b" d="M30 0h140v140H30z"/></g><path d="M34 44h132l-16 118q-2 10-12 10H62q-10 0-12-10z" fill="none" stroke="#12384A" stroke-width="5" stroke-linejoin="round"/></svg>
<dl aria-live="polite"><div class="hi"><dt>${T('cPour')}</dt><dd id="o-p"></dd></div><div><dt>${T('cWater')}</dt><dd id="o-w"></dd></div><div><dt>${T('cCost')}</dt><dd id="o-c"></dd></div><div><dt>${T('cLitre')}</dt><dd id="o-l"></dd></div><div><dt>${T('cCan')}</dt><dd id="o-n"></dd></div></dl></div></form>`; };
const form = l => { const T = k => UI[k][l]; return `<form class="fm" id="order" novalidate><div class="f2"><label>${T('fName')}<input name="name" autocomplete="name" required></label><label>${T('fPhone')}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+998" required></label></div><label><span>${T('fComp')} <i>${T('opt')}</i></span><input name="company" autocomplete="organization"></label><label><span>${T('fMsg')} <i>${T('opt')}</i></span><textarea name="msg" rows="4"></textarea></label><p class="fe" role="alert" hidden></p><div class="f-b"><button class="btn b2" type="submit" value="tg">${ic('tg')}${T('fTg')}</button><button class="btn b3" type="submit" value="wa">${ic('wa')}${T('fWa')}</button></div><p class="nt">${T('fNote')}</p></form>`; };
const contactList = l => { const T = k => UI[k][l]; return `<ul class="cl"><li>${ic('phone')}<div><a class="big" href="tel:${CFG.tel}">${CFG.telShow}</a><span>${T('hoursNote')}</span></div></li><li>${ic('tg')}<div><a href="${tgL()}" target="_blank" rel="noopener">Telegram @${CFG.tg}</a><a href="${waL()}" target="_blank" rel="noopener">WhatsApp</a></div></li><li>${ic('pin')}<div><b>${T('addr')}</b><span>${T('addrS')}</span><a href="https://yandex.uz/maps/org/horecahub/${CFG.yandexOrg}/" target="_blank" rel="noopener" data-ev="route">${T('route')}</a></div></li></ul>`; };
const post = (b, l, h = 'h3', cls = '') => `<article class="po ${cls}"><a href="${u(l, '/blog/' + b.slug)}"><div class="po-a t-${b.topic}">${topicArt(b.topic)}</div><${h}>${esc(b[l].title)}</${h}><p>${esc(b[l].desc)}</p><span class="po-m">${b[l].min} ${UI.minRead[l]}</span></a></article>`;
const H = (t, lead, link) => `<div class="sh"><div><h2>${t}</h2>${lead ? `<p>${lead}</p>` : ''}</div>${link || ''}</div>`;

// ---------- страницы ----------
const META = {
  home: { ru: ['Профессиональная химия и бумага для ресторанов и отелей в Ташкенте | HORECA HUB', 'Моющие средства, туалетная бумага, полотенца, инвентарь и диспенсеры для отелей, ресторанов и кафе. 105 товаров с ценами, доставка по Ташкенту и Узбекистану.'], uz: ["Toshkentda restoran va mehmonxonalar uchun professional kimyo va qog'oz | HORECA HUB", "Mehmonxona, restoran va kafelar uchun yuvish vositalari, qog'oz, inventar va dispenserlar. Narxlari bilan 105 mahsulot, Toshkent va O'zbekiston bo'ylab yetkazib berish."], en: ['Professional cleaning supplies for restaurants and hotels in Tashkent | HORECA HUB', 'Cleaning chemicals, paper, equipment and dispensers for hotels, restaurants and cafés. 105 products with prices, delivery in Tashkent and across Uzbekistan.'] },
  cat: { ru: ['Каталог: химия, бумага и инвентарь для HoReCa с ценами | HORECA HUB', 'Каталог профессиональной химии Тайгета, Luscan, Maratem, Ecolab, бумаги Focus, Veiro, Papia, инвентаря и диспенсеров. Цены в сумах, доставка по Узбекистану.'], uz: ["Katalog: HoReCa uchun kimyo, qog'oz va inventar narxlari | HORECA HUB", "Taygeta, Luscan, Maratem, Ecolab kimyosi, Focus, Veiro, Papia qog'ozi, inventar va dispenserlar katalogi. Narxlar so'mda, O'zbekiston bo'ylab yetkazib berish."], en: ['Catalogue: HoReCa chemicals, paper and equipment with prices | HORECA HUB', 'Professional chemicals by Taygeta, Luscan, Maratem and Ecolab, paper by Focus, Veiro and Papia, equipment and dispensers. Prices in UZS, delivery in Uzbekistan.'] },
  calc: { ru: ['Калькулятор разведения моющих средств: сколько лить на ведро | HORECA HUB', 'Рассчитайте, сколько концентрата нужно на ведро или распылитель при 1:10, 1:50, 1:100 и сколько стоит литр рабочего раствора. Для профессиональной химии.'], uz: ["Yuvish vositalarini suyultirish kalkulyatori: chelakka qancha quyiladi | HORECA HUB", "1:10, 1:50, 1:100 nisbatda chelak yoki purkagichga qancha konsentrat kerakligini va bir litr eritma narxini hisoblang."], en: ['Cleaning chemical dilution calculator: how much per bucket | HORECA HUB', 'Work out how much concentrate you need per bucket or spray bottle at 1:10, 1:50 or 1:100 and what a litre of working solution costs.'] },
  blog: { ru: ['Блог о чистоте в ресторанах и отелях | HORECA HUB', 'Практические статьи: нагар, химия для посудомоечных машин, разведение концентратов, санитарные требования Узбекистана, выбор бумаги и подготовка к праздникам.'], uz: ['Restoran va mehmonxonalarda tozalik haqida blog | HORECA HUB', "Amaliy maqolalar: kuyindi, idish yuvish mashinasi kimyosi, konsentratlarni suyultirish, O'zbekiston sanitariya talablari, qog'oz tanlash va bayramga tayyorgarlik."], en: ['Blog about cleanliness in restaurants and hotels | HORECA HUB', 'Practical articles on carbon removal, dishwasher chemicals, diluting concentrates, sanitary rules in Uzbekistan, choosing paper and preparing for the holidays.'] },
  ct: { ru: ['Контакты HORECA HUB: адрес, телефон, реквизиты | Ташкент', 'HORECA HUB в Ташкенте: ул. Шота Руставели, 160а. Телефон +998 93 592-88-00, Telegram, WhatsApp. Ежедневно с 10:00 до 18:00. Реквизиты для договора.'], uz: ['HORECA HUB kontaktlari: manzil, telefon, rekvizitlar | Toshkent', "HORECA HUB Toshkentda: Shota Rustaveli ko'chasi, 160a. Telefon +998 93 592-88-00, Telegram, WhatsApp. Har kuni 10:00–18:00. Shartnoma rekvizitlari."], en: ['HORECA HUB contacts: address, phone, company details | Tashkent', 'HORECA HUB in Tashkent: 160a Shota Rustaveli St. Phone +998 93 592-88-00, Telegram, WhatsApp. Daily 10:00–18:00. Company details for contracts.'] }
};
const partner = x => `<li class="${x.logo ? '' : 'tx'}" title="${esc(x.note || x.name)}">${x.logo ? `<img src="/img/partners/${x.logo.replace('.png', '.webp')}" alt="${esc(x.name)}" loading="lazy">` : (x.mark ? `<img class="mk" src="/img/partners/${x.mark.replace('.png', '.webp')}" alt="" loading="lazy">` : '') + `<span>${esc(x.name)}</span>`}</li>`;
const ven = [...PAR.venues].sort((a, b) => !!(b.logo || b.mark) - !!(a.logo || a.mark));
const BR = [...new Set(P.map(p => p.brand).filter(Boolean))];
const brn = (b, l) => b === 'Тайгета' && l !== 'ru' ? 'Taygeta' : b;
const PROTO = { kitchen: 'K-206', dish: 'K-213', disinfect: 'K-214', toilet: 'H-107' };
const catTile = (c, l) => `<a class="ca t${['kitchen', 'dish', 'paper', 'inventory'].includes(c) ? ' w' : ''}" href="${u(l, '/catalog/' + c)}"><span class="ca-t"><b>${CATS[c].n[l]}</b><span>${CATS[c].d[l]}</span><i>${count(c)} ${UI.items[l]}</i></span>${CATS[c].img ? `<img src="/img/p/${CATS[c].img}-360.webp" alt="" width="180" height="180" loading="lazy">` : pack(PROTO[c], c, '5 л', '').replace('role="img" aria-label=""', 'aria-hidden="true"')}</a>`;

for (const l of LANGS) {
  const T = k => UI[k][l];
  // главная
  page(l, '/', { title: META.home[l][0], desc: META.home[l][1], cls: 'home', ld: [org, { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'HORECA HUB', inLanguage: LANGS, publisher: { '@id': SITE + '/#org' }, potentialAction: { '@type': 'SearchAction', target: SITE + u(l, '/catalog') + '?q={q}', 'query-input': 'required name=q' } }, { '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q[l], acceptedAnswer: { '@type': 'Answer', text: f.a[l] } })) }],
    body: `<section class="hero"><div class="wrap he hg"><div><h1>${T('h1')}</h1><p class="ld">${T('lead')}</p><div class="he-c"><a class="btn b1" href="${u(l, '/catalog')}">${T('openCat')}</a><a class="btn b2" href="${tgL()}" target="_blank" rel="noopener">${ic('tg')}${T('tgw')}</a></div></div>
<div class="cd ny-only" id="cd"><p><b>${T('cdT')}</b><span>${T('cdS')}</span></p><ol>${['d', 'h', 'm', 's'].map(k => `<li><b data-c="${k}">0</b><span>${T(k)}</span></li>`).join('')}</ol></div></div>${scene({ h: T('scH'), r: T('scR'), c: T('scC') })}</section>
<section class="br" aria-label="${T('brandsT')}"><div class="wrap"><ul>${BR.map(b => `<li><a href="${u(l, '/catalog')}?brand=${encodeURIComponent(b)}">${brn(b, l)}</a></li>`).join('')}</ul></div></section>
<section class="sc"><div class="wrap">${H(T('catsT'), T('catsL'), `<a class="lk" href="${u(l, '/catalog')}">${T('allCat')}</a>`)}<div class="cg">${CAT.map(c => catTile(c, l)).join('')}</div></div></section>
<section class="sc ice"><div class="wrap">${H(T('taskT'), T('taskL'))}<div class="ta"><div class="ta-l" role="tablist" aria-label="${T('taskT')}">${TASKS.map((t, i) => `<button role="tab" type="button" id="tb-${t.id}" aria-controls="tp-${t.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t.n[l]}</button>`).join('')}</div>${TASKS.map((t, i) => `<div class="ta-p" role="tabpanel" id="tp-${t.id}" aria-labelledby="tb-${t.id}"${i ? ' data-h' : ''}><p>${t.t[l]} <a class="lk" href="${u(l, '/blog/' + t.post)}">${T('read')}</a></p>${grid(t.p.map(k => byKey.get(k)), l)}</div>`).join('')}</div></div></section>
<section class="sc"><div class="wrap">${H(T('calcT'), T('calcL'))}${calc(l)}</div></section>
<section class="sc top0"><div class="wrap">${H(T('popT'), '', `<a class="lk" href="${u(l, '/catalog')}">${T('allCat')}</a>`)}<div class="g4">${grid(POPULAR.map(k => byKey.get(k)), l)}</div></div></section>
<section class="sc fir"><div class="wrap">${H(T('segT'))}<div class="sg-g">${SEGS.map(s => `<a class="sg-c" href="${u(l, '/catalog/' + s.c)}"><img src="/img/site/${s.img}-640.webp" srcset="/img/site/${s.img}-640.webp 640w, /img/site/${s.img}-1200.webp 1200w" sizes="(max-width:800px) 92vw, 400px" alt="${esc(s.n[l])}" width="640" height="853" loading="lazy"><span><b>${s.n[l]}</b>${s.t[l]}</span></a>`).join('')}</div><dl class="sg-d">${SEGS2.map(s => `<div><dt>${s.n[l]}</dt><dd>${s.t[l]}</dd></div>`).join('')}</dl></div></section>
<section class="sc"><div class="wrap wy"><div><h2>${T('whyT')}</h2><ul class="wy-l">${WHY.map(w => `<li>${ic(w.i)}<div><b>${w.n[l]}</b><p>${w.t[l]}</p></div></li>`).join('')}</ul></div><div class="hw"><h2>${T('howT')}</h2><ol>${HOW.map(w => `<li><b>${w.n[l]}</b><p>${w.t[l]}</p></li>`).join('')}</ol></div></div></section>
<section class="sc ice" id="partners"><div class="wrap">${H(T('parT'), T('parL'))}<h3 class="pr-h">${T('parV')}</h3><ul class="pr" data-more>${ven.map(partner).join('')}</ul><button class="lk pr-m" type="button" hidden>${T('parMore')}</button><h3 class="pr-h">${T('parC')}</h3><ul class="pr">${PAR.corporate.map(partner).join('')}</ul></div></section>
<section class="sc"><div class="wrap">${H(T('revT'), '', `<a class="lk" href="https://yandex.uz/maps/org/horecahub/${CFG.yandexOrg}/reviews/" target="_blank" rel="noopener">${T('revAll')}</a>`)}<div class="rv">${REVS.map((r, i) => `<figure${i ? '' : ' class="f"'}><blockquote>${esc(r.t[l])}</blockquote><figcaption><b>${esc(r.a)}</b>, ${r.w[l]}</figcaption></figure>`).join('')}</div></div></section>
<section class="sc ice"><div class="wrap">${H(T('blogT'), T('blogL'), `<a class="lk" href="${u(l, '/blog')}">${T('allPosts')}</a>`)}<div class="pl">${POSTS.slice(0, 3).map(b => post(b, l)).join('')}</div></div></section>
<section class="sc"><div class="wrap fq"><h2>${T('faqT')}</h2><div>${FAQ.map(f => `<details><summary>${f.q[l]}</summary><p>${f.a[l]}</p></details>`).join('')}</div></div></section>
<section class="sc fir" id="request"><div class="wrap cq"><div><h2>${T('ctT')}</h2><p class="ld">${T('ctL')}</p>${contactList(l)}</div>${form(l)}</div></section>` });

  // каталог
  const side = cur => `<aside class="sd"><nav aria-label="${T('section')}"><a href="${u(l, '/catalog')}"${cur ? '' : ' aria-current="page"'}>${T('all')}<i>${P.length}</i></a>${CAT.map(c => `<a href="${u(l, '/catalog/' + c)}"${cur === c ? ' aria-current="page"' : ''}>${CATS[c].n[l]}<i>${count(c)}</i></a>`).join('')}</nav></aside>`;
  const tools = (list, cur) => `<form class="tl" role="search" action="${u(l, '/catalog')}"><label class="se">${ic('search')}<span class="vh">${T('search')}</span><input type="search" name="q" id="q" placeholder="${T('search')}" autocomplete="off"></label><label><span class="vh">${T('brand')}</span><select id="fb"><option value="">${T('allBrands')}</option>${[...new Set(list.map(p => p.brand).filter(Boolean))].sort().map(b => `<option value="${esc(b)}">${brn(b, l)}</option>`).join('')}</select></label><label><span class="vh">${T('sort')}</span><select id="fs"><option value="0">${T('s0')}</option><option value="1">${T('s1')}</option><option value="2">${T('s2')}</option></select></label></form><p class="rn" id="rn" aria-live="polite"></p>`;
  const none = `<div class="no" id="no" hidden><h2>${T('none')}</h2><p>${T('noneL')}</p><a class="btn b2" href="${tgL()}" target="_blank" rel="noopener">${ic('tg')}${T('tgw')}</a></div>`;
  const il = list => ({ '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + u(l, url(p)), name: full(p, l) })) });
  const cb = [[T('home'), '/'], [T('n_catalog'), '/catalog']];
  page(l, '/catalog', { title: META.cat[l][0], desc: META.cat[l][1], ld: [bc(l, cb), il(P)], body: `${crumbs(l, cb)}<div class="wrap ph"><h1>${T('n_catalog')}</h1><p>${T('catsL')}</p></div><div class="wrap cw">${side('')}<div>${tools(P)}${grid(CAT.flatMap(c => P.filter(p => p.cat === c)), l, 'h2')}${none}</div></div>` });
  for (const c of CAT) {
    const list = P.filter(p => p.cat === c), C = CATS[c], b = POSTS.find(x => x.slug === C.post), lo = Math.min(...list.map(p => p.vs[0].p)), cb2 = [...cb, [C.n[l], '/catalog/' + c]];
    const ti = { ru: `${C.n.ru}: купить в Ташкенте, цены | HORECA HUB`, uz: `${C.n.uz}: Toshkentda narxlar | HORECA HUB`, en: `${C.n.en}: prices in Tashkent | HORECA HUB` }[l];
    const de = { ru: `${C.d.ru}. ${list.length} товаров от ${money(lo, l)}. Подбор, расчёт расхода и доставка по Ташкенту и Узбекистану.`, uz: `${C.d.uz}. ${list.length} mahsulot, narxi ${money(lo, l)} dan. Tanlash, sarf hisobi va O'zbekiston bo'ylab yetkazib berish.`, en: `${C.d.en}. ${list.length} products from ${money(lo, l)}. Selection advice, usage calculation and delivery across Uzbekistan.` }[l];
    page(l, '/catalog/' + c, { title: ti, desc: de, ld: [bc(l, cb2), il(list)], body: `${crumbs(l, cb2)}<div class="wrap ph"><h1>${C.n[l]}</h1><p>${C.t[l]}</p></div><div class="wrap cw">${side(c)}<div>${tools(list, c)}${grid(list, l, 'h2')}${none}<h2 class="mt">${T('useful')}</h2><div class="pl one">${post(b, l, 'h3', 'row')}</div></div></div>` });
  }
  // товары
  for (const p of P) {
    const C = CATS[p.cat], cb3 = [...cb, [C.n[l], '/catalog/' + p.cat], [p.code ? (l === 'ru' ? p.code : p.code.replace('Д', 'D')) : p.name[l], url(p)]], nm2 = full(p, l), b = POSTS.find(x => x.products.includes(p.key)) || POSTS.find(x => x.slug === C.post);
    const pr = p.vs.map(v => v.p), d1 = p.code ? p.desc[l].split('\n')[0] : p.name[l] + (p.vs.length === 1 && p.vs[0].v ? ', ' + vol(p.vs[0].v, l) : '') + '. ' + p.desc[l].split('\n')[0];
    const short = nm2.length > 62 ? nm2 : nm2 + ' | HORECA HUB';
    const de = (d1.length > 105 ? d1.slice(0, 105).replace(/[\s,.;:]+\S*$/, '') + '…' : d1) + ' ' + { ru: `Цена ${pr.length > 1 ? 'от ' : ''}${money(pr[0], l)}, доставка по Узбекистану.`, uz: `Narxi ${money(pr[0], l)}${pr.length > 1 ? ' dan' : ''}, yetkazib berish bor.`, en: `Price ${pr.length > 1 ? 'from ' : ''}${money(pr[0], l)}, delivery in Uzbekistan.` }[l];
    const rel = P.filter(x => x.cat === p.cat && x !== p), at = P.filter(x => x.cat === p.cat).indexOf(p), r4 = [...rel.slice(at), ...rel.slice(0, at)].slice(0, 4);
    const offers = p.vs.map(v => ({ '@type': 'Offer', price: v.p, priceCurrency: 'UZS', url: SITE + u(l, url(p)), ...(v.v ? { name: vol(v.v, l) } : {}), seller: { '@id': SITE + '/#org' }, itemCondition: 'https://schema.org/NewCondition' }));
    const specs = [[T('brand'), p.brand ? brn(p.brand, l) : ''], [T('code'), l === 'ru' ? p.code : p.code.replace('Д', 'D')], [T('section'), `<a href="${u(l, '/catalog/' + p.cat)}">${C.n[l]}</a>`], [T('pack'), p.vs.map(v => vol(v.v, l)).filter(Boolean).join(', ')]].filter(x => x[1]);
    const lines = p.desc[l].split('\n').map(s => s.trim()).filter(Boolean);
    page(l, url(p), { title: short, desc: de, og: p.img ? `/img/p/${p.img}-800.webp` : `/og/${l}.jpg`, ld: [bc(l, cb3), { '@type': 'Product', name: nm2, description: p.desc[l].replace(/\n/g, ' '), sku: p.code || p.slug, category: C.n[l], ...(p.brand ? { brand: { '@type': 'Brand', name: brn(p.brand, l) } } : {}), image: SITE + (p.img ? `/img/p/${p.img}-800.webp` : `/og/${l}.jpg`), offers: offers.length > 1 ? { '@type': 'AggregateOffer', lowPrice: Math.min(...pr), highPrice: Math.max(...pr), priceCurrency: 'UZS', offerCount: pr.length, offers } : offers[0] }],
      body: `${crumbs(l, cb3)}<div class="wrap pp"><div class="pp-m">${media(p, l, 800, 1)}${p.gal.map(g => `<img src="/img/p/${g}-800.webp" alt="" width="800" height="800" loading="lazy">`).join('')}</div>
<div class="pp-b" data-id="${p.id}"><p class="pc-k">${esc(p.brand ? brn(p.brand, l) : C.n[l])}${p.code ? ' ' + (l === 'ru' ? p.code : p.code.replace('Д', 'D')) : ''}</p><h1>${esc(p.name[l])}</h1>
${p.vs.length > 1 ? `<fieldset class="vr"><legend>${T('pack')}</legend>${p.vs.map((v, i) => `<label><input type="radio" name="v" value="${i}" data-p="${v.p}"${i ? '' : ' checked'}><span>${esc(vol(v.v, l) || T('ask'))}</span></label>`).join('')}</fieldset>` : `<p class="v1">${esc(vol(p.vs[0].v, l) || '')}</p>`}
<p class="pr-b" id="pp">${money(p.vs[0].p, l)}</p><div class="pp-a"><div class="qt" role="group" aria-label="${T('qty')}"><button type="button" data-q="-1" aria-label="${T('less')}">−</button><output id="qn">1</output><button type="button" data-q="1" aria-label="${T('more')}">+</button></div><button class="btn b1" type="button" data-add="${p.id}" data-pp>${ic('plus')}${T('add')}</button></div>
<div class="pp-q"><a href="${tgL(T('ordQ') + ': ' + nm2 + '. ' + SITE + u(l, url(p)))}" target="_blank" rel="noopener">${ic('tg')}${T('askP')}</a><a href="${waL(T('ordQ') + ': ' + nm2 + '. ' + SITE + u(l, url(p)))}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div><p class="nt">${T('prices')}</p></div>
<div class="pp-d"><h2>${T('about')}</h2>${lines.length > 2 ? `<ul>${lines.map(s => `<li>${esc(s[0].toUpperCase() + s.slice(1))}</li>`).join('')}</ul>` : lines.map(s => `<p>${esc(s)}</p>`).join('')}${maxDil(p) && chemP.includes(p) ? `<p><a class="lk" href="${u(l, '/calculator')}?p=${encodeURIComponent(p.key)}">${T('toCalc')}</a></p>` : ''}${p.chem ? `<div class="sf">${ic('warn')}<p><b>${T('safeT')}.</b> ${T('safe')}</p></div>` : ''}</div>
<div class="pp-s"><h2>${T('specs')}</h2><dl>${specs.map(([a, x]) => `<div><dt>${a}</dt><dd>${x.startsWith('<a') ? x : esc(x)}</dd></div>`).join('')}</dl></div></div>
<section class="sc ice"><div class="wrap">${H(T('rel'), '', `<a class="lk" href="${u(l, '/catalog/' + p.cat)}">${C.n[l]}</a>`)}<div class="g4">${grid(r4, l)}</div><h2 class="mt">${T('useful')}</h2><div class="pl one">${post(b, l, 'h3', 'row')}</div></div></section>` });
  }
  // калькулятор
  const cc = [[T('home'), '/'], [T('n_calc'), '/calculator']], dl = POSTS.find(b => b.slug === 'kak-razvodit-koncentraty');
  page(l, '/calculator', { title: META.calc[l][0], desc: META.calc[l][1], ld: [bc(l, cc), { '@type': 'WebApplication', name: META.calc[l][0].split(' | ')[0], url: SITE + u(l, '/calculator'), applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'UZS' }, publisher: { '@id': SITE + '/#org' } }], body: `${crumbs(l, cc)}<div class="wrap ph"><h1>${T('calcT')}</h1><p>${T('calcL')}</p></div><div class="wrap">${calc(l)}<h2 class="mt">${T('useful')}</h2><div class="pl one">${post(dl, l, 'h3', 'row')}</div></div><div class="sp"></div>` });
  // контакты
  const ck = [[T('home'), '/'], [T('n_contacts'), '/contacts']];
  page(l, '/contacts', { title: META.ct[l][0], desc: META.ct[l][1], ld: [bc(l, ck), org], body: `${crumbs(l, ck)}<div class="wrap ph"><h1>${T('n_contacts')}</h1></div><div class="wrap cp"><div>${contactList(l)}<h2 class="mt">${T('req')}</h2><dl class="rq"><div><dt>"HORECA HUB" MCHJ</dt><dd>${{ ru: 'г. Ташкент, Яккасарайский р-н, Яккасарай МФЙ, ул. Шота Руставели, 160а', uz: "Toshkent sh., Yakkasaroy tumani, Yakkasaroy MFY, Shota Rustaveli ko'chasi, 160a-uy", en: '160a Shota Rustaveli St., Yakkasaroy MFY, Yakkasaray district, Tashkent' }[l]}</dd></div><div><dt>${{ ru: 'ИНН', uz: 'STIR', en: 'Tax ID (INN)' }[l]}</dt><dd>312109726</dd></div><div><dt>${{ ru: 'ОКЭД', uz: 'IFUT', en: 'OKED' }[l]}</dt><dd>46211</dd></div><div><dt>${{ ru: 'Р/с', uz: 'H/r', en: 'Account' }[l]}</dt><dd>20208000107237773001</dd></div><div><dt>${{ ru: 'Банк', uz: 'Bank', en: 'Bank' }[l]}</dt><dd>${{ ru: 'г. Ташкент, ЧЭКИ «INVEST FINANCE BANK» АТ БАНКИ', uz: 'Toshkent sh., «INVEST FINANCE BANK» AT banki, ChEKI', en: 'INVEST FINANCE BANK, Tashkent' }[l]}</dd></div><div><dt>${{ ru: 'МФО', uz: 'MFO', en: 'Bank code (MFO)' }[l]}</dt><dd>01041</dd></div></dl></div><div class="mp"><iframe src="https://yandex.uz/map-widget/v1/?oid=${CFG.yandexOrg}&ol=biz&z=17" title="${esc(T('addr'))}" loading="lazy" allowfullscreen></iframe></div></div>
<section class="sc fir"><div class="wrap cq"><div><h2>${T('ctT')}</h2><p class="ld">${T('ctL')}</p></div>${form(l)}</div></section>` });
  // блог
  const cbg = [[T('home'), '/'], [T('n_blog'), '/blog']];
  page(l, '/blog', { title: META.blog[l][0], desc: META.blog[l][1], ld: [bc(l, cbg), { '@type': 'Blog', name: T('blogT'), url: SITE + u(l, '/blog'), inLanguage: l, publisher: { '@id': SITE + '/#org' }, blogPost: POSTS.map(b => ({ '@type': 'BlogPosting', headline: b[l].title, url: SITE + u(l, '/blog/' + b.slug), datePublished: b.date })) }], body: `${crumbs(l, cbg)}<div class="wrap ph"><h1>${T('blogT')}</h1><p>${T('blogL')}</p></div><div class="wrap pl bl">${POSTS.map((b, i) => post(b, l, 'h2', i ? '' : 'lead')).join('')}</div><div class="sp"></div>` });
  for (const b of POSTS) {
    const D = b[l], { html, toc } = md(D.md, l), cbp = [...cbg, [D.short, '/blog/' + b.slug]], next = POSTS.filter(x => x !== b).slice(0, 2);
    const nx = [...POSTS.slice(POSTS.indexOf(b) + 1), ...POSTS.slice(0, POSTS.indexOf(b))].slice(0, 3);
    page(l, '/blog/' + b.slug, { title: D.title.length > 48 ? D.title : D.title + ' | HORECA HUB', desc: D.desc, type: 'article', og: `/og/${b.slug}-${l}.jpg`, date: b.date, ld: [bc(l, cbp), { '@type': 'BlogPosting', headline: D.title, description: D.desc, image: SITE + `/og/${b.slug}-${l}.jpg`, datePublished: b.date, dateModified: b.date, inLanguage: l, mainEntityOfPage: SITE + u(l, '/blog/' + b.slug), author: { '@type': 'Organization', name: UI.author[l], url: SITE }, publisher: { '@id': SITE + '/#org' } }, org],
      body: `${crumbs(l, cbp)}<article class="ar"><header class="wrap ar-h t-${b.topic}"><div><h1>${esc(D.title)}</h1><p>${esc(D.desc)}</p><p class="po-m">${T('author')}, <time datetime="${b.date}">${new Date(b.date).toLocaleDateString({ ru: 'ru-RU', uz: 'uz-Latn-UZ', en: 'en-GB' }[l], { day: 'numeric', month: 'long', year: 'numeric' })}</time>, ${D.min} ${T('minRead')}</p></div>${topicArt(b.topic)}</header><div class="wrap ar-w"><nav class="toc" aria-label="${T('toc')}"><b>${T('toc')}</b><ol>${toc.map(([i, t]) => `<li><a href="#${i}">${t}</a></li>`).join('')}</ol></nav><div class="ar-b">${html}</div></div></article>
<section class="sc ice"><div class="wrap">${H(T('relP'))}<div class="g4">${grid(b.products.slice(0, 4).map(k => byKey.get(k)), l)}</div><h2 class="mt">${T('relA')}</h2><div class="pl">${nx.map(x => post(x, l)).join('')}</div></div></section>` });
  }
  fs.writeFileSync(path.join(OUT, u(l, '/blog').slice(1), 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>HORECA HUB</title><link>${SITE + u(l, '/blog')}</link><description>${esc(T('blogL'))}</description><language>${l}</language>${POSTS.map(b => `<item><title>${esc(b[l].title)}</title><link>${SITE + u(l, '/blog/' + b.slug)}</link><guid>${SITE + u(l, '/blog/' + b.slug)}</guid><pubDate>${new Date(b.date).toUTCString()}</pubDate><description>${esc(b[l].desc)}</description></item>`).join('')}</channel></rss>`);
  page(l, '/404', { title: T('e404') + ' | HORECA HUB', desc: T('e404L'), noindex: 1, only: '/', cls: 'e404', body: `<section class="hero"><div class="wrap he"><h1>${T('e404')}</h1><p class="ld">${T('e404L')}</p><div class="he-c"><a class="btn b1" href="${u(l, '/catalog')}">${T('openCat')}</a><a class="btn b4" href="${u(l, '/')}">${T('home')}</a></div></div>${scene({ h: T('scH'), r: T('scR'), c: T('scC') })}</section>` });
  fs.writeFileSync(path.join(OUT, 'a', `cart.${l}.json`), JSON.stringify(Object.fromEntries(P.map(p => [p.id, { n: full(p, l), i: p.img, u: u(l, url(p)), v: RAW.products.find(r => r.id === p.id).variants.map(v => [vol(v.v === '—' ? nm.get(p.key).pack : v.v, l), v.p]) }]))));
}

function md(src, l) {
  const toc = [], inl = s => esc(s).replace(/&quot;/g, '"').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[(.+?)\]\((.+?)\)/g, (_, t, h) => h.startsWith('/') ? `<a href="${u(l, h)}">${t}</a>` : `<a href="${h}" target="_blank" rel="noopener">${t}</a>`);
  const html = src.trim().split(/\n\n+/).map(b => {
    const ls = b.split('\n');
    if (b.startsWith('## ')) { const t = inl(b.slice(3)), i = 's' + (toc.length + 1); toc.push([i, t]); return `<h2 id="${i}">${t}</h2>`; }
    if (b.startsWith('> ')) return `<aside class="nb"><p>${inl(ls.map(x => x.slice(2)).join(' '))}</p></aside>`;
    if (b.startsWith('- ')) return `<ul>${ls.map(x => `<li>${inl(x.slice(2))}</li>`).join('')}</ul>`;
    if (/^1\. /.test(b)) return `<ol>${ls.map(x => `<li>${inl(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (b.startsWith('|')) { const r = ls.filter(x => !/^\|[-|]+\|$/.test(x)).map(x => x.slice(1, -1).split('|').map(c => inl(c.trim()))); return `<div class="tb" tabindex="0"><table><thead><tr>${r[0].map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(x => `<tr>${x.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
    return `<p>${inl(ls.join(' '))}</p>`;
  }).join('\n'); return { html, toc };
}

// ---------- служебные файлы ----------
const today = new Date().toISOString().slice(0, 10), uniq = [...new Set(pages.map(x => x.p))];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map(x => `<url><loc>${SITE + u(x.l, x.p)}</loc><lastmod>${x.date || today}</lastmod>${LANGS.map(y => `<xhtml:link rel="alternate" hreflang="${y}" href="${SITE + u(y, x.p)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE + x.p}"/></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /*?q=\nDisallow: /*?brand=\nDisallow: /*?p=\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, CFG.indexNowKey + '.txt'), CFG.indexNowKey);
fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({ name: 'HORECA HUB', short_name: 'HORECA HUB', start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#0B2433', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
console.log(`pages ${pages.length}, unique ${uniq.length}, products ${P.length}, calc ${chemP.length}`);
