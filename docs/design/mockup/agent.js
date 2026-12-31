// The simulated agent: state, clock and every state change. Swap this file for API calls.
let S = null;
let dirty = true;
const touch = () => { dirty = true; };
const uid = () => Math.random().toString(36).slice(2, 9);

const job = id => S.jobs.find(j => j.id === id);
const openIssues = j => j.issues.filter(i => i.state === 'open');
const isActive = j => j.stage === 'applying' && !openIssues(j).length && !j.interrupted;
const activeJobs = () => S.jobs.filter(isActive);
const waitingJobs = () => S.jobs.filter(j => j.stage === 'applying' && openIssues(j).length).sort((a, b) => b.stoppedAt - a.stoppedAt);
const allIssues = () => waitingJobs().flatMap(openIssues);
// One decision can release several applications: the same missing fact, or one signed-out job site.
const dkey = i => i.portal ? 'site-' + i.portal : i.type === 'question' && i.fact ? 'fact-' + slug(i.fact) : i.id;
function decisions() {
  const m = new Map();
  for (const j of waitingJobs()) for (const i of openIssues(j)) { const k = dkey(i); if (!m.has(k)) m.set(k, { key: k, type: i.type, i, items: [] }); m.get(k).items.push({ j, i }); }
  for (const d of m.values()) { d.closes = Math.min(...d.items.map(x => x.j.closes || Infinity)); d.later = d.items.every(x => x.j.later); }
  return [...m.values()].sort((a, b) => a.later - b.later || urgent(b.closes) - urgent(a.closes) || (urgent(a.closes) && a.closes - b.closes) || b.items.length - a.items.length || b.items[0].j.stoppedAt - a.items[0].j.stoppedAt);
}
const urgent = t => Number.isFinite(t) && t > 0 && dayGap(t) <= 1;   // today or tomorrow
// Rough effort, so the page can say how long clearing everything takes
const minutes = ds => Math.max(1, Math.round(ds.reduce((n, { i }) => n + (i.type === 'review' ? 1 : i.type === 'manual' ? ({ captcha: .5, unconfirmed: .5 }[i.kind] || 1) : i.quick || i.conflict ? .5 : 3), 0)));
const upcoming = () => S.jobs.filter(j => j.dueAt && j.dueAt > Date.now() - DAY && (['reply', 'interview'].includes(j.stage) || j.outcome === 'Offer')).sort((a, b) => a.dueAt - b.dueAt);
const COMMON = ['Notice period', 'Expected salary', 'Current salary', 'Relocation', 'Work authorisation', 'On-call', 'Office attendance', 'Reason for leaving'];
const missing = () => COMMON.filter(l => !factByLabel(l));
// Why the agent thinks a job fits, in plain words, checked against the saved profile
function fitFor(j) {
  if (!j.score) return null;
  const yes = [], no = [], fact = l => { const f = factByLabel(l); return f && !f.alt ? f.value : ''; }, h = hash(j.id), min = parseInt(pref('Minimum salary').replace(/\D/g, ''), 10) || 0, top = parseInt((j.pay.match(/to (\d+)/) || [])[1], 10), low = parseInt((j.pay.match(/\d+/) || [])[0], 10);
  const yrs = fact('Experience'), stack = fact('Main stack');
  if (yrs) yes.push(`Asks for 4+ years. You have ${yrs}`);
  if (/typescript/i.test(stack)) yes.push('TypeScript is in your main stack');
  const place = /bengaluru/i.test(j.place) ? 'Bengaluru' : 'Remote'; (pref('Locations').toLowerCase().includes(place.toLowerCase()) || /any/i.test(pref('Locations')) ? yes : no).push(place === 'Remote' ? 'Remote in India' : `${j.place.split(', ').reverse().join(', ').toLowerCase().replace(/^b/, 'B')}`);
  if (!j.pay) no.push('Pay isn’t listed'); else if (min && low < min) (top >= min ? yes : no).push(top >= min ? `Pay can reach your ₹${min} lakh minimum` : `Pay tops out below your ₹${min} lakh minimum`); else yes.push('Pay is above your minimum');
  const asks = ['Wants more SQL than your profile shows', 'Asks for people management experience', 'Prefers a background in the same industry', 'Mentions testing tools you haven’t listed'], want = j.score >= 90 ? 1 : j.score >= 78 ? 2 : 3;
  for (let n = 0; no.length < want; n++) no.push(asks[(h + n) % asks.length]);
  return { yes, no };
}
const queued = () => S.jobs.filter(j => j.stage === 'queued').sort((x, y) => y.pasted - x.pasted || x.updatedAt - y.updatedAt);
const finished = () => S.jobs.filter(j => ['final', 'closed'].includes(j.stage)).sort((a, b) => b.updatedAt - a.updatedAt);
const checkins = () => S.jobs.filter(j => j.stage === 'applied' && Date.now() - Math.max(j.submittedAt, j.asked) > 5 * DAY).sort((a, b) => a.submittedAt - b.submittedAt);
const reviewing = () => pref('Before submitting') === REVIEW;
const isToday = t => t && new Date(t).toDateString() === new Date().toDateString();
const todayJobs = () => S.jobs.filter(j => isToday(j.submittedAt)).sort((a, b) => b.submittedAt - a.submittedAt);
const pref = label => S.profile.prefs.find(p => p.label === label)?.value || '';
const limit = () => Math.max(1, parseInt(pref('Daily submission limit'), 10) || 25);
const quotaLeft = () => limit() - todayJobs().length - activeJobs().length;
const defaultDoc = () => S.profile.docs.find(d => d.isDefault);
const factByLabel = l => S.profile.facts.find(f => f.label.toLowerCase() === l.toLowerCase());
const srcName = id => S.profile.sources.find(s => s.id === id)?.name || (id === 'you' ? 'Entered by you' : id);
const isExcluded = c => pref('Excluded companies').toLowerCase().split(/[,;]/).map(s => s.trim()).filter(s => s && s !== 'none').includes(c.toLowerCase());

