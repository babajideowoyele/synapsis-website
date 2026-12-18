// Page logic of the DPIA tool. Answers stay in this browser tab (sessionStorage) until the user
// downloads them; nothing is sent anywhere.
import T from './content.en.js';
import ICONS from './icons.js';
import { visible, answered, clean, verdict, risks, overall, todos, changes, sanitize } from './engine.js';
import { scene, exposed } from './scene.js';
import { buildReport, peopleSummary, labels, whyText, todoText, verdictText } from './report.js';
import { docxBlob } from './docx.js';
import { startGlobe } from '../masking-lite/maskot.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const icon = (n) => (ICONS[n] ? `<svg class="ic" viewBox="0 0 ${ICONS[n][0]} ${ICONS[n][1]}" aria-hidden="true"><path fill="currentColor" d="${ICONS[n][2]}"/></svg>` : '');
const STORE = 'synapsis-dpia';
const EXAMPLE = {
    setting: 'classroom', identifiers: ['face', 'voice', 'body', 'place', 'names'], scale: 'some', people: ['children', 'employees'], topics: ['chance'],
    monitor: 'repeated', refuse: 'partly', purpose: ['observe', 'pose'], link: 'no', share: 'restricted', basis: 'consent', where: 'uni',
    mask: 'blur', sound: 'disguise', check: 'all', originals: 'separate', measures: { info: 'done', withdraw: 'planned', access: 'done', encrypt: 'planned', retention: 'planned' },
};

let S = { step: 'start', a: { measures: {} }, meta: {}, versions: [] };
try { const o = JSON.parse(sessionStorage.getItem(STORE)); if (o) S = restore(o); } catch { /* start fresh */ }

function restore(o) {
    const text = (v) => (typeof v === 'string' ? v.slice(0, 300) : '');
    const a = sanitize(T.questions, o.answers || o.a);
    return {
        step: T.questions.some((q) => q.id === o.step) || o.step === 'result' ? o.step : 'start',
        a,
        meta: Object.fromEntries(['uni', 'title', 'lead', 'officer'].map((k) => [k, text(o.meta?.[k])])),
        versions: (Array.isArray(o.versions) ? o.versions : []).slice(0, 200).map((v, i) => ({ v: i + 1, date: text(v.date), note: text(v.note), answers: sanitize(T.questions, v.answers) })),
    };
}
const keep = () => { try { sessionStorage.setItem(STORE, JSON.stringify(S)); } catch { /* private mode */ } };
const A = () => clean(T.questions, S.a);
const steps = () => T.questions.filter((q) => visible(q, A()));
const complete = () => steps().every((q) => answered(q, S.a));

// A university can hand out a link that already contains its name and contact. The part after #
// is read by the browser only and is never sent to a server.
const setup = new URLSearchParams(location.hash.slice(1));
if (setup.get('uni') && !S.meta.uni) S.meta.uni = setup.get('uni').slice(0, 120);
if (setup.get('officer') && !S.meta.officer) S.meta.officer = setup.get('officer').slice(0, 160);

// ---------------------------------------------------------------------------
// Side panel: picture, Maskot, criteria meter
// ---------------------------------------------------------------------------
const EXPOSED = { face: 'faces', voice: 'voices', voicepart: 'what is said', body: 'bodies and clothing', place: 'the place', names: 'names' };

function say(text) {
    $('say').textContent = text;
    const f = $('face'); f.classList.remove('bounce'); void f.offsetWidth; f.classList.add('bounce');
}

function side() {
    const a = A(), e = exposed(a).map((k) => EXPOSED[k]);
    const none = !a.identifiers?.length;
    const cap = none ? 'This picture changes with your answers.' : e.length ? `People can still be recognised by: ${e.join(', ')}.` : 'Nothing you listed is directly visible or audible any more. Movement can still be recognisable.';
    $('scene').innerHTML = scene(a, cap);
    $('caption').textContent = cap;
    const v = verdict(a);
    $('meter').innerHTML = v.criteria.map((c) => `<li class="${c.state}"><span class="dot" aria-hidden="true"></span>${esc(T.criteria[c.id])}<span class="sr">: ${{ yes: 'met', maybe: 'to judge', no: 'not met' }[c.state]}</span></li>`).join('');
    $('count').textContent = `${v.n} of 9${v.u ? `, ${v.u} to judge` : ''}`;
}

