// Rules of the DPIA tool. No text and no page code here, so the rules can be read and tested alone.
//
// Sources
// - Nine criteria and the "two criteria, in most cases" rule: WP248 rev.01, section III.B.
// - Cases where a DPIA is always required: GDPR Art. 35(3).
// - Dutch list (nl7 ... nl17): Dutch DPA decision, Staatscourant 2019, 64418.
// - Video is biometric data only when processed to identify people: GDPR Art. 4(14), recital 51.
// - The risk estimates are SYNAPSIS's own simple rules, meant as a starting point for discussion.

const has = (a, key, ...ids) => {
    const v = a[key];
    return Array.isArray(v) ? ids.some((i) => v.includes(i)) : ids.includes(v);
};
const clamp = (n, lo = 1, hi = 4) => Math.max(lo, Math.min(hi, n));

export const VULNERABLE = ['children', 'students', 'patients', 'employees', 'other'];

export function visible(q, a) {
    if (q.when && !Object.entries(q.when).every(([k, ids]) => has(a, k, ...ids))) return false;
    if (q.whenNot && Object.entries(q.whenNot).some(([k, ids]) => has(a, k, ...ids))) return false;
    return true;
}

export function answered(q, a) {
    if (q.measures) return true;
    return Array.isArray(a[q.id]) ? a[q.id].length > 0 : !!a[q.id];
}

// Drop answers to questions that no longer apply, so they cannot influence the result.
export function clean(questions, answers) {
    const a = { ...answers };
    for (const q of questions) if (!visible(q, a)) delete a[q.id];
    return a;
}

// Each criterion: { id, state: 'yes' | 'maybe' | 'no', why: [text keys] }
export function criteria(a) {
    const c = (id, yes, maybe = []) => ({ id, state: yes.length ? 'yes' : maybe.length ? 'maybe' : 'no', why: yes.length ? yes : maybe });
    const when = (cond, key) => (cond ? [key] : []);
    return [
        c('scoring', when(has(a, 'purpose', 'score'), 'scoring')),
        // Decisions count fully only when people are also scored automatically.
        c('decisions', when(has(a, 'purpose', 'decide') && has(a, 'purpose', 'score'), 'decisions'), when(has(a, 'purpose', 'decide'), 'decisions')),
        c('monitoring', [...when(has(a, 'monitor', 'repeated'), 'monitoring_repeated'), ...when(has(a, 'monitor', 'passers'), 'monitoring_passers')]),
        c('sensitive', [
            ...when(has(a, 'topics', 'health', 'special'), 'sensitive_topics'),
            ...when(has(a, 'people', 'patients'), 'sensitive_patients'),
            ...when(has(a, 'purpose', 'recognise'), 'sensitive_bio'),
        ], when(has(a, 'topics', 'chance'), 'sensitive_maybe')),
        c('scale', when(has(a, 'scale', 'big'), 'scale_yes'), when(has(a, 'scale', 'some', 'unsure'), 'scale_maybe')),
        c('matching', when(has(a, 'link', 'unexpected'), 'matching_yes'), when(has(a, 'link', 'unsure'), 'matching_maybe')),
        c('vulnerable', when(has(a, 'people', ...VULNERABLE), 'vulnerable')),
        c('newtech', when(has(a, 'purpose', 'score', 'recognise'), 'newtech_yes'),
            when(has(a, 'purpose', 'pose') || has(a, 'mask', 'face', 'blur', 'replace'), 'newtech_maybe')),
        c('blocking', when(has(a, 'refuse', 'no'), 'blocking')),
    ];
}

// Entries of GDPR Art. 35(3) and the Dutch list that the plan resembles.
export function listHits(a) {
    const big = has(a, 'scale', 'big');
    const systematic = has(a, 'monitor', 'repeated', 'passers');
    const health = has(a, 'topics', 'health') || has(a, 'people', 'patients');
    const bio = has(a, 'purpose', 'recognise');
    const score = has(a, 'purpose', 'score');
    const pub = has(a, 'setting', 'public');
    const hits = [];
    if (score && has(a, 'purpose', 'decide')) hits.push('art35a');
    if (big && (health || bio || has(a, 'topics', 'special'))) hits.push('art35b');
    if (big && pub && systematic) hits.push('art35c');
    if (big && health) hits.push('nl7');
    if (pub && (big || systematic)) hits.push('nl9');
    if (big && has(a, 'monitor', 'repeated', 'passers') && has(a, 'people', 'employees')) hits.push('nl11');
    if (score && (big || systematic)) hits.push('nl15');
    if (big && (score || has(a, 'purpose', 'pose'))) hits.push('nl16');
    if (bio && (big || systematic)) hits.push('nl17');
    return hits;
}

export function verdict(a) {
    const cs = criteria(a);
    const n = cs.filter((c) => c.state === 'yes').length;
    const u = cs.filter((c) => c.state === 'maybe').length;
    const hits = listHits(a);
    const level = hits.length ? 'required' : n >= 2 ? 'should' : n + u >= 1 ? 'ask' : 'unlikely';
    return { level, n, u, hits, criteria: cs };
}

export const riskLevel = (l, s) => (l * s >= 8 ? 'high' : l * s >= 4 ? 'medium' : 'low');