function log(text, o = {}) { S.events.unshift({ t: Date.now(), text, ...o }); S.events.length = Math.min(S.events.length, 200); touch(); }
function mark(j, text, kind) { j.timeline.push({ t: Date.now(), text, kind }); j.updatedAt = Date.now(); touch(); }
function say(msg) { S.agent.msg = msg; S.agent.msgAt = Date.now(); touch(); }

function setStatus(st) { if (S.agent.status !== st) { S.agent.status = st; S.agent.since = Date.now(); touch(); } }
function wake() { if (S.agent.status === 'sleeping') setStatus('running'); }
function nextSlot() { return Math.ceil((Date.now() + 5 * MIN) / (30 * MIN)) * 30 * MIN; }

/* Controls */
function pause() { S.agent.once = false; setStatus('paused'); say('Paused at ' + clock(Date.now())); log('You paused the agent', { kind: 'you' }); }
function resume() {
  const was = S.agent.status;
  S.jobs.filter(j => j.interrupted).forEach(j => { j.interrupted = false; mark(j, 'Resumed'); });
  setStatus('running'); say('Resumed at ' + clock(Date.now()));
  log(was === 'stopped' ? 'You restarted the agent' : 'You resumed the agent', { kind: 'you' });
}
function runOnce() {
  const st = S.agent.status;
  if (st === 'running') return say('A run is already in progress');
  if (st === 'stopping' || st === 'stopped') return say('Stopped. Resume the agent before starting a run');
  if (st === 'blocked') return say('Can’t start until the block is cleared');
  S.agent.once = st === 'paused';
  setStatus('running'); say('Run started at ' + clock(Date.now())); discover();
}
function stopAll() {
  if (['stopping', 'stopped'].includes(S.agent.status)) return;
  S.agent.once = false; S.agent.stopAt = Date.now() + 2500; setStatus('stopping'); say('Waiting for confirmation');
}
function discover() {
  const take = S.reserve.filter(r => !isExcluded(r[0])).slice(0, 2);
  S.reserve = S.reserve.filter(r => !take.includes(r));
  const found = 6 + Math.floor(Math.random() * 12);
  take.forEach(([company, role, score, script]) => S.jobs.push(makeJob({ company, role, score, script: script ? JSON.parse(JSON.stringify(script)) : null, updatedAt: Date.now(),
    timeline: [{ t: Date.now(), text: `Found by the agent, ${score}% match` }] })));
  log(take.length ? `Found ${found} roles and lined up ${take.length}` : `Found ${found} roles, none matched your preferences`, { kind: 'find' });
}

