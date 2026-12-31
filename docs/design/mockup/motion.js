// Motion for every screen. All timings come from North's motion.json; change them here and both the script and the styles follow.
const MOTION = {
  glide: { d: .5, e: [.32, .72, 0, 1] }, hoverIn: { d: .2, e: 'linear' }, hoverOut: { d: .25, e: [.4, 0, 1, 1] },
  leave: { d: .18, e: [.4, 0, 1, 1] }, arrive: { d: .24, e: [.22, 1, .36, 1] }, intro: { d: .8, e: [.22, 1, .36, 1] },
  expand: { d: .55, e: [.32, .72, 0, 1] }, collapse: { d: .4, e: [.32, .72, 0, 1] }, content: { d: .3, e: [.22, 1, .36, 1] },
  menu: { d: .62, e: [.16, 1, .3, 1] }, chat: { d: .34, e: [.2, .9, .25, 1] }, field: { d: .2, e: [.32, .72, 0, 1] }, veil: { d: .32, e: [.22, 1, .36, 1] },
  band: { d: .32, e: [.22, 1, .36, 1] }, mark: { d: .8, e: [.16, 1, .3, 1] }, gauge: { d: .9, e: [.22, 1, .36, 1] }, side: { d: .3, e: [.32, .72, 0, 1] },
  press: { s: [.2, .3] }, pill: { s: [.38, .16] }, list: { s: [.4, 0] }, tip: { s: [.35, .1] }, follow: { s: [.22, 0] }, swap: { s: [.6, .06] }, morph: { s: [.85, .06] },
  cycle: { s: [.45, .05] }, focus: { s: [.3, 0] }, nav: { s: [.4, .1] }, message: { s: [.32, .1] }, key: { s: [.28, .5] },
  delay: .08, stagger: .022, step: .05, chartStagger: .55, grace: 180, intent: 40, wordMs: 38, cycleMs: 3400, count: .5, press_to: .97, drop: 12, blur: 8, slide: 14, swapBlur: 4,
  commit: 80, velocity: 500, elastic: .18, hold: 220, toastMs: 7000,
};
const M = (() => {
  const T = MOTION, rm = matchMedia('(prefers-reduced-motion:reduce)'), $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const m = { slow: 1, flips: [], intent: null, last: { x: innerWidth / 2, y: innerHeight / 2, t: 0, el: null }, dragging: false, cyc: 0, mode: 'normal', close: {}, get on() { return m.mode !== 'off' && !rm.matches && !document.hidden; } };
  m.setMode = v => { m.mode = v; document.documentElement.classList.toggle('still', v === 'off'); m.pace(v === 'slow' ? 4 : 1); };

  /* A spring by visual duration and bounce, sampled into a CSS linear() curve */
  const springFn = (vd, b) => { const w = 2 * Math.PI / (vd * 1.2), z = Math.min(1, Math.max(.05, 1 - b)); return t => z >= 1 ? 1 - Math.exp(-w * t) * (1 + w * t) : 1 - Math.exp(-z * w * t) * (Math.cos(w * Math.sqrt(1 - z * z) * t) + z / Math.sqrt(1 - z * z) * Math.sin(w * Math.sqrt(1 - z * z) * t)); };
  for (const k in T) if (T[k].s) { const f = springFn(...T[k].s); let end = T[k].s[0]; while (end < 3 && [0, .05, .1, .15].some(x => Math.abs(1 - f(end + x)) > .004)) end += .02; T[k].d = +end.toFixed(2); T[k].f = f; T[k].css = `linear(${Array.from({ length: 41 }, (_, i) => i === 40 ? 1 : +f(end * i / 40).toFixed(4)).join(',')})`; }
    else if (T[k].d) T[k].css = Array.isArray(T[k].e) ? `cubic-bezier(${T[k].e})` : T[k].e;
  const bez = ([a, b, c, d]) => p => { let t = p; for (let i = 0; i < 6; i++) { const x = 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3 - p, dx = 3 * a * (1 - t) * (1 - 3 * t) + 3 * c * t * (2 - 3 * t) + 3 * t * t; if (Math.abs(dx) < 1e-4) break; t = Math.min(1, Math.max(0, t - x / dx)); } return 3 * b * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + t ** 3; };
  m.ease = k => { const t = T[k]; if (t.f) return p => p >= 1 ? 1 : t.f(p * t.d); return Array.isArray(t.e) ? bez(t.e) : p => p; };
  m.pace = s => { m.slow = s; for (const k in T) if (T[k].css) document.documentElement.style.setProperty('--t-' + k, `${T[k].d * s}s ${T[k].css}`); document.documentElement.style.setProperty('--slow', s); };
  m.pace(1);

  m.a = (el, frames, tok, o = {}) => { if (!el || !m.on) return null; const t = T[tok]; return el.animate(frames, { duration: t.d * 1000 * m.slow, easing: t.css, fill: 'backwards', ...o, delay: (o.delay || 0) * 1000 * m.slow }); };
  m.buzz = n => { try { navigator.vibrate?.(n); } catch {} };
  const rect = el => el.getBoundingClientRect(), seen = r => r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  const strip = c => { c.removeAttribute('id'); $$('[id]', c).forEach(x => x.removeAttribute('id')); for (const x of [c, ...$$('*', c)]) for (const t of ['data-cap', 'data-chart', 'data-n', 'data-l', 'data-k', 'data-drag', 'data-dropstage']) x.removeAttribute(t); c.querySelectorAll('.cyc').forEach(x => x.classList.remove('cyc')); c.inert = true; c.setAttribute('aria-hidden', 'true'); c._ghost = true; return c; };
  const rise = (i = 0, wait = 0, y = 10) => [[{ opacity: 0, transform: `translateY(${y}px)`, filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'none' }], 'content', { delay: wait + i * T.step }];
  m.rise = (el, i, w, y) => m.a(el, ...rise(i, w, y));
  m.shake = el => { m.buzz([10, 30, 10]); return m.a(el, [0, -5, 4, -3, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), 'content'); };
  m.sweep = el => m.a(el, [{ background: 'linear-gradient(#8a5f17,#8a5f17) 0 60%/0% 100% no-repeat' }, { background: 'linear-gradient(#8a5f17,#8a5f17) 0 60%/100% 100% no-repeat', offset: .4 }, { background: 'linear-gradient(#8a5f17,#8a5f17) 100% 60%/100% 100% no-repeat', offset: .75 }, { background: 'linear-gradient(#8a5f17,#8a5f17) 100% 60%/0% 100% no-repeat' }], 'gauge', { duration: 1900 * m.slow });
  m.words = el => { if (!m.on || !el || el._said === el.textContent) return; el._said = el.textContent; const full = el.innerHTML; if (el.children.length) return; el._hold = true; el.innerHTML = el.textContent.split(' ').map(w => `<span class="wd">${esc(w)}</span>`).join(' ');
    let end; $$('.wd', el).forEach((w, i) => { end = m.a(w, [{ opacity: 0, transform: `translateY(-${T.drop}px)`, filter: `blur(${T.blur}px)` }, { opacity: 1, transform: 'none', filter: 'none' }], 'intro', { delay: i * T.step }); }); const done = () => { el.innerHTML = full; el._hold = false; }; end ? end.onfinish = end.oncancel = done : done(); };

  /* Hover grows from the cursor, selection from the click. Both live on ::before, so the page can redraw underneath */
  const HOV = '.pg a:not(.btn,.hit,.badge,.open-doc),.docs li,.cells button,.card,.rows li,.mini-jobs a,.crow,.opt,.sug,.picks button,.modes button,.stlist button,.pop li,.chips button,.stgroups button,.btn:not(.primary,:disabled),.sortbar button,.siterow,.likely .q';
  const SEL = '[aria-current]:not(.nav *,.tabs *),[aria-pressed=true]:not(.seg *)';
  const grow = (el, x) => { const r = rect(el), seed = Math.min(18, r.width), l = Math.max(0, Math.min(r.width - seed, x - r.left - seed / 2)), v = Math.min(5, r.height / 4), rad = getComputedStyle(el).borderTopLeftRadius;
    return m.a(el, [{ clipPath: `inset(${v}px ${r.width - l - seed}px ${v}px ${l}px round ${rad})` }, { clipPath: `inset(0 0 0 0 round ${rad})` }], 'glide', { pseudoElement: '::before' }); };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = e.target.closest?.(HOV); if (!el || el.contains(e.relatedTarget) || el.matches(SEL) || el.querySelector(':scope>[aria-current]')) return; grow(el, e.clientX); });
  document.addEventListener('pointermove', e => { const b = e.target.closest?.('.btn.primary'); if (b) { const r = rect(b); b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px'); }
    const h = e.pointerType === 'mouse' && e.target.closest?.('.hero,.welcome'); if (h && m.on) { const r = rect(h), i = h.querySelector('.heroart,:scope>img'); if (i) i.style.translate = `${((e.clientX - r.left) / r.width - .5) * -10}px ${((e.clientY - r.top) / r.height - .5) * -6}px`; } }, { passive: true });
  document.addEventListener('pointerdown', e => { m.last = { x: e.clientX, y: e.clientY, t: Date.now(), el: e.target.closest?.('button,a,label,li') }; }, true);

  /* What was clicked decides which way the next content comes in from */
  const SCOPE = { page: d => `.pg[data-cap="${d.id}"]`, et: '.g-ev>.pg,.g-ev>.calm', rt: '.g-rec>.pg,.g-rec>.calm', kt: '.p-know>.pg,.p-know>.calm', xt: '.p-more>.pg,.p-more>.calm', lt: '.live>.panel', dt: '.drawer .body>*', attset: '.list>.pg', layout: '.board,.table,.results', stage: '.col.on', play: '.hero .copy', decide: '.case', stgroup: '.stlist', mogroup: '.mo-l', stepnav: '.step', rdim: '', rrange: '', rmode: '' };
  m.click = el => {
    const act = el.dataset.act, d = el.dataset; m.intent = null;
    const img = (el.matches('[href^="#app-"],[data-act=decide],[data-act=due],[data-act=why]') && !el.closest('.pager')) && (el.querySelector('.thumb') || el.closest('.copy,.card,li')?.querySelector('.thumb')); m.from = img ? { src: img.src, r: rect(img), f: img.style.filter, rad: getComputedStyle(img).borderRadius, to: act === 'decide' ? '.tab .thumb' : '.drawer>.art .thumb' } : null;
    if (act === 'snext' || act === 'sback' || act === 'sgo') { m.intent = { q: '.step h1,.sbody', dir: act === 'snext' ? 1 : -1 }; return; }
    if (!(act in SCOPE)) return; let dir = 0;
    if (/^(Previous|Next)/.test(el.getAttribute('aria-label') || '')) dir = /^N/.test(el.getAttribute('aria-label')) ? 1 : -1;
    else { const all = [...el.parentElement.children].filter(x => x.dataset.act === act), was = all.findIndex(x => x.matches('[aria-pressed=true]')); dir = Math.sign(all.indexOf(el) - was); if (act === 'decide') dir = 0; }
    const q = typeof SCOPE[act] === 'function' ? SCOPE[act](d) : SCOPE[act]; m.intent = { q, dir, swap: true };
  };

  /* Before and after each redraw: keep what moved moving, let new things arrive and old things leave */
  const BLOCK = '#view .panel,#view .tile,#view .lane', ITEM = '#view .pg>[data-k],#view .col>ul>[data-k],.drawer .likely>[data-k]';
  m.before = () => { if (!m.on) return null; const it = new Map(), bl = new Map(); $$(ITEM).forEach(e => it.set(e, { r: rect(e), p: e.parentElement })); $$(BLOCK).forEach(e => bl.set(e, rect(e)));
    const v = $('#view'), dr = $('#drawer'), ch = $('#chat'); return { it, bl, route: v.dataset.v, setup: !$('#setup').hidden, chat: S.ui.chat, kase: $('#view .case')?.dataset.k, copy: $('#view .hero .copy')?.dataset.k, ask: $('#view .checkin')?.dataset.k, hash: S.ui.open, view: v, dr: !dr.hidden && rect(dr), art: !dr.hidden && dr.querySelector('.art .thumb') && { src: dr.querySelector('.art .thumb').src, f: dr.querySelector('.art .thumb').style.filter, r: rect(dr.querySelector('.art .thumb')) }, ch: !ch.hidden && rect(ch) }; };
  m.viewGhost = () => { if (!m.on || !$('#view').firstChild || $('#app').hidden) return; const g = strip($('#view').cloneNode(true)); g.className = 'view viewghost'; $('#main').append(g); const a = m.a(g, [{ opacity: 1 }, { opacity: 0 }], 'leave', { fill: 'forwards' }); a.onfinish = () => g.remove(); setTimeout(() => g.remove(), 400 * m.slow); };
  const fly = (from, to, tok) => { if (!to || !from || !seen(from.r)) return; const r = rect(to); if (!r.width) return; const g = document.createElement('img'); g.src = from.src; g.className = 'fly'; g.alt = ''; if (from.f) g.style.filter = from.f; document.body.append(g);
    const box = (q, rad) => ({ left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px', borderRadius: rad }); const a = m.a(g, [box(from.r, from.rad || '12px'), box(r, getComputedStyle(to).borderRadius)], tok, { fill: 'forwards' }); if (!a) return g.remove(); const hide = to.animate([{ opacity: 0 }, { opacity: 0 }], { duration: T[tok].d * 1000 * m.slow });
    a.onfinish = () => { g.remove(); hide.cancel(); }; setTimeout(() => g.remove(), T[tok].d * 1000 * m.slow + 80); };
  const leaveCopy = (el, r, frames, tok) => { if (!m.on) return; if (el._from) { frames = [{ opacity: 1, transform: `translateY(${el._from}px)` }, { opacity: 0, transform: 'translateY(60vh)' }]; el._from = 0; } const g = strip(el.cloneNode(true)); g.hidden = false; g.classList.add('leaving'); Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 45 }); document.body.append(g); const a = m.a(g, frames, tok, { fill: 'forwards' }); if (!a) return g.remove(); a.onfinish = () => g.remove(); setTimeout(() => g.remove(), 700 * m.slow); };
  m.after = was => {
    let it = m.intent; const from = m.from; m.intent = m.from = null; m.flips.forEach(a => a.cancel()); m.flips = []; pills(); picks(); numbers(); $$('.says,.hello h3,.welcome h1').forEach(m.words); crossfade(); watch(); cycles(); $$('[data-chart]').forEach(e => Charts.sync(e)); if (was && !was.ch) m.fresh = false; stream();
    $$('[aria-invalid]').forEach(e => { if (!e._bad) { e._bad = 1; m.shake(e); e.addEventListener('input', () => { e._bad = 0; }, { once: true }); } });
    if (!was) return; const v = $('#view'), turned = was.route !== v.dataset.v || (was.setup && $('#setup').hidden);
    if (!it && !turned) for (const [k, s] of [['kase', '#view .case'], ['copy', '#view .hero .copy'], ['ask', '#view .checkin']]) if (was[k] && $(s) && $(s).dataset.k !== was[k]) it = { q: s, dir: 1 };
    $$('.cells .hl b').forEach(e => { if (!e._hl) { e._hl = 1; m.sweep(e); } });
    if (!$('#setup').hidden && !was.setup) $$('.welcome .copy>*').forEach((e, i) => m.a(e, ...rise(i, .1)));
    if (turned) { m.a(v, [{ opacity: 0 }, { opacity: 1 }], 'arrive', { delay: was.route ? T.leave.d : 0 }); $$('.hero>.copy,.tile,.panel,.tab,.sheet,.top,.checkin,.lane', v).slice(0, 12).forEach((e, i) => m.a(e, [{ transform: 'translateY(14px)' }, { transform: 'none' }], 'arrive', { delay: (was.route ? T.leave.d : 0) + i * T.stagger, duration: 480 * m.slow })); }
    else {
      const sized = !!was.dr === $('#drawer').hidden || !!was.ch === $('#chat').hidden, shift = new Map();   // a side panel opened: whole panels slide, their contents stay put inside them
      $$(BLOCK).forEach(e => { const o = was.bl.get(e); if (!o || !o.width) return; const r = rect(e), dx = o.left - r.left, dy = o.top - r.top; if (Math.abs(dx) + Math.abs(dy) < 1.5 || !r.width) return; shift.set(e, [dx, dy]); m.flips.push(m.a(e, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], sized ? 'side' : 'list')); });
      const lists = new Set([...was.it.values()].map(x => x.p)); let n = 0;
      $$(ITEM).forEach(e => { const o = was.it.get(e), r = rect(e); if (!r.width) return;
        if (o && sized) return; if (o) { const s = shift.get(e.closest('.panel,.lane')) || [0, 0], dx = o.r.left - r.left - s[0], dy = o.r.top - r.top - s[1]; if (o.r.width && Math.abs(dx) + Math.abs(dy) > 1.5 && (seen(r) || seen(o.r))) m.flips.push(m.a(e, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], 'list')); }
        else if (!it?.swap && lists.has(e.parentElement) && seen(r)) m.a(e, ...rise(n++ % 8, .06)); });
      if (!it?.swap) { let g = 0; for (const [e, o] of was.it) if (!e.isConnected && o.p.isConnected && seen(o.r) && g++ < 6) { const pr = rect(o.p); strip(e); e.classList.add('ghost'); Object.assign(e.style, { position: 'absolute', left: o.r.left - pr.left + o.p.scrollLeft + 'px', top: o.r.top - pr.top + o.p.scrollTop + 'px', width: o.r.width + 'px', height: o.r.height + 'px', margin: 0 }); o.p.append(e); const a = m.a(e, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-14px) scale(.97)' }], 'arrive', { fill: 'forwards' }); a.onfinish = () => e.remove(); setTimeout(() => e.remove(), 500 * m.slow); } }
    }
    if (it?.q) $$(it.q).forEach(e => { if (e.offsetParent && !(e._ghost)) m.a(e, [{ opacity: 0, transform: `translateX(${T.slide * it.dir}px)`, filter: `blur(${T.swapBlur}px)` }, { opacity: 1, transform: 'none', filter: 'none' }], 'swap'); });
    const dr = $('#drawer'), ch = $('#chat');
    if (!dr.hidden && (!was.dr || was.hash !== S.ui.open)) { if (!was.dr) m.a(dr, [{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], 'collapse'); $$(':scope>header>*,:scope>.heard,:scope>.seg,.body>*>*,:scope>footer', dr).slice(0, 14).forEach((e, i) => m.a(e, ...rise(i, T.delay + (was.dr ? 0 : .06)))); if (from) requestAnimationFrame(() => fly({ ...from }, dr.querySelector('.art .thumb'), 'expand')); }
    else if (from?.to === '.tab .thumb' && $('.tab .thumb')) fly(from, $('.tab .thumb'), 'collapse');
    if (dr.hidden && was.dr) { leaveCopy(dr, was.dr, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(60px)' }], 'side'); const back = was.hash && $(`#view [data-k="${was.hash}"] .thumb`); if (back && !turned && was.art) fly(was.art, back, 'collapse'); }
    if (!ch.hidden && !was.ch) m.a(ch, [{ opacity: 0, transform: innerWidth < 700 ? 'translateY(48px)' : 'translateX(48px)' }, { opacity: 1, transform: 'none' }], 'chat');
    if (ch.hidden && was.ch) leaveCopy(ch, was.ch, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: innerWidth < 700 ? 'translateY(48px)' : 'translateX(48px)' }], 'side');
  };
  /* The pill slides between tabs; caught mid-slide it carries on from where it is */
  function pills() { for (const c of $$('.seg,.nav,.tabs')) { const now = c.querySelector(':scope>[aria-pressed=true],:scope>[aria-current]'), was = c._on; c._on = now; if (!now || !was || was === now || !was.isConnected || !m.on || !now.offsetWidth) continue;
    const an = c._an?.playState === 'running' ? getComputedStyle(was, '::before') : null, dx = was.offsetLeft - now.offsetLeft + (an ? parseFloat(an.left) || 0 : 0), dy = was.offsetTop - now.offsetTop + (an ? parseFloat(an.top) || 0 : 0), w = an ? parseFloat(an.width) : was.offsetWidth, h = was.offsetHeight;
    c._an = m.a(now, [{ left: dx + 'px', top: dy + 'px', width: w + 'px', height: h + 'px' }, { left: 0, top: 0, width: now.offsetWidth + 'px', height: now.offsetHeight + 'px' }], c.matches('.seg') ? 'pill' : 'nav', { pseudoElement: '::before' }); } }
  function picks() { const on = new Set($$(SEL)); for (const e of $$(HOV)) { const o = on.has(e) || !!e.querySelector(':scope>.hit') && e.hasAttribute('aria-current'); if (e._sel === false && o) grow(e, Date.now() - m.last.t < 1500 ? m.last.x : rect(e).left + rect(e).width / 2); e._sel = o; } }
  function crossfade() { for (const e of $$('.state,.doing,.hint')) { const t = e.textContent; if (e._t !== undefined && e._t !== t) m.a(e, [{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'none' }], 'arrive'); e._t = t; } }
  /* Numbers roll to their value */
  function numbers() { for (const e of $$('[data-n]')) { const to = +e.dataset.n, from = e._n ?? (e.closest('.tile') ? 0 : to); e._n = to; if (from === to || !m.on) continue; const t0 = performance.now(), ease = m.ease('arrive'), my = e._run = {}; const go = t => { if (e._run !== my || !e.isConnected) return; const p = Math.min(1, (t - t0) / (T.count * 1000 * m.slow)); e.firstChild.nodeValue = Math.round(from + (to - from) * ease(p)); if (p < 1) requestAnimationFrame(go); }; go(t0); } }
  /* Things below the fold rise as they scroll in */
  const io = 'IntersectionObserver' in window && new IntersectionObserver(l => l.forEach(x => { if (x.target._iv === undefined) { x.target._iv = x.isIntersecting; if (x.isIntersecting) io.unobserve(x.target); } else if (x.isIntersecting) { io.unobserve(x.target); m.a(x.target, ...rise(0)); } }));
  function watch() { if (io) for (const e of $$('.col .card,.drawer .body .tl li,.drawer .likely li,.drawer .desc>p,.drawer .fit li')) if (!e._io) { e._io = 1; io.observe(e); } }
  /* Hints take turns in an empty field */
  const say = e => { const l = e.dataset.l.split('|'); return l[m.cyc % l.length]; };
  function cycles() { $$('.cyc').forEach(e => { const t = say(e); if (e.firstElementChild.textContent !== t) e.firstElementChild.textContent = t; }); }
  setInterval(() => { if (!m.on) return; m.cyc++; for (const e of $$('.cyc')) { if (!e.offsetParent || e.dataset.l.indexOf('|') < 0) continue; const i = e.firstElementChild, old = i.cloneNode(true); old._ghost = true; e.append(old); i.textContent = say(e); m.a(i, [{ opacity: 0, transform: 'translateY(90%)' }, { opacity: 1, transform: 'none' }], 'cycle'); m.a(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-90%)' }], 'cycle', { fill: 'forwards' }).onfinish = () => old.remove(); } }, T.cycleMs);
  /* An answer arrives word by word, its cards after the words before them */
  function stream() { for (const e of $$('.thread .msg:not(.dots)')) { if (e._told) continue; e._told = 1; if (!m.fresh) continue; if (e.matches('.me')) { m.a(e, [{ opacity: 0, transform: 'translateY(14px) scale(.96)' }, { opacity: 1, transform: 'none' }], 'message'); continue; } if (!m.on) continue;
    const html = e.innerHTML, w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) if (w.currentNode.nodeValue.trim() && !w.currentNode.parentElement.closest('.crow,.btn,.sug,.cmp')) nodes.push(w.currentNode); e._hold = true;
    const words = []; for (const n of nodes) { const f = document.createDocumentFragment(); n.nodeValue.split(/(\s+)/).forEach(x => { if (!x.trim()) return f.append(x); const s = document.createElement('span'); s.textContent = x; words.push(s); f.append(s); }); n.replaceWith(f); }
    const step = Math.min(T.wordMs / 2000, 1.5 / (words.length || 1)); words.forEach((s, i) => m.a(s, [{ opacity: 0 }, { opacity: 1 }], 'hoverIn', { delay: i * step })); const cards = $$('.crow,.btn,.sug,.cmp', e), at = c => words.filter(s => s.compareDocumentPosition(c) & 4).length * step; cards.forEach((c, i) => m.a(c, ...rise(i, at(c))));
    setTimeout(() => { if (e.isConnected) { if (e._hold) e.innerHTML = html; } e._hold = false; }, (words.length * step + .7 + cards.length * T.step) * 1000 * m.slow); } m.fresh = true; }
  m.quiet = () => { m.fresh = false; };

  /* Dialogs grow out of whatever opened them */
  m.modal = d => { const t = Date.now() - m.last.t < 1500 && m.last.el?.isConnected ? rect(m.last.el) : null, r = rect(d); m.a(d, [{ opacity: 0, transformOrigin: t ? `${t.left + t.width / 2 - r.left}px ${t.top + t.height / 2 - r.top}px` : '50% 60%', transform: 'scale(.82)' }, { opacity: 1, offset: .3 }, { opacity: 1, transformOrigin: t ? `${t.left + t.width / 2 - r.left}px ${t.top + t.height / 2 - r.top}px` : '50% 60%', transform: 'none' }], 'menu'); $$('.body>*,footer>*,.stgroups,.stlist', d).slice(0, 14).forEach((e, i) => m.a(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 'content', { delay: T.delay + i * T.stagger })); };

  m.modalOut = d => { if (!m.on || !d.open) return; const r = rect(d), v = document.createElement('div'); v.className = 'veil'; document.body.append(v); m.a(v, [{ opacity: 1 }, { opacity: 0 }], 'arrive', { fill: 'forwards' }); setTimeout(() => v.remove(), 300 * m.slow); leaveCopy(d, r, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], 'leave'); };

  /* One tooltip. It waits before the first, then glides to the next, and turns over at the edges */
  const tip = document.createElement('div'); tip.id = 'tip'; tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); tip.setAttribute('popover', 'manual'); document.body.append(tip); let tt = 0, tipFor = null;
  const tipText = e => { const el = e.closest?.('[data-tip],.btn.icon[aria-label],.pg b,.rows .upd,.cells span'); if (!el) return null; const s = el.dataset.tip || (el.matches('.btn.icon') ? el.getAttribute('aria-label') : el.scrollWidth > el.clientWidth + 1 ? el.textContent : ''); return s ? { el, s } : null; };
  m.tip = (r, html, text) => { const open = tip.classList.contains('on'), was = open && rect(tip); if (text) tip.textContent = html; else tip.innerHTML = html; tip.classList.add('on'); if (tip.showPopover && !tip.matches(':popover-open')) tip.showPopover();
    const w = tip.offsetWidth, h = tip.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), up = r.top - h - 10 > 6, y = up ? r.top - h - 10 : r.bottom + 10; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.style.transformOrigin = up ? '50% 100%' : '50% 0';
    if (was) m.a(tip, [{ transform: `translate(${was.left - x}px,${was.top - y}px)` }, { transform: 'none' }], 'follow'); else m.a(tip, [{ opacity: 0, transform: `translateY(${up ? 6 : -6}px) scale(.94)` }, { opacity: 1, transform: 'none' }], 'tip'); };
  m.untip = now => { clearTimeout(tt); tt = setTimeout(() => { tip.classList.remove('on'); if (tip.matches(':popover-open')) tip.hidePopover(); tipFor = null; }, now ? 0 : T.grace); };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch' || m.dragging || e.target.closest?.('[data-chart]')) return; const t = tipText(e.target); if (!t) { if (tipFor) m.untip(); return; } if (tipFor === t.el) { clearTimeout(tt); return; } clearTimeout(tt); tt = setTimeout(() => { if (!t.el.isConnected) return; tipFor = t.el; m.tip(rect(t.el), t.s, true); }, tipFor ? T.intent : 380); });
  document.addEventListener('focusin', e => { if (!e.target.matches?.(':focus-visible')) return; const t = tipText(e.target); if (t) { tipFor = t.el; m.tip(rect(t.el), t.s, true); } }); document.addEventListener('focusout', () => m.untip()); document.addEventListener('pointerdown', () => m.untip(1), true); document.addEventListener('keydown', e => { if (e.key === 'Escape') m.untip(1); }, true); document.documentElement.addEventListener('pointerleave', () => m.untip());

  /* Drag a card: it lifts, a slot opens where it will land, and it settles in. Touch needs a short hold first */
  let dg = null, skip = 0;
  const slot = document.createElement('li'); slot.className = 'slot'; slot._ghost = true;
  const flipList = f => { const l = $$('.col>ul>li').filter(e => e !== slot).map(e => [e, rect(e)]); f(); l.forEach(([e, o]) => { const r = rect(e), dy = o.top - r.top; if (Math.abs(dy) > 1) m.a(e, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], 'list'); }); };
  const lift = () => { const c = dg.card, r = rect(c), g = strip(c.cloneNode(true)); m.dragging = true; m.untip(1); dg.r = r; dg.g = g; dg.dx = dg.x - r.left; dg.dy = dg.y - r.top; g.className = 'card carried'; Object.assign(g.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px' }); document.body.append(g); c.classList.add('held'); document.body.classList.add('dragging'); m.a(g, [{ scale: 1, rotate: '0deg', boxShadow: '0 0 0 #0000' }, { scale: 1.03, rotate: '1.5deg', boxShadow: '0 24px 48px rgb(0 0 0/.6)' }], 'press', { fill: 'forwards' }); m.buzz(12); };
  const over = (x, y) => { const c = document.elementFromPoint(x, y)?.closest('[data-dropstage]'), ok = c && c.dataset.dropstage !== dg.card.closest('.col').dataset.k; if (dg.to === (ok ? c : null)) return; $$('.col.over').forEach(q => q.classList.remove('over')); dg.to = ok ? c : null; flipList(() => { slot.remove(); if (ok) { c.classList.add('over'); slot.style.height = dg.r.height + 'px'; c.querySelector('ul').prepend(slot); m.buzz(6); } }); };
  const endDrag = drop => { const d = dg; dg = null; if (!d?.g) return clearTimeout(d?.hold); skip = Date.now(); const from = { left: parseFloat(d.g.style.left), top: parseFloat(d.g.style.top) }, id = d.card.dataset.drag, to = drop && d.to; slot.remove(); $$('.col.over').forEach(q => q.classList.remove('over')); document.body.classList.remove('dragging'); d.card.classList.remove('held'); m.dragging = false; if (to) { m.drop(id, to.dataset.dropstage); m.buzz(16); }
    const land = $(`.board [data-k="${id}"]`), r = land && rect(land), a = r && r.width && m.a(d.g, [{ left: from.left + 'px', top: from.top + 'px', scale: 1.03, rotate: '1.5deg' }, { left: r.left + 'px', top: r.top + 'px', scale: 1, rotate: '0deg', boxShadow: '0 0 0 #0000' }], 'list'); if (!a) return d.g.remove(); land.getAnimations().forEach(x => x.cancel()); const h = land.animate([{ opacity: 0 }, { opacity: 0 }], { duration: T.list.d * 1000 * m.slow }); a.onfinish = () => { d.g.remove(); h.cancel(); }; setTimeout(() => d.g.remove(), 1200 * m.slow); };
  m.cancelDrag = () => { if (!dg?.g) return false; endDrag(false); return true; };

  /* Swipe: follows the finger one to one, resists past the end, and commits at 80px or 500px a second */
  let sw = null;
  const target = e => { const t = e.target, q = s => t.closest?.(s); if (q('input,textarea,.stgroups,[data-chart],input[type=range]')) return null; let el;
    if (el = q('.toast-i')) return { el, ax: 'x', any: true, go: () => el._off(true) };
    if (innerWidth < 700 && (el = q('.modal>header')?.parentElement)) return { el, ax: 'y', go: () => m.close.modal() }; if (innerWidth < 700 && q('.drawer>.art,.drawer>header')) return { el: $('#drawer'), ax: 'y', go: () => m.close.drawer() }; if (innerWidth < 700 && q('.chat>header')) return { el: $('#chat'), ax: 'y', go: () => m.close.chat() };
    const nav = (el, a, b) => el && a && b ? { el, ax: 'x', prev: a, next: b } : null; const pair = (el, box) => { const p = $$('.btn', box || document.createElement('i')); return nav(el, p[0], p[1]); };
    if (q('.case')) return pair($('.case'), $('.side-acts .pager')); if (q('.pg')) return pair(q('.pg'), q('.panel,.modal')?.querySelector('.pager')); if (q('.hero')) return pair($('.hero .copy'), $('.hero .pager'));
    if (q('.board') && getComputedStyle($('.pipe>.seg')).display !== 'none') { const b = $$('.pipe>.seg button'), i = b.findIndex(x => x.matches('[aria-pressed=true]')); return { el: $('.col.on'), ax: 'x', prev: b[i - 1] || { disabled: true }, next: b[i + 1] || { disabled: true } }; } return null; };
  document.addEventListener('pointerdown', e => {
    if (e.button) return; const c = e.target.closest?.('[data-drag]');
    if (c && !e.target.closest('.badge') && getComputedStyle($('.pipe>.seg')).display === 'none') { dg = { card: c, x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' }; if (dg.touch) dg.hold = setTimeout(() => dg && lift(), T.hold); return; }
    if (e.pointerType !== 'mouse' || e.target.closest?.('.toast-i')) { const t = target(e); if (t) sw = { ...t, x: e.clientX, y: e.clientY, id: e.pointerId, v: 0, at: 0, t: e.timeStamp }; }
  });
  document.addEventListener('pointermove', e => {
    if (dg && e.pointerId === dg.id) { const far = Math.hypot(e.clientX - dg.x, e.clientY - dg.y); if (!dg.g) { if (dg.touch) { if (far > 8) { clearTimeout(dg.hold); dg = null; } return; } if (far < 6) return; lift(); } dg.g.style.left = e.clientX - dg.dx + 'px'; dg.g.style.top = e.clientY - dg.dy + 'px'; over(e.clientX, e.clientY); return; }
    if (!sw || e.pointerId !== sw.id) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y, main = sw.ax === 'x' ? dx : dy, side = sw.ax === 'x' ? dy : dx;
    if (!sw.live) { if (Math.abs(side) > 10 && Math.abs(side) > Math.abs(main)) { sw = null; return; } if (Math.abs(main) < 8) return; sw.live = true; try { sw.el.setPointerCapture(e.pointerId); } catch {} }
    const blocked = sw.ax === 'y' ? main < 0 : !sw.any && (main > 0 ? sw.prev : sw.next).disabled, off = blocked ? main * T.elastic : main; sw.v = (off - sw.at) / Math.max(1, e.timeStamp - sw.t) * 1000 * .6 + sw.v * .4; sw.at = off; sw.t = e.timeStamp; sw.ok = !blocked;
    sw.el.style.transform = sw.ax === 'x' ? `translateX(${off}px)` : `translateY(${off}px)`; if (sw.any) sw.el.style.opacity = 1 - Math.min(.7, Math.abs(off) / 260);
  });
  const endSwipe = e => { if (dg && e.pointerId === dg.id) return endDrag(e.type === 'pointerup'); const s = sw; if (!s || e.pointerId !== s.id) return; sw = null; if (!s.live) return; skip = Date.now(); const el = s.el; el.style.transform = el.style.opacity = '';
    const tr = s.ax === 'x' ? 'X' : 'Y'; if (e.type === 'pointerup' && s.ok && (Math.abs(s.at) > T.commit || Math.abs(s.v) > T.velocity)) { m.buzz(8); if (s.go) { if (s.ax === 'y') el._from = s.at; return s.go(s.at); } skip = 0; (s.at > 0 ? s.prev : s.next).click(); return; } m.a(el, [{ transform: `translate${tr}(${s.at}px)` }, { transform: 'none' }], 'pill'); };
  document.addEventListener('pointerup', endSwipe); document.addEventListener('pointercancel', endSwipe);
  document.addEventListener('touchmove', e => { if (dg?.g || (sw?.live && sw.ax === 'y')) e.preventDefault(); }, { passive: false });
  document.addEventListener('click', e => { if (Date.now() - skip < 80) { e.preventDefault(); e.stopPropagation(); skip = 0; } }, true); document.addEventListener('dragstart', e => e.preventDefault());

  /* The picture at the top of the drawer folds away as you read down */
  document.addEventListener('scroll', e => { const b = e.target; if (!b.matches?.('.drawer .body')) return; const d = b.parentElement; if (b.scrollHeight - b.clientHeight > 130 || d.classList.contains('slim')) d.style.setProperty('--sy', Math.min(60, b.scrollTop)); d.classList.toggle('slim', b.scrollTop > (d.classList.contains('slim') ? 2 : 24)); m.untip(1); }, { capture: true, passive: true });
  return m;
})();
