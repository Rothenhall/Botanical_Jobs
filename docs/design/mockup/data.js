// Sample data for the mock-up. Replace seed() with real API responses later.
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;

const STEPS = [
  { name: 'Posting', doing: 'Reading the posting for' },
  { name: 'Contact', doing: 'Filling contact details for' },
  { name: 'Résumé', doing: 'Uploading résumé for' },
  { name: 'History', doing: 'Filling work history for' },
  { name: 'Questions', doing: 'Answering questions for' },
  { name: 'Submit', doing: 'Submitting application to' },
];

const STAGES = [
  { id: 'applying', name: 'Applying' },
  { id: 'applied', name: 'Applied' },
  { id: 'reply', name: 'Reply / Assessment' },
  { id: 'interview', name: 'Interview' },
];
const SITES = {
  linkedin: { name: 'LinkedIn', mark: 'in' }, indeed: { name: 'Indeed', mark: 'id' }, naukri: { name: 'Naukri', mark: 'nk' }, direct: { name: 'Company site', mark: 'www' },
};
const VIA = { linear: 'direct', latchkey: 'linkedin', stripe: 'direct', 'kestrel-labs': 'linkedin', harbourline: 'indeed', quillstack: 'naukri', overstory: 'linkedin', copperleaf: 'naukri', plainsong: 'naukri', fernway: 'direct', tessellate: 'linkedin',
  'marlowe-systems': 'naukri', 'pinecrest-robotics': 'indeed', anchorpoint: 'naukri', rookery: 'linkedin', 'wayfarer-maps': 'direct', halfmoon: 'indeed', ledgerly: 'naukri', 'stillwater-ai': 'direct', 'nimbus-freight': 'indeed', driftwood: 'linkedin', 'juniper-grid': 'naukri', tallyho: 'linkedin', parcelwise: 'indeed', brightmoor: 'linkedin',
  oxbow: 'linkedin', 'hearthstone-health': 'direct', lanternfish: 'naukri', 'meridian-loop': 'linkedin', saltmarsh: 'direct', 'foxglove-studio': 'linkedin', ironwood: 'indeed', bluebell: 'naukri', sundial: 'indeed', millrace: 'naukri', 'cobalt-row': 'linkedin',
  goldcrest: 'linkedin', 'tidepool-labs': 'direct', embervale: 'naukri', rushlight: 'indeed', 'cloverfield-data': 'linkedin', windrow: 'naukri',
  'larkspur-health': 'linkedin', cinderpath: 'direct', quarrystone: 'direct', thornvale: 'indeed', callowmere: 'linkedin', ambergate: 'naukri', 'norwick-ai': 'direct', alderway: 'indeed', brackenfield: 'naukri', fairlight: 'direct', silverlane: 'linkedin', pemberly: 'direct', duskfield: 'indeed', merrowby: 'naukri' };

const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const payFor = (id, role) => { const h = hash(id), a = (/senior|founding/i.test(role) ? 42 : 34) + h % 9; return (h >> 4) % 5 ? `₹${a} to ${a + 12} lakh` : ''; };
const describe = (company, role) => [
  `${company} is hiring a ${role} to own features from first sketch to production and keep improving them once people rely on them.`,
  'You will work with one designer and two engineers, write the interface and the API behind it, and talk to customers most weeks.',
  'We look for 4+ years building web products, strong TypeScript, comfort with SQL, and clear writing. Experience shipping AI features is a plus.',
];

const TELL = [['When it needs me', 'An email as soon as an application stops.'], ['Once a day', 'One evening summary: what went out, what’s waiting, what’s coming up.'], ['Never', 'You check here yourself.']];
const ASK = 'Ask only when unsure', REVIEW = 'Show me each one first';
const STANDARD = [
  { q: 'Years of professional experience', a: '6 years', src: 'Saved fact' },
  { q: 'Are you authorised to work in India?', a: 'Yes, no sponsorship needed', src: 'Saved fact' },
  { q: 'Link to your portfolio', a: 'https://portfolio.example/work', src: 'Saved link' },
];