/* Clock */
const STEP_SECONDS = 8;
function tick() {
  const a = S.agent, now = Date.now();
  if (a.status === 'stopping' && now >= a.stopAt) {
    activeJobs().forEach(j => { j.interrupted = true; mark(j, 'Interrupted by Stop all', 'stop'); });
    setStatus('stopped'); say('Confirmed at ' + clock(now)); log('Agent stopped. Applications in progress are on hold', { kind: 'stop' });
  }
  if (!defaultDoc() && ['running', 'sleeping'].includes(a.status)) { setStatus('blocked'); say(''); log('Agent blocked: no default résumé is set', { kind: 'stop' }); }
  if (defaultDoc() && a.status === 'blocked') { setStatus('running'); say('Block cleared'); }
  if (a.status === 'sleeping' && now >= a.nextRun) { setStatus('running'); discover(); }
  if (a.status !== 'running') return;

  for (const j of activeJobs()) advance(j);
  if (activeJobs().length < 2) {
    const next = queued().find(j => (quotaLeft() > 0 || j.over) && S.sites[j.via] === 'on');
    if (next) startJob(next);
  }
  if (!activeJobs().length) {
    if (a.once) { a.once = false; setStatus('paused'); say('Run finished at ' + clock(now)); }
    else {
      a.nextRun = todayJobs().length >= limit() ? new Date().setHours(24, 0, 0, 0) + 8 * HOUR : nextSlot();
      setStatus('sleeping'); say(''); log('Run finished. The agent is sleeping until the next run', { kind: 'find' });
    }
  }
}
function startJob(j) {
  j.stage = 'applying'; j.step = 0; j.prog = 0; j.resume = defaultDoc().name;
  mark(j, 'Started applying'); log(`Started applying for ${j.role} at ${j.company}`, { job: j.id, kind: 'go' });
}
function advance(j) {
  if (++j.prog < STEP_SECONDS) return;
  j.prog = 0;
  const s = j.script;
  if (s && s.step === j.step) { j.script = null; if (scripted(j, s)) return; }
  if (j.step >= 5 && reviewing() && !j.approved) return scripted(j, { issue: { type: 'review', title: 'Ready to submit', detail: 'Everything is filled in. Check it, then send it.' } });
  if (j.step >= 5) return submit(j, false);
  j.step++; j.updatedAt = Date.now(); touch();
  if (j.step === 3) mark(j, 'Résumé uploaded');
}
function scripted(j, s) {
  const i = s.issue;
  if (i.type === 'question') {
    const known = i.fact && factByLabel(i.fact);
    if (known && !known.alt) { j.answers.push({ q: i.q, a: known.value, src: 'Saved fact' }); return false; }
  }
  j.issues.push({ id: j.id + '-' + (j.issues.length + 1), state: 'open', cleared: false, ...i });
  j.stoppedAt = Date.now();
  mark(j, i.type === 'review' ? 'Filled in, waiting for your OK' : i.type === 'question' ? 'Stopped: 1 question needs you' : 'Stopped: ' + i.title.toLowerCase(), 'stop');
  log(i.type === 'review' ? `${j.company} is filled in and waiting for your OK` : i.type === 'question' ? `${j.company} asked a question your profile doesn’t cover` : `${j.company} application stopped: ${i.title.toLowerCase()}`, { job: j.id, kind: i.type === 'question' ? 'ask' : 'stop', issue: j.issues[j.issues.length - 1].id });
  return true;
}
// What the agent writes on every form, taken from the saved profile
const standard = () => [['Years of professional experience', 'Experience'], ['Notice period', 'Notice period'], ['Expected salary', 'Expected salary'], ['Are you authorised to work in India?', 'Work authorisation']]
  .map(([q, l]) => ({ q, f: factByLabel(l) })).filter(x => x.f && !x.f.alt).map(({ q, f }) => ({ q, a: f.value, src: srcName(f.src) })).concat(S.profile.links.slice(0, 1).map(l => ({ q: 'Link to your portfolio', a: l.url, src: 'Saved link' })));
function submit(j, manual) {
  const now = Date.now();
  j.issues.forEach(i => { if (i.state === 'open') i.state = 'done'; });
  Object.assign(j, { stage: 'applied', step: 5, submittedAt: now, manual, interrupted: false, resume: j.resume || defaultDoc()?.name || null });
  if (!manual) { j.answers = standard().filter(s => !j.answers.some(a => a.q === s.q)).concat(j.answers); j.evidence = { t: now, ref: slug(j.company).slice(0, 2).toUpperCase() + '-' + (51000 + S.events.length * 7) }; }
  mark(j, manual ? 'You recorded this as submitted' : 'Submitted', 'done');
  log(manual ? `You recorded the ${j.company} application as submitted` : `Submitted ${j.role} application at ${j.company}`, { job: j.id, kind: 'done' });
}

