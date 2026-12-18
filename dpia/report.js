// Turns the answers into the blocks of the Word document (see docx.js for the block types).
// The order follows the EDPB DPIA template, version 1.0 (2026).
import { verdict, risks, overall, todos, visible } from './engine.js';

export function labels(T, id, a) {
    const q = T.questions.find((x) => x.id === id);
    return [].concat(a[id] || []).map((v) => q.options.find((o) => o.id === v)?.label).filter(Boolean);
}

export function whyText(T, a, c) {
    return c.why.map((k) => {
        const people = T.questions.find((q) => q.id === 'people');
        const list = (a.people || []).filter((p) => p !== 'adults').map((p) => people.options.find((o) => o.id === p).label.toLowerCase()).join(', ');
        return T.criteriaWhy[k].replace('{list}', list);
    }).join(' ');
}

export const todoText = (T, t) => (t.measure ? T.questions.find((q) => q.measures).options.find((o) => o.id === t.measure).todo : T.todos[t.id]);

export const verdictText = (T, v) => T.verdicts[v.level].text.replace('{n}', v.n).replace('{u}', v.u);

// Plain-language page for the people recorded: [{ h, lines }]
export function peopleSummary(T, a, meta = {}) {
    const P = T.people;
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const protect = [P.maskText[a.mask]];
    if (a.sound) protect.push(P.soundText[a.sound]);
    return [
        { h: P.see, lines: [cap((a.identifiers || []).map((i) => P.identifiers[i]).join(', ')) + '.'] },
        { h: P.use, lines: (a.purpose || []).map((p) => P.purposes[p]) },
        { h: P.mask, lines: protect },
        { h: P.share, lines: [P.shareText[a.share]] },
        { h: P.originals, lines: [P.originalsText[a.originals]] },
        { h: P.choice, lines: [P.choiceText[a.refuse], P.withdraw] },
        { h: P.contact, lines: [P.contactText.replace('{contact}', meta.lead || P.contactGap)] },
        { h: P.ask, lines: P.askItems, list: true },
    ];
}

