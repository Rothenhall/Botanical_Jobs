// Wiring: routing, rendering, events and saved state.
{
  const KEY = 'mission-control-v2', $ = id => document.getElementById(id);
  let route = 'activity', modal = null, opener = null, undo = null, review = null;

  /* Patch the page in place so focus, typing and scroll survive the live updates */
  function morph(a, b) {
    if (a._hold) return;                                     // text or a chart that is mid-animation looks after itself
    for (const x of [...a.attributes]) if (!b.hasAttribute(x.name) && !(x.name === 'open' && a.nodeName === 'DETAILS')) a.removeAttribute(x.name);
    for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value && !(x.name === 'open' && a.nodeName === 'DETAILS')) a.setAttribute(x.name, x.value);
    kids(a, b);
  }
  function kids(a, b) {
    const keyed = new Map(); for (const c of a.children) if (c.dataset.k && !c._ghost) keyed.set(c.dataset.k, c);
    const step = n => { while (n && n._ghost) n = n.nextSibling; return n; };   // skip things that are only on their way out
    let cur = step(a.firstChild);
    for (const n of [...b.childNodes]) {
      const k = n.nodeType === 1 && n.dataset.k;
      let m = k ? keyed.get(k) : cur && cur.nodeName === n.nodeName && cur.id === n.id && !cur.dataset?.k ? cur : null;
      if (m && m.nodeName !== n.nodeName) m = null;
      if (!m) { a.insertBefore(n, cur); continue; }
      if (k) keyed.delete(k);
      if (m === cur) cur = step(cur.nextSibling); else a.insertBefore(m, cur);
      if (n.nodeType === 1) morph(m, n); else if (m.nodeValue !== n.nodeValue) m.nodeValue = n.nodeValue;
    }
    while (cur) { const next = step(cur.nextSibling); cur.remove(); cur = next; }
  }
  function paint(el, html) { const t = document.createElement(el.nodeName); t.innerHTML = html; kids(el, t); }

  let again = 0;
  function render() {
    if (M.dragging) { dirty = true; return; }
    const was = again ? null : M.before();
    dirty = false; $('review').hidden = !review; document.body.classList.toggle('reviewing', !!review); if (review) paint($('review'), reviewHtml(review.i)); $('modal').classList.toggle('wide', ['states', 'moves', 'format'].includes(modal?.kind));
    const x = S.setup; $('setup').hidden = !x; $('app').hidden = !!x; document.body.classList.toggle('chatting', !x && !!S.ui.chat);
    if (x) { paint($('setup'), setupHtml(x)); if (modal) paint($('modal'), modalHtml(modal)); M.after(was); if (x.step === 5) formatsOn(); return save(); }
    const tab = route === 'formats' ? 'profile' : route; paint($('nav'), navHtml(tab)); paint($('tabs'), navHtml(tab, true)); paint($('bar'), barHtml());
    const v = $('view');
    if (v.dataset.v !== route) { if (v.dataset.v) M.viewGhost(); v.innerHTML = ''; v.dataset.v = route; }
    if (S.ui.load ? !v.querySelector('.sk') : v.querySelector('.sk')) { if (!S.ui.load) M.viewGhost(); v.innerHTML = ''; }
    v.toggleAttribute('aria-busy', !!S.ui.load);
    paint(v, S.ui.load ? skeletonHtml(tab) : { activity: activityHtml, attention: attentionHtml, pipeline: pipelineHtml, profile: profileHtml, formats: formatsPageHtml }[route]());
    const d = $('drawer'), j = route === 'pipeline' && S.ui.open && job(S.ui.open);
    if (j) { if (d.dataset.j !== j.id) { d.innerHTML = ''; d.dataset.j = j.id; d.classList.remove('slim'); } paint(d, drawerHtml(j)); }
    d.hidden = !j; document.body.classList.toggle('drawn', !!j);
    const c = $('chat'), th = $('thread'), end = !th || th.scrollHeight - th.scrollTop - th.clientHeight < 60, n = S.chat.length + !!S.ui.typing; c.hidden = !S.ui.chat;
    document.querySelector('.agentbtn').setAttribute('aria-expanded', !!S.ui.chat); document.querySelector('.agentbtn .ring').classList.toggle('on', S.agent.status === 'running');
    if (S.ui.chat) { paint(c, chatHtml(tab)); if (end || c.dataset.n !== String(n)) $('thread').scrollTop = 1e6; c.dataset.n = n; }
    if (modal) paint($('modal'), modalHtml(modal));
    let changed = false;                                     // lists page to whatever height they were given
    for (const el of document.querySelectorAll('.pg[data-cap]')) {
      if (!el.clientHeight) continue;
      const g = parseFloat(getComputedStyle(el).rowGap) || 0, cols = getComputedStyle(el).gridTemplateColumns.split(' ').length, cap = Math.max(1, Math.floor((el.clientHeight + g + 1) / (+el.dataset.row + g))) * cols;
      if (CAP[el.dataset.cap] !== cap) { CAP[el.dataset.cap] = cap; changed = true; }
    }
    if (changed && again < 3) { again++; render(); again--; }
    if (!again) M.after(was);
    if (route === 'formats') formatsOn();
    save();
  }
  new ResizeObserver(() => S && requestAnimationFrame(render)).observe($('main'));
  let saveTimer = 0;
  function save() { clearTimeout(saveTimer); if (review) return; saveTimer = setTimeout(() => { S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, 300); }

  function readRoute() {
    const h = location.hash.slice(1), was = route, wasOpen = S.ui.open;
    if (h.startsWith('app-') && job(h.slice(4))) { route = 'pipeline'; S.ui.open = h.slice(4); const c = colOf(job(S.ui.open)); if (STAGES.some(s => s.id === c)) S.ui.stage = c; }
    else { if (S.ui.open) S.ui.dt = 'time'; route = h === 'formats' || VIEWS.some(v => v[0] === h) ? h : 'activity'; S.ui.open = null; }
    render();
    if (was !== route) $('main').scrollTop = 0; $('main').scrollLeft = 0;
    if (S.ui.open && S.ui.open !== wasOpen) { $('drawer').querySelector('button')?.focus({ preventScroll: true }); document.querySelector('.board .card[aria-current=true]')?.scrollIntoView({ block: 'nearest' }); }
  }
  function go(h) { if (location.hash !== '#' + h) location.hash = h; readRoute(); }

  function toast(text, back) {
    undo = back || null; const host = $('toast'), t = document.createElement('div'), T = MOTION; t.className = 'toast-i';
    for (const o of host.querySelectorAll('.undo')) o.remove();      // only the latest action can be undone
    t.append(Object.assign(document.createElement('span'), { textContent: text }));
    if (back) { const b = document.createElement('button'); b.className = 'undo'; b.textContent = 'Undo'; b.dataset.act = 'undo'; t.append(b); }
    const x = document.createElement('button'); x.className = 'x'; x.innerHTML = ic('close'); x.setAttribute('aria-label', 'Dismiss'); x.onclick = () => t._off(); t.append(x);
    const wait = () => { t._t = setTimeout(() => t._off(), T.toastMs); };
    t._off = at => { if (t._gone) return; t._gone = true; clearTimeout(t._t); if (t.querySelector('.undo')) undo = null; const a = M.a(t, [{ opacity: 1 }, { opacity: 0, transform: typeof at === 'number' ? `translate(calc(-50% + ${Math.sign(at) * 260}px))` : 'translate(-50%,16px)' }], 'leave', { fill: 'forwards' }); if (a) { a.onfinish = () => { t.remove(); deck(); }; setTimeout(() => t.remove(), 400 * M.slow); } else t.remove(); deck(); };
    host.prepend(t); deck(); wait(); M.a(t, [{ opacity: 0, transform: 'translate(-50%,24px) scale(.96)' }, { opacity: 1, transform: 'translate(-50%,0)' }], 'arrive');
  }
  function deck() { [...$('toast').children].filter(t => !t._gone).forEach((t, i) => { t.style.setProperty('--i', i); t.classList.toggle('back', i > 0); if (i > 2) t._off(); }); }
  { const h = $('toast'); let hold = 0; h.addEventListener('pointerover', () => { clearTimeout(hold); h.classList.add('fan'); for (const t of h.children) clearTimeout(t._t); }); h.addEventListener('pointerleave', () => { hold = setTimeout(() => { h.classList.remove('fan'); for (const t of h.children) if (t._off) t._t = setTimeout(() => t._off(), 2500); }, MOTION.grace); }); }
  const hush = () => { for (const t of [...$('toast').children]) { clearTimeout(t._t); t.remove(); } undo = null; };
  function openModal(m) { opener = document.activeElement; modal = m; const d = $('modal'); d.innerHTML = ''; paint(d, modalHtml(m)); if (!d.open) review && m.kind !== 'states' ? d.show() : d.showModal(); M.modal(d); }
  function closeModal(quiet) { const d = $('modal'); if (!d.open) return; if (quiet !== true) M.modalOut(d); d.close(); }
  $('modal').addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  $('modal').addEventListener('close', () => { if ($('modal').open) return; modal = null; $('modal').innerHTML = ''; if (opener?.isConnected) opener.focus(); touch(); });
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });

  const snap = () => { const b = JSON.stringify({ jobs: S.jobs, events: S.events, profile: S.profile, sites: S.sites }); return () => { Object.assign(S, JSON.parse(b)); touch(); }; };
  const alive = () => ['running', 'sleeping'].includes(S.agent.status);
  function stay(list, at) { S.ui.sel = (attList()[Math.min(at, attList().length - 1)] || {}).key; requestAnimationFrame(() => { if (route === 'attention') $('i-' + S.ui.sel)?.focus({ preventScroll: true }); }); }
  const place = k => Math.max(0, attList().findIndex(d => d.key === k));
  function send(text) {
    text = text.trim(); if (!text || S.ui.typing) return;
    S.chat.push({ id: uid(), who: 'me', html: `<p>${esc(text)}</p>` }); S.ui.typing = true; S.drafts.chat = ''; if ($('chat-in')) $('chat-in').value = '';
    setTimeout(() => { S.ui.typing = false; S.chat.push({ id: uid(), who: 'bot', html: reply(text, route) }); S.chat = S.chat.slice(-40); render(); }, 650);
  }
  const finishRead = x => { x.facts = x.all; x.reading = 0; x.name = (x.facts.find(f => /^name$/i.test(f.label)) || {}).value || 'there'; };
  function readResume(name, size, text) {
    const x = S.setup, mine = text ? text.split('\n').map(l => l.match(/^\s*([A-Za-z][^:\n]{1,30}?)\s*:\s*(\S.{0,90})$/)).filter(Boolean).slice(0, 5).map(m => ({ label: m[1], value: m[2].trim() })) : [];
    const first = text && text.split('\n').map(l => l.trim()).find(l => /^[\p{L} .]{3,40}$/u.test(l));
    if (first && !mine.some(f => /^name$/i.test(f.label))) mine.unshift({ label: 'Name', value: first });
    const all = mine.length ? mine : FOUND.map(([label, value, unsure]) => ({ label, value, unsure }));
    Object.assign(x, { file: name, size, text, sample: !mine.length, facts: [], all, reading: 1, err: '' });
    const next = () => { if (S.setup !== x || !x.reading || x.all !== all) return; if (x.facts.length < all.length) { x.facts.push(all[x.facts.length]); setTimeout(next, 380); } else finishRead(x); render(); };
    setTimeout(next, 700); render();
  }

  const flip = (a, v) => { const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); };
  /* State viewer: swaps in a prepared copy of the data, holds the clock, and puts the person's own demo back on exit */
  function showState(i) {
    const st = STATES[i]; closeModal(true); modal = null; $('modal').innerHTML = ''; hush(); M.quiet(); M.untip(1);
    review = review || { base: S, hash: route }; review.i = i;
    fxReset(API.live ? FX.list : SAMPLE_FORMATS); S = seed(); S.ui = {}; S.hold = true; const own = st.build?.(S); if (own?.jobs) { S = own; S.ui = {}; S.hold = true; }
    $('view').innerHTML = $('drawer').innerHTML = $('chat').innerHTML = $('setup').innerHTML = ''; delete $('drawer').dataset.j; delete $('view').dataset.v;
    const h = st.route || 'activity', dt = S.ui.dt; if (location.hash !== '#' + h) location.hash = h; readRoute(); if (dt) S.ui.dt = dt;
    st.after?.(ACT, { link: u => { openModal({ kind: 'addjob' }); $('job-url').value = u; SUBMIT.paste(); } }); render();
  }
  function exitStates() { closeModal(true); modal = null; hush(); M.quiet(); playing++; fxReset(FX.list); S = review.base; const h = review.hash; review = null; $('view').innerHTML = $('setup').innerHTML = $('chat').innerHTML = ''; go(h); }
  const RELEASE = new Set(['pause', 'resume', 'once', 'stop', 'approve', 'trust', 'clearstep', 'marksub', 'heard', 'later', 'dropjob', 'setdef', 'settle']);

  /* The page's frame shows first, then the data arrives in it */
  function loading() { if (!M.on) return; S.ui.load = true; const mine = S; setTimeout(() => { mine.ui.load = false; if (S === mine) render(); }, 520 * M.slow); }
  M.showState = showState; M.note = t => toast(t);
  M.close = { modal: () => closeModal(), drawer: () => ACT.closedrawer(), chat: () => { ACT.chat(); render(); } };
  M.drop = (id, stage) => { const j = job(id); if (j && j.stage !== stage) { const back = snap(); moveStage(j, stage); toast(`${j.company} moved to ${MOVES_NAMES[j.stage]}`, back); } render(); };

  const ACT = {
    states: () => openModal({ kind: 'states', g: review ? STATES[review.i].g : 0, at: review ? review.i : -1 }), stgroup: d => { modal.g = +d.v; },
    state: d => { const f = document.activeElement?.closest?.('#review')?.contains(document.activeElement) && document.activeElement.getAttribute('aria-label'); showState(+d.v); if (f) document.querySelector(`#review [aria-label="${f}"]`)?.focus(); }, stexit: exitStates,
    play: d => { S.ui.play = d.id; },
    pause, resume, once: runOnce, stop: stopAll,
    skipnav: () => $('main').focus(),
    reset: () => { const old = S; S = seed(); S.ui = {}; closeModal(); loading(); go('activity'); toast('Sample data reset', () => { S = old; readRoute(); }); },
    undo: () => { const u = undo; undo = null; $('toast').querySelector('.undo')?.closest('.toast-i')._off(); u?.(); },
    moves: () => { closeModal(true); openModal({ kind: 'moves', g: 0 }); }, mogroup: d => { modal.g = +d.v; }, pace: d => M.setMode(d.v), move: d => playMove(+d.id, +d.v),
    sort: d => { const c = sortNow(); S.ui.sort = { k: d.v, d: c.k === d.v ? -c.d : d.v === 'up' ? -1 : 1 }; S.ui['pg-table'] = 0; }, lopen: d => { const o = S.ui.lopen = S.ui.lopen || {}; o[d.v] = !o[d.v]; },
    results: () => { S.ui.view = 'results'; if (innerWidth <= 820) S.ui.chat = false; go('pipeline'); }, rdim: d => { S.ui.rdim = d.v; S.ui['pg-rtab'] = 0; }, rmode: d => { S.ui.rmode = d.v; }, rrange: d => { S.ui.rrange = d.v; }, rsite: d => { S.ui.rsite = S.ui.rsite === d.v ? '' : d.v; },
    rleg: d => { const o = S.ui.roff = { limit: true, ...S.ui.roff }; if (d.v !== 'limit' && !o[d.v] && o[d.v === 'sent' ? 'heard' : 'sent']) return; o[d.v] = !o[d.v]; },
    sample: d => { S.ui.url = d.v; modal.html = ''; modal.bad = false; $('job-url').value = d.v; $('job-url').focus(); },
    addjob: () => { S.ui.url = ''; openModal({ kind: 'addjob' }); $('job-url').focus(); },
    page: d => { S.ui['pg-' + d.id] = +d.v; }, lt: d => { S.ui.lt = d.v; if (d.v !== 'att') S.ui.et = d.v; }, et: d => { S.ui.et = S.ui.lt = d.v; }, rt: d => { S.ui.rt = d.v; },
    due: d => { go('app-' + d.id); S.ui.dt = ['reply', 'interview'].includes(job(d.id).stage) ? 'prep' : 'time'; }, why: d => { go('app-' + d.id); S.ui.dt = 'info'; },
    dropjob: d => openModal({ kind: 'dropjob', id: d.id }), gaps: () => { openModal({ kind: 'gaps' }); $('gap-0')?.focus(); }, addanswer: d => { openModal({ kind: 'editrow', list: 'answers', id: 'new', label: d.v }); $('ev').focus(); },
    later: d => { const x = decisions().find(q => q.key === d.id), at = place(d.id), back = snap(); x.items.forEach(({ j }) => { j.later = true; }); stay(0, at); toast('Moved to the end of the list', back); },
    followup: d => openModal({ kind: 'followup', id: d.id }),
    copyfu: async () => { const f = $('fu'); f.focus(); f.select(); try { await navigator.clipboard.writeText(f.value); modal.ok = true; render(); setTimeout(() => { if (modal) { modal.ok = false; render(); } }, 1800); toast('Copied. Paste it into your email'); } catch { toast('Selected. Press Ctrl or Cmd and C to copy'); } },
    sentfu: d => { const j = job(d.id), back = snap(); closeModal(); j.asked = Date.now(); mark(j, 'You followed up'); toast('Noted. The agent asks again in five days', back); }, kt: d => { S.ui.kt = d.v; }, xt: d => { S.ui.xt = d.v; }, dt: d => { S.ui.dt = d.v; },
    stage: d => { S.ui.stage = d.v; S.ui.view = 'board'; if (route !== 'pipeline') go('pipeline'); },
    chat: () => { S.ui.chat = !S.ui.chat; if (S.ui.chat) requestAnimationFrame(() => { render(); if (innerWidth > 820) $('chat-in')?.focus(); }); },
    clearchat: () => { const old = S.chat; S.chat = []; toast('Chat cleared', () => { S.chat = old; }); },
    ask: d => { S.ui.chat = true; send(d.v); },
    useans: d => { S.drafts[d.id] = d.v; if (innerWidth <= 820) S.ui.chat = false; S.ui.att = 'all'; S.ui.sel = d.id; go('attention'); const e = $('ans-' + d.id); if (e) { e.value = d.v; e.focus(); } },
    decide: d => { S.ui.att = route === 'attention' ? S.ui.att : 'all'; S.ui.sel = d.id; if (innerWidth <= 820) S.ui.chat = false; const at = place(d.id), c = CAP.inbox || 8; S.ui['pg-inbox'] = Math.floor(at / c); if (route !== 'attention') go('attention'); },
    pick: d => { S.drafts[d.id] = d.v; const e = $('ans-' + d.id); e.value = d.v; e.focus(); },
    attfilter: d => { S.ui.att = d.v; S.ui.sel = null; S.ui['pg-inbox'] = 0; go('attention'); }, attset: d => { S.ui.att = d.v; S.ui.sel = null; S.ui['pg-inbox'] = 0; },
    today: () => { Object.assign(S.ui, { today: true, needs: false, q: '', view: 'list', 'pg-table': 0 }); go('pipeline'); },
    approve: d => { const j = job(d.id), at = place(d.v), back = snap(); j.issues.find(x => x.id === d.v).state = 'done'; j.approved = true; j.prog = 0; continueJob(j, 'Approved'); toast(alive() ? `Sending to ${j.company}` : `${j.company} is sent when you resume the agent`, back); stay(0, at); },
    trust: d => { const back = snap(); S.profile.prefs.find(x => x.label === 'Before submitting').value = ASK; for (const j of waitingJobs()) for (const i of openIssues(j)) if (i.type === 'review') { i.state = 'done'; j.approved = true; j.prog = 0; continueJob(j, 'Approved'); } toast('The agent now sends without asking, and stops only when unsure', back); },
    posting: d => openModal({ kind: 'posting', id: d.id }), doc: d => openModal({ kind: 'doc', id: d.id }), source: d => openModal({ kind: 'source', id: d.id }),
    docname: d => { const x = S.profile.docs.find(f => f.name === d.v); x ? openModal({ kind: 'doc', id: x.id }) : toast('That file is no longer in your profile'); },
    closemodal: closeModal,
    clearstep: d => {
      const j = job(d.id), i = j.issues.find(x => x.id === d.v); if (i.cleared) return;
      i.cleared = true; S.ui.codeErr = ''; S.ui.sel = dkey(i); setTimeout(() => { if (i.state === 'open') { ACT.resumejob(d); render(); } }, 1100);
    },
    resumejob: d => {
      const j = job(d.id), i = j.issues.find(x => x.id === d.v), at = place(dkey(i)), back = snap(); if (!i.cleared) return;
      if (i.portal) { S.sites[i.portal] = 'on'; let n = 0; for (const w of waitingJobs()) for (const k of openIssues(w)) if (k.portal === i.portal) { k.state = 'done'; continueJob(w); n++; } closeModal(); stay(0, at); toast(`${SITES[i.portal].name} is connected. ${plural(n, 'application')} moving again`); return; }
      i.state = 'done'; closeModal();
      if (i.kind === 'unconfirmed') { submit(j, false); j.evidence.ref = 'already received'; toast(`${j.company} recorded as submitted`, back); stay(0, at); return; }
      if (i.kind === 'upload' && j.step === 2) { j.step = 3; j.prog = 0; }
      continueJob(j); stay(0, at); toast(alive() ? `${j.company} is moving again` : `${j.company} continues when you resume the agent`);
    },
    marksub: d => { const j = job(d.id), at = place(S.ui.sel), back = snap(); closeModal(); submit(j, true); toast(`${j.company} marked as submitted`, back); stay(0, at); },
    skipd: d => openModal({ kind: 'skipd', id: d.id }),
    skip: d => {
      const one = d.id.startsWith('job:') && job(d.id.slice(4)), js = one ? [one] : decisions().find(q => q.key === d.id).items.map(x => x.j), at = one ? 0 : place(d.id), back = snap(), n = js.length, co = js[0].company; closeModal();
      js.forEach(j => skipJob(j, d.v === 'Posting closed' ? d.v : 'Skipped'));
      const why = { 'Wrong role': 'You skipped this: wrong kind of role', 'Pay too low': 'You skipped this: pay too low', Never: `You asked never to apply to ${co}` }[d.v]; if (why) js.forEach(j => { j.timeline.at(-1).text = why; });
      if (d.v === 'Never') { const p = S.profile.prefs.find(x => x.label === 'Excluded companies'); p.value = /^none$/i.test(p.value) ? co : `${p.value}, ${co}`; }
      toast(d.v === 'Never' ? `${co} is now on your excluded list` : `${n > 1 ? n + ' applications' : co} skipped${why ? '. The agent will remember why' : ''}`, back); if (!one) stay(0, at);
    },
    heard: d => { const j = job(d.id), back = snap(), cur = j.stage === 'final' ? j.outcome.toLowerCase() : j.stage, to = cur === d.v ? 'applied' : d.v; moveStage(j, to); if (S.ui.open === j.id && ['reply', 'interview'].includes(to)) S.ui.dt = 'prep'; toast(to === 'offer' ? `Congratulations. ${j.company} is in Finished` : `${j.company} moved to ${to === 'rejected' ? 'Finished' : MOVES_NAMES[to]}`, back); },
    notyet: d => { job(d.id).asked = Date.now(); },
    signin: d => { const w = waitingJobs().flatMap(j => openIssues(j).filter(i => i.portal === d.v).map(i => [j, i]))[0]; if (w) ACT.decide({ id: dkey(w[1]) }); else S.sites[d.v] = 'on'; },
    togglesite: d => { if (d.v === 'direct' || S.sites[d.v] === 'on') { S.sites[d.v] = S.sites[d.v] === 'on' ? 'off' : 'on'; return; } S.sites[d.v] = 'busy'; setTimeout(() => { S.sites[d.v] = 'on'; render(); }, 900); },
    needs: () => { S.ui.needs = !S.ui.needs; S.ui.today = false; }, todayf: () => { S.ui.today = !S.ui.today; S.ui.needs = false; }, layout: d => { S.ui.view = d.v; S.ui['pg-table'] = 0; },
    clear: () => { Object.assign(S.ui, { needs: false, today: false, q: '' }); $('pipe-q').value = ''; },
    closedrawer: () => { const id = S.ui.open; go('pipeline'); requestAnimationFrame(() => document.querySelector(`[data-k="${id}"] .hit`)?.focus({ preventScroll: true })); },
    editrow: d => openModal({ kind: 'editrow', list: d.id, id: d.v }), addfact: () => { openModal({ kind: 'editrow', list: 'facts', id: 'new' }); $('el').focus(); },
    setpref: d => { S.profile.prefs.find(x => x.id === d.id).value = d.v; closeModal(); toast('Saved'); },
    del: d => { closeModal(); const list = S.profile[d.id], n = list.findIndex(x => x.id === d.v), [x] = list.splice(n, 1); toast(`${x.name || x.label || x.title || 'Entry'} deleted`, () => list.splice(n, 0, x)); },
    setdef: d => { S.profile.docs.forEach(x => { x.isDefault = x.id === d.id; }); toast('Default résumé updated'); },
    settle: d => { closeModal(); const f = S.profile.facts.find(x => x.id === d.id), n = settleFact(f, d.v); toast(`${f.label} set to ${d.v}${n ? `, and used on ${plural(n, 'waiting application')}` : ''}`); },

    demo: () => { S.setup = null; S.seen = true; loading(); go('activity'); }, replay: () => { closeModal(); S.setup = newSetup(); },
    snext: () => { const x = S.setup;
      // Continue never waits: with no résumé it carries on with the sample one
      if (x.step === 1) { if (!x.file) readResume('resume_product_2026.pdf', '184 KB', ''); if (x.reading) finishRead(x); x.max = 1; }
      x.step++; requestAnimationFrame(() => { render(); document.querySelector('.step')?.focus({ preventScroll: true }); }); },
    sback: () => { S.setup.step--; }, sgo: d => { S.setup.step = +d.v; },
    'sample-res': () => readResume('resume_product_2026.pdf', '184 KB', ''),
    sgap: d => { const g = S.setup.gaps; g[d.id] = g[d.id] === d.v ? '' : d.v; },
    srole: d => flip(S.setup.roles, d.v), splace: d => flip(S.setup.places, d.v), smode: d => { S.setup.mode = d.v; }, sjob: d => { S.setup.off[d.v] = !S.setup.off[d.v]; },
    sdone: () => {
      const x = S.setup, n = fresh(x), pick = setupMatches(x).filter(m => !x.off[m.company]); n.ui = {}; S = n; n.agent.since = Date.now();
      pick.forEach((m, i) => S.jobs.push(makeJob({ ...m, updatedAt: Date.now() + i, timeline: [{ t: Date.now(), text: `Found by the agent, ${m.score}% match` }] })));
      log(`Found 18 roles and lined up ${pick.length}`, { kind: 'find' }); go('activity'); savePicks();
    },

    formats: () => { closeModal(true); FX.save = ''; go('formats'); }, fback: () => go('profile'),
    fpick: (d, el) => { const p = picksOf(fmOwner()), i = p.indexOf(d.id); FX.note = '';
      if (i >= 0 && p.length === 1) { FX.note = 'Keep at least one. Pick another first.'; if (el) M.shake(el); return; }
      i < 0 ? p.push(d.id) : p.splice(i, 1); if (!S.setup) savePicks(500); },
    fview: d => { FX.note = ''; openModal({ kind: 'format', id: d.id, ids: fmShown().map(f => f.id) }); },
    fstep: d => { FX.note = ''; const n = modal.ids.length; modal.id = modal.ids[(modal.ids.indexOf(modal.id) + +d.v + n) % n]; $('modal').querySelector('.body').scrollTop = 0; },
    ffil: d => { const f = FX.fil, v = /^\d/.test(d.v) ? +d.v : d.v === 'true'; FX.note = ''; f[d.id] === v ? delete f[d.id] : f[d.id] = v; toTop(); },
    fsafe: () => { FX.note = ''; FX.fil = { columns: 1, photo: false }; toTop(); }, fclear: () => { FX.fil = {}; toTop(); },
    fretry: () => { FX.load = ''; }, fsave: () => savePicks(),
    fimg: d => { FX.tries[d.id] = (FX.tries[d.id] || 0) + 1; delete FX.img[d.id]; FX.bad = FX.bad?.filter(x => x !== d.id); FX.seen.add(d.id); },
    photodel: async () => { const o = fmOwner(); FX.photo = 'del'; FX.perr = ''; try { await API.deletePhoto(); o.photo = ''; } catch { FX.perr = 'Your photo wasn’t removed. Try again.'; FX.retry = null; } FX.photo = ''; render(); },
    photoagain: () => { if (FX.retry instanceof Blob) takePhoto(FX.retry); else FX.perr = ''; },
  };

  /* Résumé formats: load the list once, load each picture as it nears the screen, save quietly */
  const toTop = () => requestAnimationFrame(() => document.querySelectorAll('.fscroll,.fpage,.fstep .sbody').forEach(e => { e.scrollTop = 0; }));
  let near = null, nearRoot = null, pickTimer = 0;
  async function loadFormats() {
    FX.load = 'busy'; const own = fmOwner();
    try { const [list, photo] = await Promise.all([API.formats(), API.photo().catch(() => null)]); if (FX.load !== 'busy') return; FX.list = list; FX.load = 'ok'; if (photo !== null) own.photo = photo; } catch { FX.load = 'err'; }
    render();
  }
  function formatsOn() {
    if (!FX.load) { loadFormats(); return requestAnimationFrame(render); }
    const box = document.querySelector('.fscroll'), root = box && (getComputedStyle(box).overflowY === 'auto' ? box : box.closest('.sbody,.fpage'));
    if (root !== nearRoot) { near?.disconnect(); nearRoot = root; near = root && new IntersectionObserver(es => { let n = 0; for (const e of es) if (e.isIntersecting) { FX.seen.add(e.target.dataset.fmid); near.unobserve(e.target); n++; } if (n) render(); }, { root, rootMargin: '240px 0px' }); }
    if (near) for (const e of box.querySelectorAll('[data-fmid]')) if (!FX.seen.has(e.dataset.fmid)) near.observe(e);
  }
  for (const [ev, st] of [['load', 'ok'], ['error', 'err']]) document.addEventListener(ev, e => { const id = e.target.dataset?.fm; if (id && FX.img[id] !== st) { FX.img[id] = st; requestAnimationFrame(render); } }, true);
  function savePicks(ms = 0) {
    if (review) return; clearTimeout(pickTimer); FX.save = 'busy';
    pickTimer = setTimeout(async () => { const mine = ++savePicks.n, { formats, photo, ...profile } = S.profile;
      let ok = true; try { await API.saveProfile({ profile, autoSubmit: !reviewing(), formats: picksOf(S.profile) }); } catch { ok = false; }
      if (mine === savePicks.n) { FX.save = ok ? 'ok' : 'err'; render(); } }, ms);
  }
  savePicks.n = 0;
  async function takePhoto(file) {
    const o = fmOwner(); FX.photo = 'put'; FX.perr = ''; FX.retry = null; render(); let b;
    try { b = await shrinkPhoto(file); } catch { FX.perr = 'That picture couldn’t be opened. Try a JPEG or PNG.'; }
    if (b) try { await API.putPhoto(b); o.photo = await API.dataUrl(b); } catch { FX.perr = 'Your photo wasn’t saved.'; FX.retry = file; }
    FX.photo = ''; render();
  }

  const SUBMIT = {
    paste: () => {
      const r = readUrl($('job-url').value); S.ui.url = $('job-url').value; modal.bad = false;
      if (r.error) Object.assign(modal, { bad: true, html: esc(r.error) });
      else if (r.dup) Object.assign(modal, { bad: true, html: `You’re already tracking ${esc(r.dup.role)} at ${esc(r.dup.company)}. <a href="#app-${r.dup.id}">Open it</a>` });
      else { const over = quotaLeft() <= 0, j = addPasted(r, over); closeModal(); S.ui.stage = 'applying'; toast(over ? `${j.company} added on top of today’s limit` : `${j.company} is up next`); }
    },
    decide: d => {
      const k = d.id, x = decisions().find(q => q.key === k), at = place(k); let v = $('ans-' + k).value.trim();
      if (!v) { const o = [...document.querySelectorAll('.item .opt b')]; v = x.i.draft || (x.i.conflict ? o.at(-1) : o[0])?.textContent || 'Yes, happy to discuss'; } // mock-up: a blank answer takes the suggestion
      const back = snap(), keep = $('save-' + k).checked; x.items.forEach(({ j, i }, n) => answerIssue(j, i, v, keep && !n));
      const freed = x.items.filter(({ j }) => !openIssues(j).length).length; stay(0, at);
      toast(freed ? (alive() ? `${freed > 1 ? plural(freed, 'application') : x.items.find(({ j }) => !openIssues(j).length).j.company} moving again` : 'Saved. It continues when you resume the agent') : `Saved for ${decWho(x).replace('&amp;', '&')}`, back);
    },
    chat: () => { send($('chat-in').value); return false; },
    add: () => {
      const t = $('note').value.trim(); if (!t) return false; let u;
      if (/^(https?:\/\/|www\.)\S+$/i.test(t)) { try { u = new URL(/^h/i.test(t) ? t : 'https://' + t); } catch { S.ui.added = 'That link doesn’t look right'; return; } S.profile.links.push({ id: uid(), label: u.hostname.replace(/^www\./, ''), url: u.href }); S.ui.xt = 'links'; S.ui.added = 'Link saved'; }
      else { const n = S.profile.sources.filter(s => s.kind === 'paste').length + 1; addSource({ name: 'Pasted note ' + n, kind: 'paste', text: t }); }
      $('note').value = ''; delete S.drafts.note;
    },
    gaps: () => { let n = 0, freed = 0; for (const e of [...document.querySelectorAll('[data-gap]')]) { const v = e.value.trim(), l = e.dataset.gap; if (!v) continue; S.profile.facts.push({ id: uid(), label: l, value: v, src: 'you' }); freed += useFact(l, v); n++; } closeModal(); if (n) toast(`${plural(n, 'answer')} saved${freed ? `, and ${plural(freed, 'waiting question')} answered` : ''}`); },
    code: d => { ACT.clearstep(d); },
    saverow: d => {
      const v = $('ev').value.trim(), l = $('el')?.value.trim(); if (!v || l === '') return false;
      if (d.v === 'new') { if (d.id === 'answers') S.profile.answers.unshift({ id: uid(), title: l, text: v, src: 'you' }); else { S.profile.facts.unshift({ id: uid(), label: l, value: v, src: 'you' }); useFact(l, v); } closeModal(); toast(d.id === 'answers' ? 'Answer saved' : 'Fact added'); return; }
      const x = S.profile[d.id].find(r => r.id === d.v);
      if (d.id === 'links') { let u; try { u = new URL(/^[a-z]+:/i.test(v) ? v : 'https://' + v); } catch {} if (!u || !/^https?:$/.test(u.protocol)) { toast('Enter a full web address'); return false; } x.url = u.href; x.label = l; }
      else if (d.id === 'answers') { x.title = l; x.text = v; }
      else { if (l) x.label = l; if (d.id === 'facts') { const c = !!x.alt; x.src = 'you'; if (c) settleFact(x, v); } x.value = v; }
      closeModal(); toast('Saved');
    },
  };

  function addSource(s) {
    const x = { id: uid(), state: 'busy', result: '', t: Date.now(), ...s }; S.profile.sources.push(x);
    setTimeout(() => { finishSource(x.id); touch(); }, 1400); return x;
  }
  function finishSource(id) {
    const x = S.profile.sources.find(s => s.id === id); if (!x || x.state !== 'busy') return;
    if (x.unreadable) { x.state = 'failed'; x.result = 'This file type can’t be read'; return; }
    x.state = 'ready'; x.result = x.text ? extract(x.text, x.id) : 'Stored as a document'; S.ui.added = `${x.name}: ${x.result.toLowerCase()}`; setTimeout(() => { S.ui.added = ''; touch(); }, 8000);
  }
  async function takeResume(f) { if (!/\.(pdf|docx?|txt|md)$/i.test(f.name)) return toast('Choose a PDF, Word or text file'); readResume(f.name, Math.max(1, Math.round(f.size / 1024)) + ' KB', /\.(txt|md)$/i.test(f.name) ? (await f.text()).slice(0, 20000) : ''); }
  async function takeFiles(files) {
    if (S.setup) return files[0] && takeResume(files[0]);
    for (const f of files) {
      const ok = /\.(pdf|docx?|txt|md|rtf)$/i.test(f.name), plain = /\.(txt|md)$/i.test(f.name), text = plain ? (await f.text()).slice(0, 40000) : '';
      addSource({ name: f.name, kind: 'file', text, unreadable: !ok });
      if (ok) S.profile.docs.push({ id: uid(), name: f.name, type: /res|cv/i.test(f.name) || !plain ? 'Résumé or document' : 'Notes', size: f.size > 1e6 ? (f.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB', isDefault: false, t: Date.now(), text });
    }
    render();
  }

  document.addEventListener('click', e => {
    if (S.ui.logs && !e.target.closest('.logs,#review')) { S.ui.logs = false; touch(); }
    if (review && modal && !$('modal').matches(':modal') && !e.target.closest('#modal,#review')) { e.preventDefault(); return closeModal(); }
    const el = e.target.closest('[data-act]'); if (!el) { const a = e.target.closest('a[href^="#"]'); if (a) M.click(a); return; } if (el.disabled) return; M.click(el);
    if (el.nodeName === 'A') e.preventDefault();
    if (S.hold && RELEASE.has(el.dataset.act)) S.hold = false;
    if (ACT[el.dataset.act]) { ACT[el.dataset.act](el.dataset, el); render(); }
  });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.submit !== 'chat') S.hold = false; const f = e.target; if (SUBMIT[f.dataset.submit]?.(f.dataset) !== false) render(); });
  document.addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.draft) { S.drafts[d.draft] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (d.other) { $(d.other).checked = true; S.drafts[d.draft + '-pick'] = 'c'; } save(); }
    if (d.ui) { S.ui[d.ui] = e.target.value; if (d.ui === 'q') S.ui['pg-table'] = 0; render(); }
    if (d.draft === 'note') { S.ui.added = ''; render(); }
    if (d.due) { const j = job(d.due), t = new Date(e.target.value).getTime(); j.dueAt = t || null; touch(); }
    if (d.note) { job(d.note).note = e.target.value; touch(); }
    if (d.sfact) { const f = S.setup.facts[+d.sfact]; f.value = e.target.value; f.edited = true; if (/^name$/i.test(f.label)) S.setup.name = f.value || 'there'; render(); }
    if (d.srange) { S.setup[d.srange] = +e.target.value; render(); }
    if (e.target.id === 'sfile' && e.target.files[0]) takeResume(e.target.files[0]);
    if (e.target.id === 'pfile' && e.target.files[0]) { takePhoto(e.target.files[0]); e.target.value = ''; }
    if (e.target.id === 'files') { takeFiles([...e.target.files]); e.target.value = ''; }
  });
  for (const t of ['dragover', 'dragleave', 'drop']) document.addEventListener(t, e => {
    const z = e.target.closest?.('[data-drop]'); if (t !== 'dragleave') e.preventDefault(); if (!z) return;
    z.classList.toggle('over', t === 'dragover'); if (t === 'drop') takeFiles([...e.dataTransfer.files]);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && M.cancelDrag()) return;
    if (modal?.kind === 'format' && /^Arrow(Left|Right)$/.test(e.key)) { ACT.fstep({ v: e.key === 'ArrowLeft' ? -1 : 1 }); return render(); }
    if (e.key === 'Escape' && modal && !$('modal').matches(':modal')) return closeModal();
    if (e.key === 'Escape' && !modal) { if (S.ui.chat && e.target.closest?.('#chat')) { ACT.chat(); render(); document.querySelector('.agentbtn').focus(); } else if (S.ui.open) ACT.closedrawer(); }
    if (route === 'attention' && !S.setup && !modal && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,textarea,select,#chat')) {
      const k = e.key.toLowerCase(), b = k === 'j' ? document.querySelectorAll('.side-acts .btn')[1] : k === 'k' ? document.querySelector('.side-acts .btn') : /^[1-3]$/.test(k) ? document.querySelectorAll('.item .opt')[k - 1] : null;
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
    if (e.key === 'Enter' && !e.isComposing && ((e.target.id === 'chat-in' && !e.shiftKey) || (e.target.closest?.('[data-submit=decide]') && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); e.target.form.requestSubmit(); }
  });
  addEventListener('hashchange', readRoute);
function start(data) {
    S = data?.S || null;
    if (!S) try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (S?.v !== 4) { const seen = S?.v > 1 && !S.setup; S = seed(); if (!seen) S.setup = newSetup(); }   // older saves get the fuller sample data
    S.ui = S.ui || {}; S.ui.typing = S.ui.load = false; if (S.setup?.reading) { S.setup.reading = 0; S.setup.file = ''; }
    const gap = Date.now() - S.savedAt;                       // opened on a later day: slide the sample timeline forward
    if (!isToday(S.savedAt)) (function shift(o) { for (const k in o) { if (typeof o[k] === 'number' && o[k] > 1e12) o[k] += gap; else if (o[k] && typeof o[k] === 'object') shift(o[k]); } })(S);
    S.profile.sources.forEach(s => finishSource(s.id));
    readRoute();
    setInterval(() => { if (S.setup) return; if (!S.hold) tick(); if (dirty) render(); }, 1000);
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ S: review ? review.base : S }));
  hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
