// Résumé formats: choose the layouts the agent may write in, and add an optional photo.
// Server calls live in API. With window.MC_API = '/api/jobs' they go to the real endpoints; without it, sample data answers.
const DEFAULT_FORMATS = ['classic', 'engineering-one-page'];
const SAMPLE_FORMATS = [
  ['classic', 'Classic', 1, 1, false, 'Centred name and plain headings. Fits almost any job.'],
  ['engineering-one-page', 'Engineering one-page', 1, 1, false, 'Skills first, then tight bullets for software roles.'],
  ['compact', 'Compact', 1, 1, false, 'Small margins that fit more on one page.'],
  ['modern', 'Modern', 1, 1, false, 'Clean type with one line of colour.'],
  ['minimal', 'Minimal', 1, 1, false, 'Wide margins and very little decoration.'],
  ['editorial', 'Editorial', 1, 1, false, 'A large name and an opening statement.'],
  ['finance', 'Finance', 1, 1, false, 'Employer first, the way banks expect it.'],
  ['consulting', 'Consulting', 1, 1, false, 'Solid headings with results up front.'],
  ['graduate', 'Graduate', 1, 1, false, 'Education and projects before work history.'],
  ['projects-first', 'Projects first', 1, 1, false, 'Three projects at the top of the page.'],
  ['skills-based', 'Skills-based', 1, 1, false, 'Strengths first. Good for changing careers.'],
  ['timeline', 'Timeline', 1, 1, false, 'Dates down one side, joined by a line.'],
  ['monospace', 'Monospace', 1, 1, false, 'Typed like code, for technical teams.'],
  ['left-sidebar', 'Left sidebar', 1, 2, false, 'Contact and skills on the left.'],
  ['right-sidebar', 'Right sidebar', 1, 2, false, 'Work history first, skills beside it.'],
  ['even-split', 'Even split', 1, 2, false, 'Two equal columns under a large name.'],
  ['dark-sidebar', 'Dark sidebar', 1, 2, false, 'A dark column for your name and skills.'],
  ['portrait', 'Portrait', 1, 1, true, 'A small photo beside your name.'],
  ['portrait-sidebar', 'Portrait sidebar', 1, 2, true, 'A round photo above your contact details.'],
  ['portrait-banner', 'Portrait banner', 1, 2, true, 'Photo and name across a coloured banner.'],
  ['detailed', 'Detailed', 2, 1, false, 'Room for longer roles, projects and talks.'],
  ['executive', 'Executive', 2, 1, false, 'Leadership profile and highlights first.'],
  ['academic', 'Academic', 2, 1, false, 'Education, talks and writing first.'],
  ['two-page-sidebar', 'Two-page sidebar', 2, 2, false, 'Full history with skills down the side.'],
  ['tabular-photo', 'Tabular with photo', 2, 1, true, 'Dated rows and a photo, as in Germany.'],
].map(([id, name, pages, columns, photo, description]) => ({ id, name, pages, columns, photo, description }));

const API = (() => {
  const base = window.MC_API || '', wait = (ms, v) => new Promise(r => setTimeout(r, ms, v));
  const call = async (path, o) => { const r = await fetch(base + path, o); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return r; };
  const dataUrl = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
  return {
    live: !!base, dataUrl,
    formats: async () => { if (!base) return wait(700, SAMPLE_FORMATS); const d = await (await call('/formats')).json(); return Array.isArray(d) ? d : d.formats; },
    preview: (id, again) => (base ? `${base}/formats/${encodeURIComponent(id)}` : `art/formats/${id}.webp`) + (again ? '?again=' + again : ''),
    photo: async () => { if (!base) return null; try { return await dataUrl(await (await call('/photo')).blob()); } catch (e) { if (e.status === 404) return ''; throw e; } },
    putPhoto: b => base ? call('/photo', { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: b }) : wait(700),
    deletePhoto: () => base ? call('/photo', { method: 'DELETE' }) : wait(300),
    saveProfile: body => base ? call('/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) : wait(500),
  };
})();

// Screen state that is never saved: what has loaded, what failed, which filters are on
const FX = { load: '', list: [], img: {}, seen: new Set(), tries: {}, fil: {}, note: '', photo: '', perr: '', save: '' };
const fxReset = (list = []) => Object.assign(FX, { load: list.length ? 'ok' : '', list, fil: {}, note: '', photo: '', perr: '', save: '', bad: null });
const picksOf = o => (o.formats = o.formats?.length ? o.formats : [...DEFAULT_FORMATS]);
const fmOwner = () => S.setup || S.profile;
const FILTERS = [['pages', 'Pages', [[1, '1 page'], [2, '2 pages']]], ['columns', 'Columns', [[1, '1 column'], [2, '2 columns']]], ['photo', 'Photo', [[true, 'Photo'], [false, 'No photo']]]];
const fmShown = () => { const p = picksOf(fmOwner()), f = FX.fil; return FX.list.filter(x => FILTERS.every(([k]) => f[k] === undefined || x[k] === f[k]) && (!f.picked || p.includes(x.id))); };
const fmMeta = f => `${plural(f.pages, 'page')}, ${plural(f.columns, 'column')}, ${f.photo ? 'photo' : 'no photo'}`;
const tickBox = '<i class="tk" aria-hidden="true"></i>';

// Any picture becomes a JPEG no larger than 600px and 1 MB before it is sent
async function shrinkPhoto(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  for (const q of [.88, .7, .5]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size <= 1e6) return b; }
  throw new Error('too big');
}

