// Motion guide: every pattern, what sets it off, its North timing, and a button that opens it in the real screen.
// [name, what happens, tokens, state to open, clicks to play there (or a hint to try it by hand)]
const MOVES = [
  ['States', [
    ['Rest', 'Flat panels, no outlines. Nothing moves until you do.', '', 'Busy day', 'This is every component untouched'],
    ['Hover', 'The fill starts as an 18px sliver under the cursor and grows to the whole row.', 'glide hoverIn', 'Full inbox', 'Point at a row in the list'],
    ['Hover leave', 'The fill fades. It does not shrink back.', 'hoverOut', 'Full inbox', 'Point at a row, then leave it'],
    ['Pressed', 'The button gives to 97% and springs back.', 'press', 'Busy day', 'Hold down any button'],
    ['Focus', 'A ring closes in around the control, for keyboards only. Fields deepen.', 'focus', 'Add a job', 'Press Tab a few times'],
    ['Selected', 'Filled, never outlined. The fill grows from where you clicked.', 'glide', 'Suggested answers', ['.opt >> 1', '.opt >> 2', '.opt >> 0']],
    ['Disabled', 'Dimmed, no hover, a plain cursor.', '', 'Stopping'],
    ['Loading', 'Empty shapes with a slow light passing over them.', 'shimmer', 'Loading the page'],
    ['Success', 'The tick draws itself and the next job takes over.', 'content', 'Step just cleared'],
    ['Error', 'The field shakes once and the reason fades in under it.', 'content', 'Add a job', ['#modal [type=submit]']],
    ['Empty', 'Says what is missing and what to do next.', '', 'All caught up'],
    ['Hover intent', 'Tooltips wait 380 ms the first time, 40 ms after that.', 'intent grace', 'Full profile', 'Rest on an icon button, then its neighbour'],
    ['Cursor', 'Hand on a card you can move, closed hand while you move it, crosshair on charts.', '', 'Full board', 'Point at a card under Applied'],
    ['Elevation', 'A card lifts, tilts and gains a shadow while you carry it.', 'press', 'Full board', 'Drag a card under Applied'],
  ]],
  ['Enter and leave', [
    ['Entrance', 'Rows rise 10px, sharpen and fade in.', 'content', 'Up next', ['.g-ev [data-v=ev]', '.g-ev [data-v=next]']],
    ['Exit', 'A row fades and slips left before it is gone.', 'arrive', 'Up next', ['[data-act=dropjob] >> 1', '#modal .primary']],
    ['Crossfade', 'Agent status changes fade through each other.', 'arrive', 'Busy day', ['[data-act=pause]', '[data-act=resume]']],
    ['Staggered reveal', 'Panels arrive one after another.', 'arrive stagger', 'Full board', ['.nav a >> 0', '.nav a >> 2']],
    ['Skeleton', 'The page’s own frame, empty, while it loads.', 'shimmer', 'Loading the page'],
    ['Reveal on scroll', 'Cards below the fold rise as they come into view.', 'content', 'Full board', 'Scroll the Applied column'],
    ['Blur in', 'Headlines sharpen from an 8px blur, word by word.', 'intro', 'Add a résumé', ['[data-act=snext]', '[data-act=sback]']],
  ]],
  ['Layout', [
    ['Expand and collapse', 'The answer opens under its question and pushes the rest down.', 'expand collapse', 'Interview preparation', ['.likely .q >> 1', '.likely .q >> 0', '.likely .q >> 0']],
    ['Reflow', 'Neighbours slide to make room when the chat opens.', 'list side', 'Busy day', ['.agentbtn', '.agentbtn']],
    ['Shared element', 'A card’s cover grows into the detail panel and flies back.', 'expand collapse', 'Full board', ['.col.applied .hit >> 1', '[data-act=closedrawer]']],
    ['Sliding pill', 'The highlight glides between tabs.', 'pill nav', 'List', ['[data-act=layout] >> 2', '[data-act=layout] >> 0', '[data-act=layout] >> 1']],
    ['Directional swap', 'Content comes in from the side you moved towards.', 'swap', 'Full inbox', ['.side-acts .btn >> 1', '.side-acts .btn >> 1', '.side-acts .btn >> 0']],
    ['Stacking', 'Messages pile up behind the newest one.', 'list', 'Full profile', ['.p-docs [aria-label^=Delete] >> 1', '.p-docs [aria-label^=Delete] >> 1', '.p-docs [aria-label^=Delete] >> 1'], 800],
    ['Collapse out', 'Something is removed and the gap closes.', 'list', 'Full profile', ['.p-docs [aria-label^=Delete] >> 1']],
    ['Fan out', 'Covers and stacked messages spread apart.', 'list', 'Site sign-in, two jobs', 'Point at the two covers'],
    ['Reorder', 'Rows glide to their new places after a sort.', 'list', 'List', ['.sortbar [data-v=co]', '.sortbar [data-v=co]', '.sortbar [data-v=up]']],
    ['Progressive disclosure', 'The log, reasons and saved answers stay folded until asked for.', 'arrive', 'Full profile', 'Point at the info icon'],
  ]],
  ['Overlays', [
    ['Dialog', 'Grows out of the button that opened it, leaves faster than it came.', 'menu arrive', 'Full board', ['[data-act=addjob]', '#modal [data-act=closemodal]']],
    ['Drawer', 'Slides in from the right, its parts follow.', 'collapse side', 'Full board', ['.col.applied .hit >> 0', '[data-act=closedrawer]']],
    ['Backdrop', 'The page behind dims and softens.', 'veil', 'Settle a conflict'],
    ['Popover', 'Opens from its own icon.', 'tip', 'Upload log'],
    ['Message', 'Slides in, stacks, leaves after 7 seconds. Hovering keeps it.', 'arrive leave', 'Skipped, with undo'],
    ['Tooltip', 'One style everywhere. Glides to the next target and flips at edges.', 'tip follow', 'Results by day', 'Move along the bars'],
  ]],
  ['Touch and drag', [
    ['Follows the finger', 'Cards and lists move one to one with a swipe.', '', 'Full inbox', 'On a phone, swipe the card sideways'],
    ['Velocity and threshold', 'A swipe commits past 80px or at 500px a second.', '', 'Full inbox', 'On a phone, flick the card'],
    ['Snap points', 'A stage or page settles in place. Columns snap to cards.', 'pill', 'Full board', 'On a phone, swipe between stages'],
    ['Rubber band', 'Past the end it gives 18% of the way, then returns.', 'pill', 'List', 'On a phone, swipe right on page 1'],
    ['Momentum', 'Columns keep rolling after you let go.', '', 'Full board', 'Flick the Applied column'],
    ['Scrubbing', 'The guide line and limit slider follow you directly.', 'band', 'Results by day', 'Drag along the chart'],
    ['Pull down to close', 'Dialogs, details and chat follow your finger down.', 'side', 'Interview', 'On a phone, pull the panel’s top edge down'],
    ['Drag and drop', 'Lift, a slot opens where it will land, then it settles in.', 'list', 'Full board', 'Drag a card to Interview. On touch, hold first'],
    ['Haptics', 'A short buzz on lift, drop and swipe, where the phone allows it.', '', 'Full board', 'Needs an Android phone'],
  ]],
  ['Fields and buttons', [
    ['Cycling hint', 'Examples take turns in an empty field.', 'cycle', 'Welcome', 'Watch the message box'],
    ['Press light', 'A soft light follows the cursor on the main button.', 'hoverIn', 'Add a job', 'Move across Apply'],
    ['Button progress', 'Label, then spinner, then tick.', 'arrive', 'Site off', ['.p-more [data-act=togglesite][data-v=indeed]']],
    ['Acts at once', 'The page updates first. Undo is there if you need it.', '', 'Suggested answers', ['.item [type=submit]']],
    ['Streaming', 'Answers arrive in words, cards after the text before them.', 'word', 'Welcome', ['.sug >> 0']],
    ['Floating label', 'The label steps up when you enter the field.', 'field', 'Add a job', ['#modal [data-act=sample]']],
    ['Focus ring', 'Starts wide, closes to 2px.', 'focus', 'Edit a fact', 'Press Tab'],
    ['Highlight', 'A marker passes over facts that were just added.', 'gauge', 'Just added'],
    ['Text reveal', 'The agent’s lines arrive one word at a time.', 'intro', 'Check your details', ['[data-act=snext]']],
    ['Logo strip', 'Companies roll past. Pointing at it stops it.', '', 'Welcome page'],
    ['Validation', 'Shake, colour and a reason, in that order.', 'content', 'Link not valid', ['#modal [type=submit]']],
    ['Tick box', 'Gives to 90% when pressed, then the tick draws.', 'arrive', 'Suggested answers', ['.item .tick input', '.item .tick input']],
  ]],
  ['Charts', [
    ['Draw in', 'Bars grow left to right, lines draw, the ring sweeps.', 'mark gauge', 'Results'],
    ['Morph', 'Bars thin into a line and back, from where they are.', 'morph', 'Results', ['[data-act=rmode] >> 1', '[data-act=rmode] >> 0']],
    ['Count up', 'Numbers roll to their value.', 'count', 'Busy day', ['.nav a >> 1', '.nav a >> 0']],
    ['Hover card and guide', 'A guide line snaps to the nearest point and the card follows.', 'follow band', 'Results by day', 'Move along the bars'],
    ['Active marker', 'The dot under the guide line grows.', '', 'Results, line', 'Move along the line'],
    ['Highlight and dim', 'The one you point at keeps its colour, the rest drop to 45%.', 'hoverOut', 'Results', 'Point at a bar or a slice'],
    ['Grey to colour', 'Site bars are grey until you point at or pick one.', 'hoverOut', 'Results', ['.siterow >> 0', '.siterow >> 0']],
    ['Grid lines', 'Thin and quiet. Steps fade as the scale changes.', '', 'Results by day'],
    ['Legend', 'Point to single out a series, click to hide it.', 'morph', 'Results', ['.legend [data-v=sent]', '.legend [data-v=sent]']],
    ['Axis rescale', 'The scale glides when the range changes.', 'morph', 'Results by day', ['.legend [data-v=limit]', '.legend [data-v=sent]', '.legend [data-v=sent]', '.legend [data-v=limit]']],
    ['Table', 'Row hover, pinned header, sorted column in white.', 'list', 'List', ['.sortbar [data-v=st]', '.sortbar [data-v=st]']],
  ]],
  ['Moving around', [
    ['Page turn', 'The old page fades, then the new one arrives.', 'leave arrive', 'Busy day', ['.nav a >> 2', '.nav a >> 3', '.nav a >> 0']],
    ['Collapsing header', 'The cover folds away as you read down.', 'collapse', 'Why it matched', 'Scroll the details'],
    ['Pinned header', 'The sort row and column names stay put.', '', 'List'],
    ['Parallax', 'The main picture drifts a few pixels with the cursor.', '', 'Busy day', 'Move across the top panel'],
    ['Scroll snap', 'Board columns settle on a card.', '', 'Full board', 'Scroll the Applied column'],
  ]],
  ['Foundations', [
    ['Easings', 'Glide for growing, arrive for entering, leave for exits.', 'glide arrive leave', 'Busy day'],
    ['Springs', 'Written as a visual length and a bounce, sampled into CSS.', 'pill list press', 'List', ['[data-act=layout] >> 2', '[data-act=layout] >> 1']],
    ['Overshoot', 'Only small things bounce: pills, presses, quota ticks.', 'key', 'Busy day', 'Run the cursor along the daily quota'],
    ['Delay and stagger', '80 ms before contents, 22 ms between them.', 'delay stagger', 'Fill the gaps'],
    ['Origin', 'Things grow from what opened them.', 'menu', 'Full profile', ['.cells button >> 1', '#modal [data-act=closemodal]']],
    ['Order', 'Panel, then its parts, then the cover lands.', 'expand', 'Full board', ['.col.interview .hit >> 0']],
    ['Interruptible', 'Change your mind midway and it carries on from where it is.', 'pill', 'List', ['[data-act=layout] >> 2', '[data-act=layout] >> 0', '[data-act=layout] >> 2'], 160],
    ['Reduced motion', 'If your device asks for less motion, things simply change.', '', 'Busy day', 'Pick Off below, or use your system setting'],
    ['Performance', 'Almost everything moves by transform and opacity.', '', 'Busy day'],
    ['No layout shift', 'Room is kept for what is loading.', '', 'Loading the page'],
    ['Feels instant', 'Skeletons, instant updates and entrances under a third of a second.', '', 'Loading the page'],
  ]],
];
const timing = s => s.split(' ').filter(Boolean).map(k => ({ shimmer: '4 s sweep', intent: '40 ms next', grace: '180 ms grace', stagger: '22 ms apart', delay: '80 ms wait', word: '19 ms a word', count: '500 ms' }[k]) || (MOTION[k].s ? `spring ${MOTION[k].s[0]} s${MOTION[k].s[1] ? `, bounce ${MOTION[k].s[1]}` : ''}` : `${Math.round(MOTION[k].d * 1000)} ms`)).join(' · ');
const moveCount = MOVES.reduce((n, g) => n + g[1].length, 0);
function movesHtml(m) {
  const [, list] = MOVES[m.g], P = paged('moves' + m.g, list, 74, ([n, d, t], i) => `<li data-k="${m.g}-${i}"><span><b>${n}</b>${d}${t ? `<em>${timing(t)}</em>` : ''}</span>${btn('Show', 'move', { id: String(m.g), v: String(i), cls: 'sm', aria: 'Show ' + n })}</li>`, { guess: 5, cls: 'mo-l' });
  return `<header><h2 id="modal-title">Motion guide</h2>${btn('', 'closemodal', { icon: 'close', cls: 'icon', aria: 'Close' })}</header>
  <div class="stgroups" role="group" aria-label="Kind">${MOVES.map(([n, l], g) => `<button type="button" data-act="mogroup" data-v="${g}" aria-pressed="${m.g === g}">${n} <b>${l.length}</b></button>`).join('')}</div>${P.list}
  <footer class="mofoot"><p>Speed</p>${seg('pace', M.mode, [['normal', 'Normal'], ['slow', 'Slow'], ['off', 'Off']], 'Speed')}<span></span>${P.nav}</footer>`;
}
let playing = 0;
function playMove(g, i) {
  const [name, , , at, how, gap] = MOVES[g][1][i], my = ++playing, n = STATES.findIndex(s => s.name === at);
  M.showState(n); M.hint = typeof how === 'string' ? how : ''; if (M.hint) M.note(`${name}: ${M.hint.replace(/^./, c => c.toLowerCase())}`);
  if (!Array.isArray(how)) return;
  how.forEach((q, k) => setTimeout(() => { if (my !== playing) return; const [s, nth] = q.split(' >> '), e = [...document.querySelectorAll(s)].filter(x => x.offsetParent && !x._ghost)[+nth || 0]; if (!e) return; const r = e.getBoundingClientRect(); M.last = { x: r.left + r.width / 2, y: r.top + r.height / 2, t: Date.now(), el: e }; M.a(e, [{ scale: 1 }, { scale: .95 }, { scale: 1 }], 'leave'); e.click(); }, (900 + k * (gap || 1500)) * (gap ? 1 : 1)));
}
