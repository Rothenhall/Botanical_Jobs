// The agent's side of the chat. Answers come from the saved state by simple matching; swap reply() for the real agent.
const chatRow = (j, t) => `<a class="crow" href="#app-${j.id}">${thumb(j)}<span><b>${esc(j.company)}</b>${t || esc(j.role)}</span></a>`;
const askBtn = q => `<button type="button" class="sug" data-act="ask" data-v="${esc(q)}">${esc(q)}</button>`;
const sentJobs = () => S.jobs.filter(j => j.submittedAt).sort((a, b) => b.submittedAt - a.submittedAt);
const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;

function chatContext(route) {
  const j = route === 'pipeline' && S.ui.open && job(S.ui.open), d = route === 'attention' && current();
  if (j) return { see: `${esc(j.company)} application`, ask: [['reply', 'interview'].includes(j.stage) ? `Help me prepare for ${j.company}` : j.submittedAt ? `What did you send ${j.company}?` : `What’s happening with ${j.company}?`, `Why did you pick ${j.company}?`] };
  if (d) return { see: decTitle(d), ask: d.type === 'question' ? ['What would you put here?', 'Why did you stop?'] : ['Why did you stop?', 'What should I clear first?'] };
  if (route === 'pipeline') return { see: 'Pipeline', ask: ['Why am I getting rejected?', 'Which job site works best?'] };
  if (route === 'profile') return { see: 'Your profile', ask: ['What do you know about me?', 'What’s missing from my profile?'] };
  return { see: 'Live Activity', ask: ['What’s coming up this week?', 'What was the last one you sent?', 'Where can I improve?'] };
}
function chatHtml(route) {
  const c = chatContext(route), busy = S.agent.status === 'running', msgs = S.chat;
  return `<header><i class="ring${busy ? ' on' : ''}"></i><div><h2>Your agent</h2><p class="${S.ui.typing ? 'sheen' : ''}">${S.ui.typing ? 'Thinking' : STATUS[S.agent.status]}</p></div>${msgs.length ? btn('', 'clearchat', { icon: 'trash', cls: 'icon', aria: 'Clear the chat' }) : ''}${btn('', 'chat', { icon: 'close', cls: 'icon', aria: 'Close the chat' })}</header>
  <div class="thread" id="thread" role="log" tabindex="0" aria-label="Conversation">${msgs.length ? msgs.map(m => `<div class="msg ${m.who}" data-k="${m.id}">${m.html}</div>`).join('') : `<div class="hello" data-k="hello"><i class="ring big"></i><h3>Ask me anything, ${esc(S.name)}</h3><p>What I’ve sent, what I know about you, or what I’d write on a form. Paste a job link and I’ll apply.</p></div>`}${S.ui.typing ? '<div class="msg bot dots" data-k="dots" aria-label="Thinking"><i></i><i></i><i></i></div>' : ''}</div>
  <div class="sugs">${c.ask.map(askBtn).join('')}</div>
  <form data-submit="chat"><p class="see">Looking at <b>${c.see}</b></p><div><textarea id="chat-in" rows="1" data-draft="chat" aria-label="Message the agent" placeholder=" ">${esc(S.drafts.chat || '')}</textarea>${cyc(['Ask, or paste a job link', ...c.ask, 'Remember my notice period is 30 days'])}<button class="btn primary icon" type="submit" aria-label="Send">${ic('send')}</button></div></form>`;
}