// ---------------------------------------------------------------------------
// Screens
// ---------------------------------------------------------------------------
function go(step, focus = true) {
    S.step = step; keep(); render();
    if (focus) { window.scrollTo({ top: 0 }); $('main').querySelector('h1,h2')?.focus({ preventScroll: true }); }
}

function render() {
    document.body.dataset.screen = S.step === 'start' || S.step === 'result' ? S.step : 'question';
    if (S.step === 'result' && !complete()) S.step = steps().find((q) => !answered(q, S.a)).id;
    if (S.step === 'start') start();
    else if (S.step === 'result') result();
    else question(T.questions.find((q) => q.id === S.step));
    side();
}

function start() {
    const going = Object.keys(S.a).length > 1;
    $('main').innerHTML = `
        <h1 tabindex="-1">DPIA for video and audio research</h1>
        <p class="lead">Answer about ${steps().length} questions. You see right away what could identify people in your recordings, which risks remain, and what helps. At the end you download a draft DPIA in Word for your university.</p>
        ${S.meta.uni ? `<p class="note">Prepared for <strong>${esc(S.meta.uni)}</strong>${S.meta.officer ? `. Privacy contact given in this link: ${esc(S.meta.officer)}` : ''}.</p>` : ''}
        <div class="row">
            <button class="primary" id="begin">${going ? 'Continue' : 'Start'}</button>
            <button id="example">See an example</button>
            <button id="open">Open a saved DPIA</button>
            ${going ? '<button id="reset">Start over</button>' : ''}
        </div>
        <p class="small">Your answers stay in this browser tab and disappear when you close it, unless you download them. The page counts visits without cookies and sends nothing else.</p>
        <details class="uni"><summary>Set this up for your university</summary>
            <p>Make a link with your university’s name and privacy contact already filled in, and put it on your own privacy or ethics page.</p>
            <div class="fields">
                <label>University<input id="u-uni" value="${esc(S.meta.uni)}" maxlength="120" autocomplete="organization"></label>
                <label>Privacy contact, for example an email address<input id="u-officer" value="${esc(S.meta.officer)}" maxlength="160"></label>
            </div>
            <button id="u-copy">Copy link</button> <span id="u-done" role="status"></span>
            <label class="wide">Your link<input id="u-link" readonly></label>
        </details>`;
    $('begin').onclick = () => go((steps().find((q) => !answered(q, S.a)) || { id: complete() && going ? 'result' : T.questions[0].id }).id);
    $('example').onclick = () => { if (going && !confirm('This replaces your current answers with an example. Continue?')) return; S = { step: 'result', a: structuredClone(EXAMPLE), meta: { ...S.meta, title: 'Example: teacher gestures in primary school' }, versions: [] }; go('result'); say('This is an example: a study that films a primary school class every week.'); };
    $('open').onclick = () => $('file').click();
    if (going) $('reset').onclick = () => { if (confirm('This removes all your answers. Continue?')) { S = { step: 'start', a: { measures: {} }, meta: { uni: S.meta.uni, officer: S.meta.officer }, versions: [] }; go('start'); } };
    const link = () => { $('u-link').value = `${location.origin}${location.pathname}#${new URLSearchParams({ uni: $('u-uni').value.trim(), officer: $('u-officer').value.trim() })}`; };
    $('u-uni').oninput = $('u-officer').oninput = link; link();
    $('u-copy').onclick = () => copy($('u-link').value, $('u-done'));
}

async function copy(text, status) {
    try { await navigator.clipboard.writeText(text); status.textContent = 'Copied.'; } catch { status.textContent = 'Copying failed. Select the text and copy it by hand.'; }
}