const fmPreview = (f, big) => { const st = FX.bad?.includes(f.id) ? 'err' : FX.img[f.id]; return `<span class="pv ${st || 'busy'}">${st === 'err' ? '' : FX.seen.has(f.id) || big ? `<img data-fm="${f.id}" src="${esc(API.preview(f.id, FX.tries[f.id]))}" width="476" height="674" alt="${big ? `Page 1 of the ${esc(f.name)} format` : ''}" decoding="async">` : ''}</span>`; };
const fmAgain = f => (FX.bad?.includes(f.id) ? 'err' : FX.img[f.id]) === 'err' ? `<span class="pvcov err"><b>Preview didn’t load</b>${btn('Try again', 'fimg', { id: f.id, cls: 'sm', aria: `Load the ${f.name} preview again` })}</span>` : '';

function formatsHtml() {
  const o = fmOwner(), picks = picksOf(o), f = FX.fil, shown = fmShown(), any = Object.keys(f).length, busy = FX.load !== 'ok' && FX.load !== 'err';
  const wantsPhoto = FX.list.filter(x => x.photo && picks.includes(x.id)).length;
  const grid = busy ? `<ul class="fgrid" aria-hidden="true">${'<li class="fm"><span class="pv busy"></span><span class="cap"><i class="sl"></i><i class="sl"></i></span></li>'.repeat(8)}</ul>`
    : FX.load === 'err' ? `<div class="fnone"><h2>The formats didn’t load</h2><p>Your picks are safe. Check your connection, then try again.</p>${btn('Try again', 'fretry', { cls: 'primary' })}</div>`
    : !shown.length ? `<div class="fnone"><h2>No format matches</h2><p>Remove a filter to see more.</p>${btn('Clear filters', 'fclear', { cls: 'primary' })}</div>`
    : `<ul class="fgrid">${shown.map(x => { const on = picks.includes(x.id); return `<li class="fm${on ? ' on' : ''}" data-k="fm-${x.id}" data-fmid="${x.id}"><button type="button" class="pick" role="checkbox" aria-checked="${on}" data-act="fpick" data-id="${x.id}" aria-label="${esc(x.name)}" aria-describedby="fd-${x.id}">${fmPreview(x)}<span class="cap"><b>${tickBox}<span>${esc(x.name)}</span></b><span id="fd-${x.id}"><span class="me">${fmMeta(x)}</span><span class="de">${esc(x.description)}</span></span></span></button>${fmAgain(x) || `<span class="pvcov">${btn('', 'fview', { id: x.id, icon: 'expand', cls: 'icon zoom', aria: `View ${x.name} larger` })}</span>`}</li>`; }).join('')}</ul>`;
  return `<div class="fmts"><div class="fbar"><div class="picks">${FILTERS.map(([k, l, os]) => `<span role="group" aria-label="${l}">${os.map(([v, t]) => `<button type="button" data-act="ffil" data-id="${k}" data-v="${v}" aria-pressed="${f[k] === v}"${busy || FX.load === 'err' ? ' disabled' : ''}>${t}</button>`).join('')}</span>`).join('')}<button type="button" data-act="ffil" data-id="picked" data-v="true" aria-pressed="${!!f.picked}"${busy || FX.load === 'err' ? ' disabled' : ''}>${picks.length} picked</button></div><p role="status"${FX.note ? ' class="note"' : ''}>${FX.note || (busy ? 'Loading' : FX.load === 'err' ? '' : any ? `${shown.length} of ${FX.list.length}` : plural(FX.list.length, 'format'))}</p></div>
  <div class="fscroll" role="group" aria-label="Résumé formats"${busy ? ' aria-busy="true"' : ''}>${grid}</div>
  <div class="fside"><section class="pbox" aria-labelledby="ph-t"><div class="prow"><span class="phs${FX.photo ? ' busy' : ''}">${o.photo ? `<img src="${esc(o.photo)}" alt="Your photo">` : ic('profile')}</span><h2 id="ph-t">Your photo <span>Optional</span></h2><div>${FX.photo ? `<p role="status">${FX.photo === 'del' ? 'Removing' : 'Saving'}</p>` : `<label class="btn sm" for="pfile"><span>${o.photo ? 'Replace' : 'Add a photo'}</span></label>${o.photo ? btn('Remove', 'photodel', { cls: 'quiet sm' }) : ''}`}</div><input id="pfile" type="file" class="vh" accept="image/*" aria-label="${o.photo ? 'Replace your photo' : 'Add a photo'}"${FX.photo ? ' disabled' : ''}></div>
      ${FX.perr ? `<p class="bad" role="alert">${FX.perr}${FX.retry ? ` <button type="button" class="link" data-act="photoagain">Try again</button>` : ''}</p>` : !o.photo && wantsPhoto && !FX.photo ? `<p class="hint">${wantsPhoto === 1 ? 'One of your picks has' : `${wantsPhoto} of your picks have`} a place for a photo.</p>` : ''}
      <p>The agent follows each country’s custom.</p><dl><div><dt>Photo left off</dt><dd>US, Canada, UK, Ireland, Australia, New Zealand, or when the country isn’t known</dd></div><div><dt>Photo used, if you add one</dt><dd>Germany, Austria, Switzerland, France and the Gulf</dd></div></dl></section>
    <section class="hbox"><p>Some hiring software misreads photos and two columns.</p><button type="button" class="link" data-act="fsafe">Show 1 column, no photo</button></section></div></div>`;
}