/* Resolving items */
function continueJob(j, what = 'Resumed') {
  if (openIssues(j).length) return;
  j.stoppedAt = null; j.later = false; mark(j, what); wake();
  log(`${what} the ${j.company} application`, { job: j.id, kind: 'go' });
}
function answerIssue(j, i, value, save) {
  i.state = 'answered'; i.answer = value;
  j.answers = j.answers.filter(x => x.issue !== i.id).concat({ q: i.q, a: value, src: save ? 'You, saved for reuse' : 'You, this job only', issue: i.id });
  if (save) {
    if (i.fact) { const f = factByLabel(i.fact); if (f) { f.value = value; f.src = 'you'; delete f.alt; } else S.profile.facts.push({ id: uid(), label: i.fact, value, src: 'you' }); }
    else S.profile.answers.push({ id: uid(), title: i.saveAs || i.q, text: value, src: 'you' });
  }
  continueJob(j); touch();
}
function settleFact(f, value) {
  f.value = value; f.src = f.alt && f.alt.value === value ? f.alt.src : f.src; delete f.alt;
  let n = 0;
  for (const j of waitingJobs()) for (const i of openIssues(j)) if (i.conflict && i.fact === f.label) { answerIssue(j, i, value, false); j.answers[j.answers.length - 1].src = 'Saved fact'; n++; }
  touch(); return n;
}
// A fact added by hand also answers anything already waiting for it
function useFact(label, value) {
  let n = 0;
  for (const j of waitingJobs()) for (const i of openIssues(j)) if (i.type === 'question' && i.fact === label) { answerIssue(j, i, value, false); n++; }
  return n;
}
function skipJob(j, outcome) {
  const before = JSON.stringify(j);
  j.stage = 'closed'; j.outcome = outcome; j.interrupted = false;
  j.issues.forEach(i => { if (i.state === 'open') i.state = 'skipped'; });
  mark(j, outcome === 'Skipped' ? 'You skipped this application' : 'You marked the posting as closed');
  log(`${outcome === 'Skipped' ? 'Skipped' : 'Closed'} the ${j.company} application`, { job: j.id, kind: 'you' });
  return () => { for (const k of Object.keys(j)) delete j[k]; Object.assign(j, JSON.parse(before)); S.events.shift(); touch(); };
}
const MOVES_NAMES = { applied: 'Applied', reply: 'Reply / Assessment', interview: 'Interview', offer: 'Offer', rejected: 'Rejected' };
function moveStage(j, to) {
  j.stage = to === 'offer' || to === 'rejected' ? 'final' : to; j.asked = Date.now();
  if (j.dueAt) { j.dueAt = null; j.note = ''; }       // the old date belonged to the old stage
  j.outcome = to === 'offer' ? 'Offer' : to === 'rejected' ? 'Rejected' : null;
  mark(j, to === 'offer' ? 'You recorded an offer' : to === 'rejected' ? 'You recorded a rejection' : 'You moved this to ' + MOVES_NAMES[to]);
}