// Estimated risks before and after measures. Planned measures count in "after":
// the to-do list shows what still has to happen for that estimate to hold.
export function risks(a) {
    const m = a.measures || {};
    const on = (id) => (m[id] === 'planned' || m[id] === 'done' ? 1 : 0);
    const audience = { team: 1, restricted: 2, public: 3 }[a.share] || 2;
    let sev = 2;
    if (has(a, 'people', 'children', 'patients', 'other')) sev++;
    if (has(a, 'topics', 'health', 'special') || has(a, 'purpose', 'recognise')) sev++;
    sev = clamp(sev);
    const out = [];
    const add = (id, before, less, s = sev, uses = []) => {
        const b = clamp(before), r = clamp(b - less);
        out.push({ id, severity: s, before: b, after: r, levelBefore: riskLevel(b, s), levelAfter: riskLevel(r, s), uses });
    };

    if (has(a, 'identifiers', 'face', 'body')) {
        const onlyBody = !has(a, 'identifiers', 'face');
        add('face', audience + 1, { none: 0, face: onlyBody ? 0 : 1, blur: 2, replace: 3 }[a.mask] || 0, sev, ['mask']);
    }
    if (has(a, 'identifiers', 'voice')) add('voice', audience + 1, { remove: 3, disguise: 1, keep: 0 }[a.sound] || 0, sev, ['sound']);
    if (has(a, 'identifiers', 'place', 'names', 'body')) {
        // What still gives people away: the place (until the background goes), clothing, names.
        const noSound = !has(a, 'identifiers', 'voice') || a.sound === 'remove';
        const parts = [
            has(a, 'identifiers', 'place') && a.mask === 'replace',
            has(a, 'identifiers', 'body') && has(a, 'mask', 'blur', 'replace'),
            has(a, 'identifiers', 'names') && a.mask === 'replace' && noSound,
        ].filter((_, i) => has(a, 'identifiers', ['place', 'body', 'names'][i]));
        const covered = parts.filter(Boolean).length;
        add('context', audience + 1, covered === parts.length ? 2 : covered ? 1 : 0, sev, ['mask', 'sound']);
    }
    if (a.mask && a.mask !== 'none') add('miss', audience === 1 ? 2 : 3, { all: 2, sample: 1, nobody: 0 }[a.check] || 0, sev, ['check']);
    add('access', has(a, 'where', 'cloudout', 'unsure') ? 4 : 3, on('access') + on('encrypt') + (a.originals === 'delete' ? 1 : 0) - (a.originals === 'together' ? 1 : 0), sev, ['access', 'encrypt', 'originals']);
    add('retention', 3, on('retention') + (has(a, 'originals', 'delete', 'separate') ? 1 : 0), clamp(sev - 1, 2), ['retention', 'originals']);
    const pressed = { free: 2, partly: 3, no: 4 }[a.refuse] || 3;
    add('freedom', pressed, Math.min(on('info') + on('withdraw'), a.refuse === 'no' ? 1 : 2), sev, ['info', 'withdraw']);
    add('misuse', 1 + (audience > 1 ? 1 : 0) + (audience > 2 ? 1 : 0) + (has(a, 'purpose', 'score', 'recognise') ? 1 : 0), on('terms') + (a.mask === 'replace' ? 1 : 0), sev, ['terms', 'mask']);
    if (has(a, 'where', 'cloudeu', 'cloudout', 'unsure')) add('provider', { cloudeu: 2, unsure: 3, cloudout: 4 }[a.where], on('agreement'), sev, ['agreement']);
    return out;
}

// Highest remaining level. "High" means: more measures, or prior consultation (GDPR Art. 36).
export function overall(rs) {
    return rs.some((r) => r.levelAfter === 'high') ? 'high' : rs.some((r) => r.levelAfter === 'medium') ? 'medium' : 'low';
}

// To-do keys in order of importance; the page and the document supply the text.
export function todos(a, questions) {
    const t = [];
    const v = verdict(a);
    if (v.level !== 'unlikely') t.push({ id: 'dpo' });
    if (a.basis === 'unsure') t.push({ id: 'basis' });
    if (a.basis === 'consent' && has(a, 'refuse', 'partly', 'no')) t.push({ id: 'freeconsent' });
    if (has(a, 'people', 'children')) t.push({ id: 'guardian' });
    if (has(a, 'topics', 'health', 'special') || has(a, 'people', 'patients') || has(a, 'purpose', 'recognise')) t.push({ id: 'art9' });
    if (a.where === 'cloudout') t.push({ id: 'transfer' });
    if (a.where === 'unsure') t.push({ id: 'where' });
    if (a.mask && a.mask !== 'none' && a.check !== 'all') t.push({ id: 'check' });
    if (has(a, 'identifiers', 'names') && a.sound && a.sound !== 'remove') t.push({ id: 'names' });
    if (a.originals === 'unsure' || a.originals === 'together') t.push({ id: 'originals' });
    const m = a.measures || {};
    for (const o of questions.find((q) => q.measures).options) {
        const outside = has(a, 'where', 'cloudeu', 'cloudout', 'national', 'unsure') || has(a, 'share', 'restricted');
        if (o.id === 'agreement' && !outside) continue;
        if (o.id === 'terms' && a.share === 'team') continue;
        if (m[o.id] !== 'done') t.push({ id: 'm_' + o.id, measure: o.id, planned: m[o.id] === 'planned' });
    }
    return t;
}

// Question ids whose answer differs between two versions.
export function changes(before, after) {
    const norm = (v) => (Array.isArray(v) ? [...v].sort().join() : v && typeof v === 'object' ? JSON.stringify(Object.entries(v).sort()) : v || '');
    return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => norm(before[k]) !== norm(after[k]));
}

// Accept only known questions and options from a saved file.
export function sanitize(questions, raw) {
    const a = {};
    for (const q of questions) {
        const v = raw?.[q.id], ids = q.options.map((o) => o.id);
        if (q.measures) {
            a[q.id] = {};
            for (const id of ids) if (['planned', 'done'].includes(v?.[id])) a[q.id][id] = v[id];
        } else if (q.multi) {
            if (Array.isArray(v)) a[q.id] = ids.filter((i) => v.includes(i));
        } else if (ids.includes(v)) a[q.id] = v;
    }
    return a;
}