function question(q) {
    const list = steps(), i = list.indexOf(q);
    const cur = S.a[q.id];
    const opt = (o) => {
        const on = q.multi ? (cur || []).includes(o.id) : cur === o.id;
        return `<label class="opt"><input type="${q.multi ? 'checkbox' : 'radio'}" name="${q.id}" value="${o.id}" ${on ? 'checked' : ''}>${icon(o.icon)}<span><span class="t">${esc(o.label)}</span>${o.hint ? `<span class="h">${esc(o.hint)}</span>` : ''}</span></label>`;
    };
    const measure = (o) => `<div class="measure" role="radiogroup" aria-label="${esc(o.label)}"><span class="m">${icon(o.icon)}<span>${esc(o.label)}${o.hint ? `<span class="h">${esc(o.hint)}</span>` : ''}</span></span><span class="seg">${Object.entries(T.measureStates).map(([k, t]) => `<label><input type="radio" name="m_${o.id}" data-m="${o.id}" value="${k}" ${(S.a.measures[o.id] || 'no') === k ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</span></div>`;
    $('main').innerHTML = `
        <div class="steps"><span>${esc(T.chapters[q.chapter])}</span><span>Question ${i + 1} of ${list.length}</span></div>
        <div class="bar"><div style="width:${((i + 1) / list.length) * 100}%"></div></div>
        <h2 tabindex="-1" id="qt">${esc(q.title)}</h2>
        ${q.help ? `<p class="help">${esc(q.help)}</p>` : ''}
        ${q.multi ? '<p class="small">You can pick more than one.</p>' : ''}
        <div class="${q.measures ? 'measures' : 'opts'}" role="group" aria-labelledby="qt">${q.options.map(q.measures ? measure : opt).join('')}</div>
        <div class="row nav"><button id="back">Back</button><button class="primary" id="next">${i === list.length - 1 ? 'See the result' : 'Next'}</button>${complete() && i < list.length - 1 ? '<button id="toresult">To the result</button>' : ''}</div>`;
    const sync = () => {
        $('next').disabled = !answered(q, S.a);
        $('next').textContent = steps().indexOf(q) === steps().length - 1 ? 'See the result' : 'Next';
    };
    $('main').querySelectorAll('input').forEach((el) => {
        el.onchange = () => {
            if (q.measures) {
                if (el.value === 'no') delete S.a.measures[el.dataset.m]; else S.a.measures[el.dataset.m] = el.value;
            } else if (q.multi) {
                let v = [...$('main').querySelectorAll('input:checked')].map((x) => x.value);
                if (q.exclusive) v = el.value === q.exclusive && el.checked ? [q.exclusive] : v.filter((x) => x !== q.exclusive);
                S.a[q.id] = v;
                $('main').querySelectorAll('input').forEach((x) => { x.checked = v.includes(x.value); });
            } else S.a[q.id] = el.value;
            keep(); sync(); side();
            const o = q.options.find((x) => x.id === el.value);
            if (o?.say && el.checked && !q.measures) say(o.say);
        };
    });
    $('back').onclick = () => go(i ? list[i - 1].id : 'start');
    $('next').onclick = () => { const l = steps(), k = l.indexOf(q); go(k === l.length - 1 ? 'result' : l[k + 1].id); };
    if ($('toresult')) $('toresult').onclick = () => go('result');
    sync();
}

const WHATIF = ['mask', 'sound', 'check', 'share', 'originals', 'where'];

function answerText(id, a) {
    if (id !== 'measures') return labels(T, id, a).join('; ') || 'no answer';
    const on = T.questions.find((q) => q.measures).options.filter((o) => a.measures?.[o.id]).map((o) => `${o.label} (${T.measureStates[a.measures[o.id]].toLowerCase()})`);
    return on.join('; ') || 'nothing arranged yet';
}

function live() { // the parts of the result that react to "what if"
    const a = A(), rs = risks(a), end = overall(rs), v = verdict(a);
    const bar = (l, s, lv) => `<span class="rb ${lv}"><span style="width:${(l * s / 16) * 100}%"></span></span>`;
    $('risks').innerHTML = rs.map((r) => {
        const t = T.risks[r.id];
        return `<li><div class="rh"><strong>${esc(t.name)}</strong><span class="lv ${r.levelAfter}">${T.levels[r.levelAfter]}</span></div>
            <p>${esc(t.threat)}</p>
            <div class="rr"><span>Before</span>${bar(r.before, r.severity, r.levelBefore)}<span>${T.levels[r.levelBefore]}</span><span>After</span>${bar(r.after, r.severity, r.levelAfter)}<span>${T.levels[r.levelAfter]}</span></div></li>`;
    }).join('');
    $('overall').innerHTML = end === 'high'
        ? 'At least one risk is still high. Change something above or add measures. If it stays high, the university has to consult the supervisory authority first (GDPR Art. 36).'
        : `Highest remaining risk: <strong>${T.levels[end].toLowerCase()}</strong>, if you carry out everything you planned.`;
    const list = todos(a, T.questions);
    $('todos').innerHTML = list.map((t) => `<li>${esc(todoText(T, t))}${t.planned ? ' <span class="tag">Planned</span>' : ''}</li>`).join('') || '<li>Nothing open. Ask your privacy officer to check this.</li>';
    $('crit').innerHTML = v.criteria.filter((c) => c.state !== 'no').map((c) => `<li><strong>${esc(T.criteria[c.id])}</strong>${c.state === 'maybe' ? ' <span class="tag">To judge</span>' : ''}<br>${esc(whyText(T, a, c))}</li>`).join('') || '<li>None of the nine criteria.</li>';
    $('psum').innerHTML = `<p>${esc(T.people.lead)}</p>` + peopleSummary(T, a, S.meta).map((s) => `<h4>${esc(s.h)}</h4>${s.list ? `<ul>${s.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : s.lines.map((l) => `<p>${esc(l)}</p>`).join('')}`).join('');
    const last = S.versions.at(-1);
    const diff = last ? changes(last.answers, a) : [];
    $('diff').innerHTML = !last ? '' : diff.length
        ? `<h3>Changed since version ${last.v} (${esc(last.date)})</h3><ul>${diff.map((id) => `<li><strong>${esc(T.questions.find((q) => q.id === id)?.title)}</strong><br>${esc(answerText(id, last.answers))} → ${esc(answerText(id, a))}</li>`).join('')}</ul>`
        : `<p>No changes since version ${last.v} (${esc(last.date)}).</p>`;
}

function result() {
    const a = A(), v = verdict(a);
    const sel = (id) => { const q = T.questions.find((x) => x.id === id); return `<label data-w="${id}" ${visible(q, a) ? '' : 'hidden'}>${esc(q.title)}<select id="w-${id}">${q.options.map((o) => `<option value="${o.id}" ${S.a[id] === o.id ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>`; };
    $('main').innerHTML = `
        <section class="verdict ${v.level}"><h1 tabindex="-1">${esc(T.verdicts[v.level].title)}</h1><p>${esc(verdictText(T, v))}</p>
            ${v.hits.length ? `<ul>${v.hits.map((h) => `<li>${esc(T.lists[h].text)} <span class="ref">${esc(T.lists[h].ref)}</span></li>`).join('')}</ul>` : ''}
            <p class="small">This is a first check with fixed rules, not legal advice. Your privacy officer decides.</p></section>
        <details class="box"><summary>Why: the criteria your plan meets</summary><ul id="crit" class="plain"></ul><p class="small">${esc(T.verdictNote)}</p></details>
        <section><h2>Try a different plan</h2><p class="help">Change a choice and watch the picture and the risks. Your DPIA uses what you pick here.</p><div class="whatif">${WHATIF.map(sel).join('')}</div></section>
        <section><h2>Risks for the people recorded</h2><p id="overall" role="status"></p><ul id="risks" class="plain"></ul><p class="small">Estimates from simple rules, meant to start the conversation. “After” counts planned measures as if they were in place.</p></section>
        <section><h2>What to do next</h2><ol id="todos"></ol><button id="edit">Update what you have arranged</button></section>
        <section><h2>Download your DPIA</h2>
            <div class="fields">
                <label>University<input id="m-uni" value="${esc(S.meta.uni)}" maxlength="300" autocomplete="organization"></label>
                <label>Project title<input id="m-title" value="${esc(S.meta.title)}" maxlength="300"></label>
                <label>Project lead and contact<input id="m-lead" value="${esc(S.meta.lead)}" maxlength="300"></label>
                <label>Privacy or data protection officer<input id="m-officer" value="${esc(S.meta.officer)}" maxlength="300"></label>
            </div>
            <p class="small">Optional. These details only go into your own files.</p>
            <div class="row"><button class="primary" id="word">${icon('file-word')} Download Word document</button><button id="save">Save to continue later</button></div>
            <p class="small">The Word document follows the European template (EDPB, 2026). Text that only you can write is marked in yellow. The saved file lets you reopen this DPIA here when the project changes, and shows what is different.</p>
            <div id="diff"></div></section>
        <details class="box"><summary>Text for the people you record</summary><div id="psum"></div><button id="pcopy">Copy text</button> <span id="pdone" role="status"></span></details>
        <section><h2>Open it again when</h2><ul>${T.triggers.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>
        <div class="row nav"><button id="back">Back to the questions</button><button id="home">To the start</button></div>`;
    for (const id of WHATIF) {
        $(`w-${id}`).onchange = (ev) => {
            S.a[id] = ev.target.value;
            // A question that becomes relevant again needs a valid answer: take what its menu shows.
            for (const w of WHATIF) {
                const show = visible(T.questions.find((q) => q.id === w), S.a);
                $('main').querySelector(`[data-w="${w}"]`).hidden = !show;
                if (show && !S.a[w]) S.a[w] = $(`w-${w}`).value;
            }
            keep(); live(); side();
            const o = T.questions.find((q) => q.id === id).options.find((x) => x.id === ev.target.value);
            if (o.say) say(o.say);
        };
    }
    for (const k of ['uni', 'title', 'lead', 'officer']) $(`m-${k}`).oninput = (ev) => { S.meta[k] = ev.target.value; keep(); if (k === 'lead') live(); };
    $('edit').onclick = () => go('measures');
    $('back').onclick = () => go(T.questions[0].id);
    $('home').onclick = () => go('start');
    $('word').onclick = () => { version(); save(docxBlob(buildReport(T, A(), S.meta, S.versions), { footer: T.doc.footer, page: T.doc.page, title: S.meta.title || T.doc.title }), 'docx'); live(); };
    $('save').onclick = () => { version(); save(new Blob([JSON.stringify({ tool: 'synapsis-dpia', format: 1, step: 'result', answers: A(), meta: S.meta, versions: S.versions }, null, 2)], { type: 'application/json' }), 'json'); live(); };
    $('pcopy').onclick = () => copy([T.people.title, T.people.lead, ...peopleSummary(T, A(), S.meta).flatMap((s) => ['', s.h, ...s.lines.map((l) => (s.list ? '- ' : '') + l)])].join('\n'), $('pdone'));
    live();
}

// A new version is logged only when an answer has changed since the last download.
function version() {
    const a = A(), last = S.versions.at(-1);
    const diff = last ? changes(last.answers, a) : [];
    if (last && !diff.length) return;
    const now = new Date(), date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    S.versions.push({ v: S.versions.length + 1, date, note: last ? `Changed: ${diff.map((id) => T.questions.find((q) => q.id === id).title).join(' ')}`.slice(0, 300) : 'First draft', answers: structuredClone(a) });
    keep();
}

function save(blob, ext) {
    const name = (S.meta.title || '').normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
    const l = document.createElement('a');
    l.href = URL.createObjectURL(blob);
    l.download = `${T.doc.file}${name ? `-${name}` : ''}-v${S.versions.length}.${ext}`;
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 10000);
}

$('file').onchange = async (ev) => {
    const f = ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    try {
        const o = JSON.parse(await f.text());
        if (o.tool !== 'synapsis-dpia') throw new Error('other file');
        S = restore(o);
        go('result');
        say('Welcome back. Change what is different now, and I will show you what changed.');
    } catch { say('I cannot read this file. Choose the .json file you saved here, not the Word document.'); }
};

$('theme').onclick = () => window.toggleTheme();
startGlobe($('face'));
$('say').textContent = 'Hi, I’m Maskot. I comment on your choices while you answer. If you are not sure about something, pick “I don’t know yet”.';
render();