/* Pasted links */
function normUrl(u) { const x = new URL(u); return x.host.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '').toLowerCase() + (x.searchParams.get('gh_jid') || x.searchParams.get('id') || ''); }
function readUrl(raw) {
  let t = raw.trim(); if (!t) return { error: 'Paste the link to a job posting first.' };
  if (!/^[a-z]+:\/\//i.test(t)) t = 'https://' + t;
  let u; try { u = new URL(t); } catch { return { error: 'That doesn’t look like a web address. Copy the full link from the posting.' }; }
  if (!/^https?:$/.test(u.protocol) || !/\.[a-z]{2,}$/i.test(u.hostname)) return { error: 'That doesn’t look like a web address. Copy the full link from the posting.' };
  if (u.pathname.length < 2 && !u.search) return { error: 'That link goes to a home page. Paste the link to one specific posting.' };
  const dup = S.jobs.find(j => { try { return normUrl(j.url) === normUrl(u.href); } catch { return false; } });
  if (dup) return { dup };
  const title = s => decodeURIComponent(s).replace(/[-_+]+/g, ' ').trim().replace(/\b[a-z]/g, c => c.toUpperCase());
  const parts = u.pathname.split('/').filter(Boolean);
  const via = Object.keys(SITES).find(k => k !== 'direct' && u.hostname.includes(k)) || 'direct';
  const board = via !== 'direct' || /(greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com)$/.test(u.hostname);
  let company, role;
  try {
    company = via !== 'direct' ? SITES[via].name + ' posting' : board && parts[0] ? title(parts[0]) : title(u.hostname.replace(/^(www|jobs|careers|boards|apply)\./, '').split('.')[0]);
    const last = [...parts].reverse().find(p => /[a-z]{3,}/i.test(p) && !/^[0-9a-f-]{20,}$/i.test(p) && !/^(jobs?|careers?|apply|positions?|openings?|view)$/i.test(p) && title(p) !== company);
    role = last ? title(last.replace(/[-_]?\d{4,}$/, '')) : 'Role from pasted link';
  } catch { return { error: 'That link has characters the agent can’t read. Copy it again from the posting.' }; }
  return { url: u.href, company, role, via };
}
function addPasted(r, over) {
  let id = slug(r.company) || 'job'; const base = id; for (let n = 2; job(id); n++) id = base + '-' + n;
  const j = makeJob({ ...r, id, place: 'From your link', pay: '', real: !/\.example$/.test(new URL(r.url).hostname), pasted: true, over, updatedAt: Date.now(), timeline: [{ t: Date.now(), text: 'Added from your link' }],
    script: { step: 4, issue: { type: 'question', q: 'Are you comfortable joining an on-call rotation?', why: 'Required, and nothing in your profile covers on-call work.', draft: '', quick: ['Yes, happy to join one', 'Yes, with a few days’ notice', 'No'], fact: 'On-call' } } });
  j.desc = ['The agent saves the full job description here when it reads the posting.'];
  S.jobs.push(j); log(`Added ${j.role} at ${j.company} from your link`, { job: j.id, kind: 'you' }); wake(); return j;
}

/* Profile text: "Label: value" lines become facts, longer paragraphs become reusable answers */
function extract(text, srcId) {
  let facts = 0, answers = 0, clash = 0;
  for (const block of text.split(/\n\s*\n/)) {
    const rest = [];
    for (const line of block.split('\n')) {
      const m = line.match(/^\s*[-•*]?\s*([A-Za-zÀ-ÿ][^:·\n]{1,38}?)\s*[:·]\s*(\S.{0,118})$/);
      if (!m || /^https?$/i.test(m[1])) { if (line.trim()) rest.push(line.trim()); continue; }
      const old = factByLabel(m[1]), value = m[2].trim();
      if (!old) { S.profile.facts.push({ id: uid(), label: m[1], value, src: srcId }); facts++; }
      else if (old.value.toLowerCase() !== value.toLowerCase()) { old.alt = { value, src: srcId }; clash++; }
    }
    const para = rest.join(' ');
    if (para.length > 24) { S.profile.answers.push({ id: uid(), title: para.split(/\s+/).slice(0, 6).join(' ').replace(/[.,;:]$/, ''), text: para, src: srcId }); answers++; }
  }
  const n = (c, w) => c ? `${c} ${w}${c > 1 ? 's' : ''}` : '';
  const added = [n(facts, 'fact'), n(answers, 'answer')].filter(Boolean).join(' and ');
  return [added && 'Added ' + added, clash && `${n(clash, 'conflict')} to check`].filter(Boolean).join('. ') || 'Nothing new found';
}

/* Formatting */
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const when = t => isToday(t) ? clock(t) : new Date(t).toDateString() === new Date(Date.now() - DAY).toDateString() ? 'Yesterday' : new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' });
const dayGap = t => Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY);
const soon = (t, time) => { const n = dayGap(t), d = n < -1 ? `${-n} days ago` : n === -1 ? 'yesterday' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 7 ? new Date(t).toLocaleDateString([], { weekday: 'long' }) : new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' }); return time ? `${d}, ${clock(t)}` : d; };
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const dueName = j => j.note || { reply: 'Reply due', interview: 'Interview' }[j.stage] || 'Answer the offer';
const whenFull = t => (isToday(t) ? 'Today' : when(t)) + ', ' + clock(t);