function makeJob(o) {
  return Object.assign({
    id: slug(o.company), place: 'Remote, India', stage: 'queued', outcome: null, score: null, step: 0, prog: 0,
    url: `https://${slug(o.company)}.example/careers/${slug(o.role)}`, real: false, pasted: false, over: false,
    timeline: [], desc: describe(o.company, o.role), resume: null, answers: [], evidence: null, manual: false,
    submittedAt: null, updatedAt: 0, note: '', via: VIA[slug(o.company)] || 'direct', approved: false, asked: 0, issues: [], stoppedAt: null, interrupted: false, script: null,
    pay: payFor(slug(o.company), o.role), closes: null, dueAt: null, later: false,
  }, o);
}

function seed() {
  const now = Date.now(), ago = m => now - m * MIN;
  const midnight = new Date().setHours(0, 0, 0, 0);
  const RES = 'resume_product_2026.pdf';
  const jobs = [];

  // In progress
  jobs.push(makeJob({ company: 'Linear', role: 'Product Engineer', stage: 'applying', score: 94, step: 3, prog: 1, resume: RES, updatedAt: ago(1),
    timeline: [{ t: ago(31), text: 'Found by the agent, 94% match' }, { t: ago(6), text: 'Started applying' }, { t: ago(2), text: 'Résumé uploaded' }] }));
  jobs.push(makeJob({ company: 'Latchkey', role: 'Senior Frontend Engineer', place: 'Bengaluru', stage: 'applying', score: 88, step: 1, prog: 0, resume: RES, updatedAt: ago(1),
    timeline: [{ t: ago(31), text: 'Found by the agent, 88% match' }, { t: ago(1), text: 'Started applying' }] }));

  // Waiting for a person
  const blocked = (o, stop, issues) => jobs.push(makeJob({ ...o, stage: 'applying', resume: RES, stoppedAt: ago(stop), updatedAt: ago(stop),
    issues: issues.map((x, i) => ({ id: slug(o.company) + '-' + (i + 1), state: 'open', cleared: false, ...x })),
    timeline: [{ t: ago(stop + 40), text: `Found by the agent, ${o.score}% match` }, { t: ago(stop + 4), text: 'Started applying' }, { t: ago(stop), text: issues[0].log, kind: 'stop' }] }));
  const signin = { type: 'manual', kind: 'login', portal: 'naukri', title: 'Sign in to Naukri again', detail: 'Naukri ended the agent’s session. Nothing on Naukri can move until you sign in.', log: 'Stopped: Naukri needs a sign-in' };
  blocked({ company: 'Copperleaf', role: 'Software Engineer, Growth', score: 81, step: 0 }, 4, [{ ...signin }]);
  blocked({ company: 'Plainsong', role: 'Senior Product Engineer', score: 85, step: 0 }, 5, [{ ...signin }]);
  blocked({ company: 'Stripe', role: 'Product Engineer', score: 91, step: 2 }, 9, [
    { type: 'manual', kind: 'upload', title: 'Attach your résumé by hand', log: 'Stopped: résumé upload failed',
      detail: 'The upload field rejected the file twice without giving a reason.', file: RES }]);
  const NOTICE = { type: 'question', q: 'What is your notice period?', why: 'Your résumé and your notes disagree, so the agent didn’t guess.', fact: 'Notice period', conflict: true, log: '' };
  blocked({ company: 'Kestrel Labs', role: 'Product Engineer, AI', place: 'Bengaluru', score: 93, step: 4 }, 26, [
    { type: 'question', q: 'Describe a time you traded latency for accuracy.', why: 'Required, 150 words at most. This draft comes from your project notes.', log: 'Stopped: 2 questions need you',
      draft: 'On a support search tool I added a reranking step that raised median response time from 400 ms to 900 ms. Wrong answers were costing agents far more time than the wait, so we shipped it and cached the most common queries.', saveAs: 'Latency and accuracy tradeoff' },
    NOTICE]);
  blocked({ company: 'Harbourline', role: 'Frontend Engineer', score: 82, step: 5 }, 47, [
    { type: 'manual', kind: 'captcha', title: 'Prove you’re a person', log: 'Stopped: CAPTCHA before submit',
      detail: 'Every field is filled in. The site wants a person to tick the box before it accepts the form.' }]);
  blocked({ company: 'Quillstack', role: 'Founding Engineer', place: 'Hybrid, Bengaluru', score: 86, step: 4 }, 27, [
    { type: 'question', q: 'Can you be in the Bengaluru office two days a week?', why: 'Required, and nothing in your profile covers office attendance.', draft: '', quick: ['Yes, two days works', 'Yes, once I relocate', 'No, remote only'], fact: 'Office attendance', log: 'Stopped: 2 questions need you' }, { ...NOTICE }]);
  blocked({ company: 'Overstory', role: 'Full-stack Engineer', score: 79, step: 5 }, 95, [
    { type: 'manual', kind: 'unconfirmed', title: 'Check if this went through', log: 'Stopped: submission not confirmed',
      detail: 'The page went blank after Submit. The agent won’t press it again until you check, so you don’t apply twice.' }]);

  blocked({ company: 'Larkspur Health', role: 'Product Engineer', score: 87, step: 4 }, 130, [
    { type: 'question', q: 'What draws you to working in healthcare?', why: 'Required, and nothing in your notes covers it.', draft: '', log: 'Stopped: 1 question needs you' }]);
  blocked({ company: 'Cinderpath', role: 'Frontend Engineer', score: 83, step: 1 }, 165, [
    { type: 'manual', kind: 'login', title: 'Sign in to Cinderpath', detail: 'This employer only accepts applications from a signed-in account.', log: 'Stopped: the employer needs a sign-in' }]);
  blocked({ company: 'Quarrystone', role: 'Full-stack Engineer', score: 80, step: 1 }, 210, [
    { type: 'manual', kind: 'otp', title: 'Enter the email code', detail: 'The site sent a six-digit code to your inbox to confirm the address.', log: 'Stopped: email code needed' }]);

  // Queue
  [['Fernway', 'Product Engineer', 90, { step: 1, issue: { type: 'manual', kind: 'otp', title: 'Email code needed', detail: 'The site sent a six-digit code to your inbox to confirm the address.' } }],
   ['Tessellate', 'UI Engineer', 87], ['Fairlight', 'AI Engineer', 88], ['Alderway', 'Frontend Engineer', 71], ['Brackenfield', 'Product Engineer', 82]]
    .forEach(([company, role, score, script], i) => jobs.push(makeJob({ company, role, score, script: script || null, updatedAt: ago(i < 2 ? 15 + i * 16 : 16 - i),
      timeline: [{ t: ago(i < 2 ? 15 + i * 16 : 16 - i), text: `Found by the agent, ${score}% match` }] })));

  // Submitted
  const submitted = (o, t) => {
    const j = makeJob({ stage: 'applied', step: 5, resume: RES, submittedAt: t, updatedAt: t, ...o });
    j.answers = STANDARD.slice();
    j.timeline = [{ t: t - 34 * MIN, text: `Found by the agent, ${j.score}% match` }, { t: t - 5 * MIN, text: 'Started applying' },
      { t, text: j.manual ? 'You recorded this as submitted' : 'Submitted', kind: 'done' }, ...(o.later || [])];
    if (o.later) j.updatedAt = o.later[o.later.length - 1].t;
    delete j.later;
    if (!j.manual) j.evidence = { t, ref: slug(j.company).slice(0, 2).toUpperCase() + '-' + (48000 + jobs.length * 137) };
    jobs.push(j);
  };
  const start = Math.max(midnight, now - 7 * HOUR), span = (now - start) * .97;
  [['Marlowe Systems', 'Product Engineer', 84], ['Pinecrest Robotics', 'Frontend Engineer', 76], ['Anchorpoint', 'Full-stack Engineer', 82],
   ['Rookery', 'Senior Software Engineer', 80], ['Wayfarer Maps', 'Frontend Engineer, Maps', 89], ['Halfmoon', 'Product Engineer', 78],
   ['Ledgerly', 'Software Engineer, Billing', 74], ['Stillwater AI', 'Applied AI Engineer', 92], ['Nimbus Freight', 'Full-stack Engineer', 73],
   ['Driftwood', 'UI Engineer', 77], ['Juniper Grid', 'Software Engineer', 75], ['Tallyho', 'Product Engineer', 86],
   ['Parcelwise', 'Frontend Engineer', 81], ['Brightmoor', 'Senior Product Engineer', 90]]
    .forEach(([company, role, score], i) => submitted({ company, role, score, manual: i === 6 }, start + span * (i + 1) / 14));
  const d = (n, h) => now - n * DAY - h * HOUR;
  submitted({ company: 'Cobalt Row', role: 'Product Engineer', score: 83 }, d(6, 2));
  submitted({ company: 'Millrace', role: 'Frontend Engineer', score: 79 }, d(7, 4));
  submitted({ company: 'Sundial', role: 'Software Engineer', score: 72 }, d(9, 1));
  const heard = (days, text, note) => ({ note, later: [{ t: d(days, 0), text }] });
  submitted({ company: 'Oxbow', role: 'Product Engineer', score: 91, stage: 'reply', ...heard(1, 'You moved this to Reply / Assessment', 'Take-home due') }, d(5, 2));
  submitted({ company: 'Hearthstone Health', role: 'Senior Frontend Engineer', score: 85, stage: 'reply', ...heard(.2, 'You moved this to Reply / Assessment', 'Send times for a call') }, d(4, 3));
  submitted({ company: 'Lanternfish', role: 'Full-stack Engineer', score: 80, stage: 'reply', ...heard(2, 'You moved this to Reply / Assessment', 'Under review') }, d(6, 1));
  submitted({ company: 'Meridian Loop', role: 'Product Engineer', score: 95, stage: 'interview', ...heard(1, 'You moved this to Interview', 'Second round') }, d(11, 0));
  submitted({ company: 'Saltmarsh', role: 'AI Product Engineer', score: 92, stage: 'interview', ...heard(3, 'You moved this to Interview', 'Intro call') }, d(9, 0));
  submitted({ company: 'Foxglove Studio', role: 'Design Engineer', score: 88, stage: 'final', outcome: 'Offer', ...heard(1, 'You recorded an offer', 'Answer the offer') }, d(24, 0));
  submitted({ company: 'Ironwood', role: 'Software Engineer', score: 71, stage: 'final', outcome: 'Rejected', ...heard(3, 'You recorded a rejection', '') }, d(10, 0));
  submitted({ company: 'Bluebell', role: 'Frontend Engineer', score: 74, stage: 'final', outcome: 'Rejected', ...heard(5, 'You recorded a rejection', 'Position filled') }, d(14, 0));
  submitted({ company: 'Thornvale', role: 'Frontend Engineer', score: 84, stage: 'reply', ...heard(.4, 'You moved this to Reply / Assessment', 'Coding test due') }, d(7, 0));
  submitted({ company: 'Callowmere', role: 'Product Engineer', score: 82, stage: 'reply', ...heard(3, 'You moved this to Reply / Assessment', '') }, d(8, 0));
  submitted({ company: 'Ambergate', role: 'Senior Product Engineer', score: 90, stage: 'interview', ...heard(2, 'You moved this to Interview', 'Final round') }, d(16, 0));
  submitted({ company: 'Norwick AI', role: 'Applied AI Engineer', score: 93, stage: 'interview', ...heard(4, 'You moved this to Interview', 'Waiting for a date') }, d(12, 0));
  submitted({ company: 'Silverlane', role: 'Product Engineer', score: 91, stage: 'final', outcome: 'Offer', ...heard(6, 'You recorded an offer', 'Declined') }, d(30, 0));
  submitted({ company: 'Pemberly', role: 'Platform Engineer', score: 72, stage: 'final', outcome: 'Rejected', ...heard(8, 'You recorded a rejection', 'After the final round') }, d(27, 0));
  jobs.push(makeJob({ company: 'Duskfield', role: 'UI Engineer', score: 69, stage: 'closed', outcome: 'Skipped', updatedAt: d(4, 1), timeline: [{ t: d(4, 3), text: 'Found by the agent, 69% match' }, { t: d(4, 1), text: 'You skipped this application' }] }));
  jobs.push(makeJob({ company: 'Merrowby', role: 'Software Engineer', score: 77, stage: 'closed', outcome: 'Posting closed', updatedAt: d(6, 1), timeline: [{ t: d(6, 4), text: 'Found by the agent, 77% match' }, { t: d(6, 1), text: 'Posting closed before the agent applied' }] }));
  jobs.push(makeJob({ company: 'Greyfriars', role: 'Platform Engineer', score: 64, stage: 'closed', outcome: 'Skipped', updatedAt: d(1, 3), timeline: [{ t: d(1, 5), text: 'Found by the agent, 64% match' }, { t: d(1, 3), text: 'You skipped this application' }] }));
  jobs.push(makeJob({ company: 'Thistledown', role: 'Product Engineer', score: 83, stage: 'closed', outcome: 'Posting closed', updatedAt: d(2, 2), timeline: [{ t: d(2, 6), text: 'Found by the agent, 83% match' }, { t: d(2, 2), text: 'Posting closed before the agent applied' }] }));

  // Dates are relative to today, so the sample never goes stale
  const at = (n, h, m = 0) => { const x = new Date(now + n * DAY); return x.setHours(h, m, 0, 0); }, set = (id, o) => Object.assign(jobs.find(j => j.id === id), o);
  for (const [id, t] of [['thornvale', at(1, 18)], ['hearthstone-health', at(1, 12)], ['meridian-loop', at(2, 15)], ['oxbow', at(4, 23)], ['saltmarsh', at(5, 11, 30)], ['ambergate', at(9, 16)], ['foxglove-studio', at(8, 18)]]) set(id, { dueAt: t });
  for (const [id, t] of [['harbourline', at(0, 23, 59)], ['stripe', at(1, 18)], ['kestrel-labs', at(4, 18)], ['larkspur-health', at(6, 18)], ['tessellate', at(3, 18)]]) set(id, { closes: t });

  const events = [
    { t: ago(1), text: 'Started applying for Senior Frontend Engineer at Latchkey', job: 'latchkey', kind: 'go' },
    { t: ago(6), text: 'Started applying for Product Engineer at Linear', job: 'linear', kind: 'go' },
    { t: ago(4), text: 'Naukri signed the agent out. 2 applications are waiting', job: 'copperleaf', kind: 'stop', issue: 'copperleaf-1' },
    { t: ago(9), text: 'Stripe application needs a manual résumé upload', job: 'stripe', kind: 'stop', issue: 'stripe-1' },
    { t: ago(26), text: 'Kestrel Labs asked 2 questions the agent can’t answer', job: 'kestrel-labs', kind: 'ask', issue: 'kestrel-labs-1' },
    { t: ago(31), text: 'Found 18 roles and lined up 3', kind: 'find' },
    { t: ago(47), text: 'Harbourline stopped at a CAPTCHA', job: 'harbourline', kind: 'stop', issue: 'harbourline-1' },
    { t: ago(27), text: 'Quillstack asked a question your profile doesn’t cover', job: 'quillstack', kind: 'ask', issue: 'quillstack-1' },
    { t: ago(95), text: 'Overstory didn’t confirm the submission', job: 'overstory', kind: 'stop', issue: 'overstory-1' },
    { t: ago(130), text: 'Larkspur Health asked a question your notes don’t cover', job: 'larkspur-health', kind: 'ask', issue: 'larkspur-health-1' },
    { t: ago(165), text: 'Cinderpath needs you to sign in', job: 'cinderpath', kind: 'stop', issue: 'cinderpath-1' },
    { t: ago(210), text: 'Quarrystone sent a code to your email', job: 'quarrystone', kind: 'stop', issue: 'quarrystone-1' },
    { t: ago(240), text: 'You changed the daily limit to 25', kind: 'you' },
    ...jobs.filter(j => j.submittedAt >= midnight).map(j => ({ t: j.submittedAt, text: j.manual ? `You recorded the ${j.company} application as submitted` : `Submitted ${j.role} application at ${j.company}`, job: j.id, kind: 'done' })),
  ].sort((a, b) => b.t - a.t);

  const profile = {
    docs: [
      { id: 'd1', name: RES, type: 'Résumé', size: '184 KB', isDefault: true, t: d(12, 0), sample: true },
      { id: 'd2', name: 'resume_ai_engineer.pdf', type: 'Résumé', size: '191 KB', isDefault: false, t: d(12, 0), sample: true },
      { id: 'd3', name: 'case_study_support_search.pdf', type: 'Case study', size: '2.1 MB', isDefault: false, t: d(9, 0) },
      { id: 'd4', name: 'cover_letter_template.docx', type: 'Cover letter', size: '38 KB', isDefault: false, t: d(8, 0) },
      { id: 'd5', name: 'degree_certificate.pdf', type: 'Certificate', size: '640 KB', isDefault: false, t: d(8, 0) },
    ],
    links: [
      { id: 'l1', label: 'Portfolio', url: 'https://portfolio.example/work' },
      { id: 'l2', label: 'GitHub', url: 'https://github.com/' },
      { id: 'l3', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
      { id: 'l4', label: 'Support search case study', url: 'https://portfolio.example/support-search' },
      { id: 'l5', label: 'Personal site', url: 'https://asha.example' },
    ],
    facts: [
      { id: 'f1', label: 'Current title', value: 'Product engineer', src: 's1' },
      { id: 'f2', label: 'Experience', value: '6 years', src: 's1' },
      { id: 'f3', label: 'Notice period', value: '60 days', src: 's1', alt: { value: '30 days', src: 's2' } },
      { id: 'f4', label: 'Relocation', value: 'Open to Bengaluru', src: 's2' },
      { id: 'f5', label: 'Work authorisation', value: 'India, no sponsorship needed', src: 's2' },
      { id: 'f6', label: 'Expected salary', value: '₹45 lakh a year', src: 's2' },
      { id: 'f7', label: 'Main stack', value: 'TypeScript, React, Python, Postgres', src: 's1' },
      { id: 'f8', label: 'Location', value: 'Pune, India', src: 's1' },
      { id: 'f9', label: 'Education', value: 'B.Tech, Computer Science', src: 's1' },
      { id: 'f10', label: 'Languages', value: 'English, Hindi, Malayalam', src: 's2' },
      { id: 'f11', label: 'Working hours', value: 'IST, flexible until 9 PM', src: 'you' },
      { id: 'f12', label: 'Team size led', value: '3 engineers', src: 'you' },
    ],
    answers: [
      { id: 'a1', title: 'RAG latency tradeoff', text: 'Built retrieval over 40,000 support articles. Reranking raised answer accuracy but doubled response time, so I streamed the first passage early and ran the rerank behind it.', src: 's3' },
      { id: 'a2', title: 'Design system migration', text: 'Moved 60 screens from three component libraries to one over two quarters, with a codemod for the routine changes and a weekly review for the rest.', src: 's1' },
      { id: 'a3', title: 'Why I like small teams', text: 'I do my best work close to customers, where I can take a problem from the first conversation to the shipped fix.', src: 's2' },
      { id: 'a4', title: 'Hardest bug I fixed', text: 'Search results went stale for one customer in fifty. I traced it to a cache key that ignored language, added a test for it and wrote up how to spot the next one.', src: 'you' },
      { id: 'a5', title: 'Working with designers', text: 'I join the first sketch, build a rough version the same week and settle the details in the browser together.', src: 'you' },
      { id: 'a6', title: 'Disagreeing with a manager', text: 'I asked for two days of data before we rebuilt onboarding. It showed one confusing field caused most drop-off, so we fixed that instead.', src: 'you' },
    ],
    prefs: [
      { id: 'p1', label: 'Target roles', value: 'Product engineer, Frontend engineer, AI engineer' },
      { id: 'p2', label: 'Locations', value: 'Remote India, Bengaluru' },
      { id: 'p3', label: 'Minimum salary', value: '₹40 lakh a year' },
      { id: 'p4', label: 'Excluded companies', value: 'None' },
      { id: 'p5', label: 'Daily submission limit', value: '25' },
      { id: 'p6', label: 'Before submitting', value: ASK },
      { id: 'p7', label: 'Tell me', value: TELL[0][0] },
    ],
    sources: [
      { id: 's1', name: RES, kind: 'file', state: 'ready', result: 'Added 4 facts and 1 answer', t: d(12, 0) },
      { id: 's2', name: 'Pasted notes', kind: 'paste', state: 'ready', result: 'Added 3 facts and 1 answer. 1 conflict to check', t: d(3, 0),
        text: 'Notice period: 30 days\nRelocation: Open to Bengaluru\nWork authorisation: India, no sponsorship needed\nExpected salary: ₹45 lakh a year\n\nI do my best work close to customers, where I can take a problem from the first conversation to the shipped fix.' },
      { id: 's3', name: 'case_study_support_search.pdf', kind: 'file', state: 'ready', result: 'Added 1 project', t: d(9, 0) },
      { id: 's4', name: 'scan_certificate.heic', kind: 'file', state: 'failed', result: 'This file type can’t be read', t: d(3, 0) },
    ],
  };

  const reserve = [
    ['Goldcrest', 'Product Engineer', 89], ['Tidepool Labs', 'Frontend Engineer', 84, { step: 1, issue: { type: 'manual', kind: 'login', title: 'Sign-in required', detail: 'This employer only accepts applications from a signed-in account.' } }],
    ['Embervale', 'AI Engineer', 91], ['Rushlight', 'Senior Frontend Engineer', 80], ['Cloverfield Data', 'Product Engineer', 83], ['Windrow', 'UI Engineer', 78],
  ];
  return { v: 4, name: 'Asha', sites: { linkedin: 'on', indeed: 'on', naukri: 'out', direct: 'on' }, chat: [], agent: { status: 'running', since: ago(31), msg: '', msgAt: 0, once: false, nextRun: 0 }, jobs, events, profile, reserve, drafts: {}, savedAt: now };
}

// A new account: built from what the person gave during setup.
function fresh(x) {
  const now = Date.now(), s = seed(), row = (id, label, value) => ({ id, label, value }), ids = x.facts.length;
  const src = { id: 's1', name: x.file, kind: 'file', state: 'ready', result: `Added ${ids} facts`, t: now, text: x.text || '' };
  return Object.assign(s, { name: x.name.split(' ')[0], sites: Object.fromEntries(Object.keys(SITES).map(k => [k, k === 'direct' ? 'on' : 'off'])), jobs: [], reserve: s.reserve.slice(3), chat: [],
    events: [{ t: now, text: 'You finished setting up', kind: 'you' }],
    profile: { formats: [...picksOf(x)], photo: x.photo || '', docs: [{ id: 'd1', name: x.file, type: 'Résumé', size: x.size || '184 KB', isDefault: true, t: now, sample: !x.text, text: x.text }], links: x.link ? [{ id: 'l1', label: 'Portfolio', url: x.link }] : [],
      facts: [...x.facts.filter(f => f.value.trim()).map((f, i) => ({ id: 'f' + i, label: f.label, value: f.value, src: f.edited ? 'you' : 's1' })), ...Object.entries(x.gaps).filter(g => g[1]).map(([label, value], i) => ({ id: 'g' + i, label, value, src: 'you' }))],
      answers: [], sources: [src],
      prefs: [row('p1', 'Target roles', x.roles.join(', ') || 'Any'), row('p2', 'Locations', x.places.join(', ') || 'Anywhere'), row('p3', 'Minimum salary', x.pay ? `₹${x.pay} lakh a year` : 'Not set'), row('p4', 'Excluded companies', 'None'), row('p5', 'Daily submission limit', String(x.limit)), row('p6', 'Before submitting', x.mode === 'review' ? REVIEW : ASK), row('p7', 'Tell me', TELL[0][0])] } });
}