function reply(raw, route) {
  const t = raw.toLowerCase().replace(/[’']/g, ''), has = re => re.test(t), P = S.profile, p = (...x) => x.map(y => `<p>${y}</p>`).join('');
  const url = raw.match(/(https?:\/\/|www\.)\S+/i);
  if (url) {
    const r = readUrl(url[0]);
    if (r.error) return p(esc(r.error));
    if (r.dup) return p('I already have that one.') + chatRow(r.dup, stageName(r.dup));
    const j = addPasted(r, quotaLeft() <= 0); return p('On it. I’ll stop and ask if the form needs something I don’t know.') + chatRow(j);
  }
  if (has(/^(please )?(pause|hold)\b/)) { if (['running', 'sleeping'].includes(S.agent.status)) { pause(); return p('Paused. Nothing moves until you resume.') + btn('Resume', 'resume', { icon: 'play' }); } return p(`I’m already ${STATUS[S.agent.status].toLowerCase()}.`); }
  if (has(/^(please )?(resume|continue|start( again)?|carry on)\b/)) { if (['paused', 'stopped'].includes(S.agent.status)) { resume(); return p('Back to work.'); } return p(`I’m ${STATUS[S.agent.status].toLowerCase()} already.`); }
  const know = raw.match(/^\s*(?:please\s+)?(?:remember|note|save)(?: that)?\s+(?:my\s+)?(.{2,38}?)\s+(?:is|are|=|:)\s+(.{1,118})$/i) || raw.match(/^\s*([A-Za-z][A-Za-z ]{1,30}?)\s*:\s*(\S.{0,118})$/);
  if (know) {
    const label = know[1].trim().replace(/^./, c => c.toUpperCase()), value = know[2].trim().replace(/\.$/, ''), f = factByLabel(label);
    if (f) settleFact(Object.assign(f, { src: 'you' }), value); else P.facts.push({ id: uid(), label, value, src: 'you' });
    return p(`Saved. I’ll use this from now on.`) + `<dl><div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div></dl>`;
  }
  const j = S.jobs.find(x => { const w = x.company.toLowerCase(); return t.includes(w) || (w.split(' ')[0].length > 4 && new RegExp('\\b' + w.split(' ')[0] + '\\b').test(t)); }) || (route === 'pipeline' && S.ui.open && has(/\b(this|here|it)\b/) ? job(S.ui.open) : null);
  if (j) {
    if (has(/prepar|practi[sc]e|prep\b|interview with/)) { const [q, re] = LIKELY(j)[0], a = matchAns(re); return p(`${j.dueAt ? `${esc(dueName(j))} is ${soon(j.dueAt, true)}. ` : ''}Here’s one they’re likely to ask:`, `<b>${esc(q)}</b>`) + (a ? p('Your saved answer that fits:') + `<blockquote>${esc(a.text)}</blockquote>` + p('Say it out loud in under a minute: the problem, what you did, what changed.') : p('You have no saved answer for this yet.') + btn('Write an answer', 'addanswer', { v: q })) + chatRow(j, 'See the other questions'); }
    if (has(/pick|choose|match|why/) && !has(/reject|stop/)) { const f = fitFor(j); return f ? p(`${j.score}% match. What fits:`) + `<ul>${f.yes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` + p('What might not:') + `<ul>${f.no.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` + chatRow(j) : p('You added this one yourself, so I didn’t score it.') + chatRow(j); }
    if (has(/sen[dt]|resume|answer|submit|fill/) && j.submittedAt) return p(`I sent this to ${esc(j.company)} ${low(whenFull(j.submittedAt))}.`) + `<dl><div><dt>Résumé</dt><dd>${esc(j.resume)}</dd></div>${j.answers.slice(0, 4).map(a => `<div><dt>${esc(a.q)}</dt><dd>${esc(a.a)}</dd></div>`).join('')}</dl>` + chatRow(j, 'Open the full record');
    const o = openIssues(j)[0];
    if (o) return p(`${esc(j.company)} is waiting on you: ${esc(o.type === 'question' ? o.q : o.title)}`) + btn('Take me there', 'decide', { id: dkey(o) });
    return p(j.submittedAt ? `Sent ${low(whenFull(j.submittedAt))}. It’s in ${stageName(j)}${j.note ? `, with your note “${esc(j.note)}”` : ''}.` : `${stageName(j)}. ${j.stage === 'applying' ? `I’m at ${FULL[j.step].toLowerCase()}.` : ''}`) + chatRow(j);
  }
  if (has(/know about me|about me|my profile|who am i/) && !has(/missing|lack/)) return p(`I have ${plural(P.facts.length, 'fact')}, ${plural(P.answers.length, 'saved answer')} and ${plural(P.docs.length, 'document')}. These get used most:`) + `<dl>${P.facts.slice(0, 6).map(f => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}${f.alt ? ` or ${esc(f.alt.value)}` : ''}</dd></div>`).join('')}</dl>` + (P.facts.some(f => f.alt) ? p('Two sources disagree on one of these, so I ask before using it.') : '') + `<a class="btn" href="#profile">Open your profile</a>`;
  if (has(/missing|lack|gap/)) return gaps(p);
  if (has(/reject|improve|better|getting no|not getting/)) {
    const rej = S.jobs.filter(x => x.outcome === 'Rejected'), good = S.jobs.filter(x => x.stage === 'interview' || x.outcome === 'Offer');
    if (!rej.length) return p('You haven’t recorded a rejection yet, so there’s no pattern to read.') + gaps(p);
    const a = avg(rej.map(x => x.score)), b = avg(good.map(x => x.score));
    return p(`Going by what you’ve recorded, match score is the clearest difference. ${good.length ? `Interviews and offers averaged ${b}%. ` : ''}Rejections averaged ${a}%.`, `That’s only ${plural(rej.length + good.length, 'result')}, and employers rarely say why, so treat it as a hint.`) + (good.length ? `<div class="cmp"><p class="soft">Average match score</p><p>Interviews and offers<b>${b}%</b><i style="width:${b}%"></i></p><p>Rejections<b>${a}%</b><i class="lo" style="width:${a}%"></i></p></div>` : '') + btn('Open results', 'results') + askBtn('What’s missing from my profile?');
  }
  if (has(/site|portal|linkedin|indeed|naukri|works best|best response/)) {
    const all = sentJobs(), rows = Object.keys(SITES).map(k => { const x = all.filter(q => q.via === k), y = x.filter(q => ['reply', 'interview'].includes(q.stage) || q.outcome === 'Offer'); return { k, n: x.length, y: y.length }; }).filter(r => r.n).sort((a, b) => b.y / b.n - a.y / a.n);
    if (!rows.length) return p('Nothing has been sent yet, so I can’t compare them.');
    return p(`${SITES[rows[0].k].name} gets you the most replies for what I send.`) + `<dl>${rows.map(r => `<div><dt>${SITES[r.k].name}</dt><dd>${r.y} of ${r.n} replied</dd></div>`).join('')}</dl>`;
  }
  const d = route === 'attention' && current();
  if (d && has(/here|this|put|why did you stop/)) {
    if (has(/why/)) return p(esc(d.i.why || d.i.detail)) + (d.type === 'question' ? askBtn('What would you put here?') : '');
    if (d.type === 'question') {
      const f = d.i.fact && factByLabel(d.i.fact), v = d.i.draft || (f?.alt ? f.alt.value : f?.value) || d.i.quick?.[/bengaluru/i.test(factByLabel('Relocation')?.value || '') ? 1 : 0];
      if (!v) return p('I don’t have anything on this, so I’d rather you answer it.');
      return p(d.i.draft ? 'I’d send this. It comes from your project notes:' : f?.alt ? `Your newer source says this. The other one is “${esc(f.value)}”.` : 'Closest thing I know is that you’re open to moving, so I’d say:') + `<blockquote>${esc(v)}</blockquote>` + btn('Use this answer', 'useans', { id: d.key, v });
    }
  }
  if (has(/coming up|interviews?\b|deadline|schedule|calendar|this week|tomorrow/)) { const u = upcoming(); return u.length ? p(`${plural(u.length, 'date')} ahead. The first is ${soon(u[0].dueAt)}:`) + u.slice(0, 4).map(x => chatRow(x, `${esc(dueName(x))}, ${soon(x.dueAt, true)}`)).join('') : p('Nothing with a date yet. When you hear back, add the date to that application and I’ll keep track.'); }
  const f = P.facts.find(x => x.label.toLowerCase().split(/\W+/).filter(w => w.length > 3).some(w => t.includes(w))) || (has(/ctc|pay|money/) && factByLabel('Expected salary'));
  if (f) return p(f.alt ? `I’d stop and ask you. I have two values for ${esc(f.label.toLowerCase())}: ${esc(f.value)} (${esc(srcName(f.src))}) and ${esc(f.alt.value)} (${esc(srcName(f.alt.src))}).` : `I’d write “${esc(f.value)}”. That comes from ${esc(srcName(f.src) === 'Entered by you' ? 'you' : srcName(f.src))}.`) + btn('Change it', 'editrow', { id: 'facts', v: f.id });
  if (has(/need|attention|block|stuck|clear|waiting/)) { const ds = decisions(); return ds.length ? p(`${plural(ds.length, 'decision')}. The first one frees the most:`) + ds.slice(0, 3).map(x => `<button type="button" class="crow" data-act="decide" data-id="${x.key}">${thumb(x.items[0].j)}<span><b>${decTitle(x)}</b>${decWho(x)}</span></button>`).join('') : p('Nothing needs you right now.'); }
  if (has(/last|latest|recent|today|upload|sent|submitted/)) { const r = sentJobs(); return r.length ? p(`The last one was ${esc(r[0].role)} at ${esc(r[0].company)}, ${low(whenFull(r[0].submittedAt))}. ${plural(todayJobs().length, 'application')} went out today.`) + r.slice(0, 3).map(x => chatRow(x, `${esc(x.role)}, ${when(x.submittedAt)}`)).join('') : p('I haven’t sent anything yet.'); }
  if (has(/doing|now|working|status|progress/)) { const m = moving(); return p(m.length ? doingText() + '.' : S.agent.status === 'running' ? 'I’m picking the next job.' : doingText() + '.') + m.slice(0, 3).map(x => chatRow(x, FULL[x.step])).join(''); }
  if (has(/next|queue|plan/)) { const q = queued(); return p(q.length ? `Next up: ${q.slice(0, 3).map(x => esc(x.company)).join(', ')}.` : 'I look for new roles on the next run.'); }
  if (has(/^(hi|hello|hey|namaste)\b/)) return p(`Hi ${esc(S.name)}. ${decisions().length ? `${plural(decisions().length, 'thing')} could use your answer when you have a minute.` : 'Nothing needs you right now.'}`);
  if (has(/^(thanks|thank you|great|ok|okay|nice)\b/)) return p('Any time.');
  return p('I don’t have an answer for that one yet. I can tell you about your applications, your profile and what I’d write on a form.') + askBtn('What do you know about me?') + askBtn('What needs me most?');
}
function gaps(p) {
  const asked = decisions().filter(d => d.type === 'question' && d.i.fact), want = missing().filter(l => !asked.some(d => d.i.fact === l));
  if (!asked.length && !want.length) return p('Your profile covers what employers usually ask.');
  return p('These would stop me less often:') + `<ul>${asked.map(d => `<li><b>${esc(d.i.fact)}</b>, asked by ${decWho(d)}</li>`).join('')}${want.slice(0, 3).map(l => `<li><b>${l}</b>, not saved yet</li>`).join('')}</ul>` + p('You can answer right here, for example “Remember my current salary is 32 lakh”.') + (want.length ? btn('Answer them together', 'gaps') : '');
}