export function buildReport(T, a, meta = {}, versions = []) {
    const D = T.doc;
    const fill = (s) => ({ t: D.fill.replace('{x}', s), fill: true });
    const val = (s, what) => (s ? s : fill(what));
    const L = (id) => labels(T, id, a).join('; ');
    const cell = (...lines) => ({ lines });
    const v = verdict(a), rs = risks(a), end = overall(rs), list = todos(a, T.questions);
    const m = a.measures || {};
    const mOpts = T.questions.find((q) => q.measures).options;
    const status = (id) => T.measureStates[m[id] || 'no'];
    const mRow = (head, id, extra) => [head, cell(mOpts.find((o) => o.id === id).label, ...(extra ? [extra] : [])), status(id)];
    const has = (k, id) => [].concat(a[k] || []).includes(id);
    const b = [];

    b.push({ title: D.title }, { subtitle: meta.title || D.subtitle }, { p: { t: D.intro, i: true } });
    b.push({ h: 2, text: 'Summary' });
    b.push({ p: [{ t: T.verdicts[v.level].title + '. ', b: true }, verdictText(T, v)] });
    b.push({ p: [{ t: 'Highest remaining risk (estimate, planned measures included): ', b: true }, T.levels[end]] });
    b.push({ p: [{ t: 'Open actions: ', b: true }, String(list.length)] });

    // 0
    b.push({ h: 1, text: '0. Overview of the processing' });
    b.push({ table: [
        ['Item', 'Description'],
        ['0.1 Controller', val(meta.uni, 'name of the university')],
        ['Responsible unit and project lead', val(meta.lead, 'name, department, email')],
        ['Data protection officer or privacy officer', val(meta.officer, 'name and contact')],
        ['0.2 Processors', has('where', 'own') || has('where', 'uni') ? cell('No outside processor, according to the answers.', fill('confirm, also for transcription and storage')) : fill('each outside party, and what it does')],
        ['0.3 Name of the processing', val(meta.title, 'name used in the register of processing activities')],
        ['0.4 Planning', fill('start date and end date')],
        ['Scope of this DPIA', cell('The recording, masking, analysis, sharing and deletion of research video and audio.', fill('anything left out, and why'))],
        ['Will this DPIA be published or shared?', fill('yes or no, and how')],
    ], widths: [3, 6] });
    b.push({ h: 2, text: '0.5 Reasons to carry out this DPIA' });
    if (v.hits.length) {
        b.push({ p: 'The plan resembles these cases for which a DPIA is mandatory. The privacy officer should confirm this.' });
        for (const h of v.hits) b.push({ check: true, text: [{ t: T.lists[h].ref + ': ', b: true }, T.lists[h].text] });
    }
    b.push({ p: 'The nine criteria of the European guidelines (WP248 rev.01):' });
    b.push({ table: [['Criterion', 'Met?', 'Why'], ...v.criteria.map((c) => [T.criteria[c.id], { yes: D.yes, maybe: D.maybe, no: D.no }[c.state], whyText(T, a, c)])], widths: [4, 1.2, 5] });
    b.push({ h: 2, text: 'Version log' });
    b.push({ table: [['Version', 'Date', 'What changed'], ...versions.map((x) => [String(x.v), x.date, x.note])], widths: [1, 1.6, 6] });

    // 1
    b.push({ h: 1, text: '1. Systematic description of the processing' });
    b.push({ h: 2, text: '1.1 Data, purposes and context' });
    const special = [...labels(T, 'topics', a)];
    if (has('people', 'patients')) special.push('Yes: recording someone as a patient shows something about their health');
    special.push(has('purpose', 'recognise') ? 'Yes: biometric data used to identify people' : 'No biometric data: the video is not processed to identify people');
    b.push({ table: [
        ['Question', 'Answer'],
        ['Personal data in the recordings', L('identifiers')],
        ['People recorded', L('people')],
        ['Special categories of data (Art. 9)', { lines: special }],
        ['Purpose: the research question', fill('the research question, and why video or audio is needed to answer it')],
        ['What is done with the recordings', { lines: labels(T, 'purpose', a) }],
        ['Combination with other data', L('link')],
        ['Scale', cell(L('scale'), fill('number of people, hours, sites and duration'))],
        ['Setting', L('setting')],
        ['How people are recorded', L('monitor')],
        ['Transfer outside the EU', has('where', 'cloudout') ? cell('Yes.', fill('country, provider and legal safeguard')) : has('where', 'unsure') ? fill('depends on where the data is processed') : cell('Not planned, according to the answers.', fill('confirm for every tool and sharing partner'))],
    ], widths: [3, 6] });
    b.push({ h: 2, text: '1.2 Steps and means' });
    b.push({ table: [
        ['Step', 'What happens', 'Where and with which tools'],
        ['Collection', L('setting'), fill('camera, microphone, memory cards')],
        ['Transfer', status('encrypt') === T.measureStates.no ? 'From the camera to storage' : 'Encrypted transfer from the camera to storage', fill('how')],
        ['Storage of the originals', L('originals'), fill('location')],
        ['Masking: picture', L('mask'), a.mask === 'none' ? 'Not applicable' : cell(L('where'), fill('tool and version'))],
        ['Masking: sound', L('sound') || 'No voices recorded', a.sound && a.sound !== 'keep' ? fill('tool and version') : 'Not applicable'],
        ['Check of the masked video', L('check') || 'Not applicable: no masking', fill('who')],
        ['Analysis', { lines: labels(T, 'purpose', a) }, fill('software')],
        ['Sharing and archiving', L('share'), fill('archive or platform')],
        ['Deletion', status('retention') === T.measureStates.no ? 'No end date set yet' : 'On a fixed end date', fill('date and person responsible')],
    ], widths: [2.2, 4, 3.6] });

    // 2
    b.push({ h: 1, text: '2. Analysis of the processing' });
    b.push({ h: 2, text: '2.1 Lawfulness' });
    const art6 = { consent: 'Art. 6(1)(a) consent', publictask: 'Art. 6(1)(e) task in the public interest', interest: 'Art. 6(1)(f) legitimate interest' }[a.basis];
    b.push({ table: [
        ['Question', 'Answer'],
        ['Legal basis (Art. 6)', art6 ? cell(art6, fill('justification')) : fill('legal basis and justification')],
        ['Exception for special categories (Art. 9(2))', list.some((t) => t.id === 'art9') ? fill('which exception applies, and why') : has('topics', 'chance') ? fill('what you do if a sensitive topic comes up') : 'Not applicable, according to the answers'],
    ], widths: [3, 6] });
    b.push({ h: 2, text: '2.2 Data minimisation, retention and quality' });
    b.push({ table: [
        ['Data', 'Why it is needed', 'Who receives it', 'Kept until'],
        ['Original recordings', fill('why masked data is not enough'), 'Project team', fill('date')],
        ...(a.mask !== 'none' ? [['Masked recordings', fill('reason')].concat([L('share'), fill('date')])] : []),
        ...(has('purpose', 'pose') ? [['Movement data (pose tracking)', fill('reason')].concat([fill('who'), fill('date')])] : []),
    ], widths: [2.5, 3, 2.5, 1.6] });
    b.push({ h: 2, text: '2.3 Measures' });
    b.push({ table: [
        ['Requirement', 'Measure', 'Status'],
        mRow('Transparency (Art. 12 to 14)', 'info'),
        mRow('Withdrawal, access and erasure (Art. 7, 15 to 17)', 'withdraw'),
        mRow('Storage limitation (Art. 5(1)(e))', 'retention'),
        mRow('Security (Art. 32): access', 'access'),
        mRow('Security (Art. 32): encryption', 'encrypt'),
        mRow('Data breaches (Art. 33 and 34)', 'incident'),
        mRow('Processors and partners (Art. 28)', 'agreement'),
        mRow('Purpose limitation (Art. 5(1)(b))', 'terms'),
        ['Data protection by design (Art. 25)', cell('Picture: ' + L('mask'), ...(a.sound ? ['Sound: ' + L('sound')] : []), ...(a.check ? ['Check: ' + L('check')] : [])), fill('status')],
    ], widths: [3.4, 4.4, 1.6] });

    // 3
    b.push({ h: 1, text: '3. Necessity and proportionality' });
    b.push({ bullet: fill('why the research question cannot be answered without recording people, for example with notes, audio only or existing data') });
    b.push({ bullet: fill('why this masking choice hides as much as the analysis allows') });
    b.push({ bullet: fill('what the research brings to the people recorded and to society, compared with what it asks of them') });

    // 4
    b.push({ h: 1, text: '4. Risk assessment and management' });
    b.push({ h: 2, text: '4.1 Method' });
    b.push({ p: `Likelihood and severity each have four levels. Likelihood: ${T.likelihood.slice(1).join(', ').toLowerCase()}. Severity: ${T.severity.slice(1).join(', ').toLowerCase()}. The two numbers are multiplied: 1 to 3 is low, 4 to 7 is medium, 8 or more is high.` });
    b.push({ p: 'The tool estimated these levels with simple fixed rules. “After” counts measures that are planned as if they were in place. Adjust the estimates with your privacy officer.' });
    b.push({ table: [['Risk', 'How it could happen', 'Consequence for people', 'Before', 'After'], ...rs.map((r) => {
        const t = T.risks[r.id];
        const e = (l, lv) => cell(T.levels[lv], `${T.likelihood[l]}, ${T.severity[r.severity].toLowerCase()}`);
        return [t.name, t.threat, t.impact, e(r.before, r.levelBefore), e(r.after, r.levelAfter)];
    })], widths: [2.2, 2.6, 2.6, 1.5, 1.5] });
    b.push({ h: 2, text: '4.2 Action plan' });
    b.push({ table: [['Action', 'Status', 'Who', 'Before when'], ...list.map((t) => [todoText(T, t), t.planned ? T.measureStates.planned : T.measureStates.no, fill('name'), fill('date')])], widths: [5, 1.3, 1.7, 1.7] });
    b.push({ h: 2, text: '4.3 Review' });
    b.push({ p: 'Open this DPIA again when:' });
    for (const t of T.triggers) b.push({ check: false, text: t });

    // 5
    b.push({ h: 1, text: '5. Involvement of interested parties' });
    b.push({ h: 2, text: '5.1 Advice of the data protection officer' });
    b.push({ p: fill('advice, date, and how it was followed') });
    b.push({ h: 2, text: '5.2 Views of the people recorded, or their representatives' });
    b.push({ p: ['Status: ' + status('views') + '. ', fill('what they said and what changed because of it, or why they were not asked')] });

    // 6
    b.push({ h: 1, text: '6. Conclusion and decision' });
    if (end === 'high') b.push({ p: { t: 'At least one risk is still estimated as high. Add measures. If the risk stays high, the university has to consult the supervisory authority before the recording starts (GDPR Art. 36).', b: true } });
    for (const t of ['Approved: the remaining risks are acceptable.', 'Approved on conditions:', 'The supervisory authority will be consulted (Art. 36).', 'Rejected: the processing must not go ahead.']) b.push({ check: false, text: t });
    b.push({ table: [['Role', 'Name', 'Date and signature'], ['Project lead', val(meta.lead, 'name'), ''], ['Privacy officer or data protection officer', val(meta.officer, 'name'), ''], ['Decision maker for the university', fill('name'), '']], widths: [3, 3, 3] });

    // Annexes
    b.push({ pageBreak: true }, { h: 1, text: 'Annex A. Information for the people recorded' });
    b.push({ p: { t: 'A plain text based on the same answers. Adapt it before use. It does not replace the full information the GDPR asks for in Articles 13 and 14.', i: true } });
    b.push({ h: 2, text: T.people.title }, { p: T.people.lead });
    for (const s of peopleSummary(T, a, meta)) {
        b.push({ p: { t: s.h, b: true } });
        for (const l of s.lines) b.push({ [s.list ? 'bullet' : 'p']: l.includes('[') ? { t: l, fill: true } : l });
    }
    b.push({ h: 1, text: 'Annex B. Answers given in the tool' });
    b.push({ table: [['Question', 'Answer'], ...T.questions.filter((q) => !q.measures && visible(q, a)).map((q) => [q.title, { lines: labels(T, q.id, a) }])], widths: [4, 5] });
    b.push({ h: 1, text: 'Annex C. Sources' });
    for (const s of T.sources) b.push({ bullet: s });
    return b;
}