// The same screen, opened later from Profile. Every change saves itself.
const formatsPageHtml = () => `<div class="fpage"><header class="ftop">${btn('', 'fback', { icon: 'left', cls: 'icon', aria: 'Back to Profile' })}<div><h1>Résumé formats</h1><p>For each job, the agent writes a new résumé in one of your picks.</p></div><div class="fsave" role="status">${FX.save === 'err' ? `<b>Your picks aren’t saved</b>${btn('Try again', 'fsave', { cls: 'sm' })}` : FX.save === 'busy' ? 'Saving' : FX.save === 'ok' ? `${ic('check')}Saved` : ''}</div></header>${formatsHtml()}</div>`;

function formatModal(m, head) {
  const x = FX.list.find(f => f.id === m.id), on = picksOf(fmOwner()).includes(x.id), at = m.ids.indexOf(x.id), many = m.ids.length > 1;
  const risk = [x.columns > 1 && 'two columns', x.photo && 'photos'].filter(Boolean);
  return head(x.name) + `<div class="body fbig"><div class="sheetbox" data-k="b-${x.id}">${fmPreview(x, true)}${fmAgain(x)}</div><div class="about"><p class="me">${fmMeta(x)}</p><p>${esc(x.description)}</p>${x.pages > 1 ? `<p class="soft">This shows page 1 of ${x.pages}.</p>` : ''}${risk.length ? `<p class="soft">Some hiring software misreads ${risk.join(' and ')}.</p>` : ''}${x.photo ? '<p class="soft">The photo is left off where it isn’t the custom, such as the US and the UK.</p>' : ''}</div></div>
  <footer>${many ? btn('', 'fstep', { v: '-1', icon: 'left', cls: 'icon', aria: 'Previous format' }) + btn('', 'fstep', { v: '1', icon: 'go', cls: 'icon', aria: 'Next format' }) + `<span class="soft at">${at + 1} of ${m.ids.length}</span>` : ''}<p class="note" role="status">${FX.note}</p>${btn(on ? 'Picked' : 'Pick this format', 'fpick', { id: x.id, cls: on ? '' : 'primary', icon: on ? 'check' : '', aria: on ? `${x.name} is picked. Remove it` : '' })}</footer>`;
}
