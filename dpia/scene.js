// The picture: a camera view that changes with the answers. Everything that can still give a
// person away gets an orange ring; what the masking hides disappears or is covered.

const has = (a, k, ...ids) => ids.some((i) => [].concat(a[k] || []).includes(i));
const RING = '#e8590c';
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${RING}" stroke-width="3" stroke-dasharray="7 5" class="ring"/>`;

const PEOPLE = [
    { x: 118, skin: '#c98f6b', hair: '#2b1d14', shirt: '#1f7a8c', w: 1 },
    { x: 240, skin: '#8a5a3c', hair: '#14110f', shirt: '#d9a441', w: 1 },
    { x: 362, skin: '#f0c9a8', hair: '#8a4b2a', shirt: '#7a5195', w: 1 },
];

function room(a) {
    const s = a.setting;
    const wall = { public: '#cfe3ee', care: '#e3efec', lab: '#e6e6ec', home: '#f1e6d8' }[s] || '#ece9e2';
    let o = `<rect width="480" height="270" fill="${wall}"/><rect y="212" width="480" height="58" fill="${s === 'public' ? '#b9b9b4' : '#cdbfa9'}"/>`;
    if (s === 'classroom') o += '<rect x="140" y="18" width="200" height="62" fill="#2f4f43" stroke="#8a6b45" stroke-width="5"/><path d="M160 42h70M160 58h110" stroke="#e8efe9" stroke-width="3"/>';
    else if (s === 'care') o += '<rect x="196" y="20" width="88" height="54" fill="#fff" stroke="#9db8b1" stroke-width="3"/><path d="M240 30v34M223 47h34" stroke="#c0392b" stroke-width="8"/>';
    else if (s === 'public') o += '<path d="M0 212V96h58v-34h52v150zM350 212V70h62v42h68v100z" fill="#9fb4c0"/><path d="M16 112h12v14H16zM72 80h12v14H72zM372 88h12v14h-12zM430 130h12v14h-12z" fill="#e9f2f6"/>';
    else if (s === 'lab') o += '<rect x="30" y="24" width="84" height="54" fill="#34343c"/><path d="M40 56l16-14 14 10 22-18" stroke="#7fd1ae" stroke-width="3" fill="none"/><path d="M366 78h90M366 48h90" stroke="#9a9aa6" stroke-width="5"/>';
    else if (s === 'work') o += '<rect x="186" y="22" width="108" height="56" fill="#fff" stroke="#8c8c8c" stroke-width="3"/><path d="M204 66V50M224 66V40M244 66V54M264 66V34" stroke="#4a6fa5" stroke-width="9"/>';
    else o += '<rect x="192" y="18" width="96" height="62" fill="#bfe0f2" stroke="#fff" stroke-width="6"/><path d="M240 18v62" stroke="#fff" stroke-width="5"/>';
    return o;
}

function stick(scale, color, ghost) {
    const p = `<g stroke="${color}" stroke-width="${ghost ? 4 : 3}" stroke-linecap="round" fill="none"><path d="M0-52V2M-27-40H27M-27-40l-11 32M27-40l13 28M0 2l-15 46M0 2l15 46"/></g>`;
    const dots = [[0, -82], [0, -52], [-27, -40], [27, -40], [-38, -8], [40, -12], [0, 2], [-15, 48], [15, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${color}"/>`).join('');
    return p + dots;
}

function person(p, i, a) {
    const mask = a.mask;
    const child = has(a, 'people', 'children') && i !== 1;
    const k = child ? 0.74 : 1;
    const showTag = has(a, 'identifiers', 'names') && i === 2 && mask !== 'replace';
    let o = `<g transform="translate(${p.x} ${child ? 178 : 160}) scale(${k})">`;
    if (mask === 'replace') return o + stick(k, ['#0b7285', '#b35c00', '#6741a5'][i], true) + '</g>';
    const covered = mask === 'blur';
    if (covered) {
        o += '<path d="M-24-62a24 26 0 1 1 48 0c0 8-3 14-7 19 18 4 25 16 25 34V56h-84V-9c0-18 7-30 25-34-4-5-7-11-7-19z" fill="#3a3a3a"/>';
    } else {
        o += `<path d="M-18 4h14v46h-14zM4 4h14v46H4z" fill="#3d4654"/><path d="M-34 8v-32c0-14 10-20 20-20h28c10 0 20 6 20 20V8z" fill="${p.shirt}"/><rect x="-7" y="-52" width="14" height="12" fill="${p.skin}"/>`;
        o += `<ellipse cx="0" cy="-74" rx="21" ry="24" fill="${p.skin}"/><path d="M-22-76c0-34 44-34 44 0-6-10-12-13-22-13s-16 3-22 13z" fill="${p.hair}"/>`;
        if (mask === 'face') o += '<rect x="-25" y="-101" width="50" height="54" rx="6" fill="#222"/>';
        else o += '<circle cx="-8" cy="-74" r="2.6" fill="#1b1b1b"/><circle cx="8" cy="-74" r="2.6" fill="#1b1b1b"/><path d="M-8-62q8 7 16 0" stroke="#1b1b1b" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }
    if (has(a, 'purpose', 'pose')) o += `<g opacity=".95">${stick(k, covered ? '#7fe0c3' : '#0b7285')}</g>`;
    if (showTag) o += '<rect x="-2" y="-30" width="34" height="15" fill="#fff" stroke="#222"/><text x="15" y="-18.5" font-size="11" text-anchor="middle" fill="#222" font-family="IBM Plex Sans, sans-serif">Noor</text>';
    // Rings
    if (!mask || mask === 'none') { if (has(a, 'identifiers', 'face')) o += ring(0, -74, 33); }
    if (has(a, 'identifiers', 'body') && !covered) o += `<rect x="-43" y="-47" width="86" height="101" rx="10" fill="none" stroke="${RING}" stroke-width="3" stroke-dasharray="7 5" class="ring"/>`;
    return o + '</g>';
}

export function exposed(a) {
    const e = [];
    const m = a.mask || 'none';
    if (has(a, 'identifiers', 'face') && m === 'none') e.push('face');
    if (has(a, 'identifiers', 'voice') && a.sound !== 'remove') e.push(a.sound === 'disguise' ? 'voicepart' : 'voice');
    if (has(a, 'identifiers', 'body') && (m === 'none' || m === 'face')) e.push('body');
    if (has(a, 'identifiers', 'place') && m !== 'replace') e.push('place');
    if (has(a, 'identifiers', 'names') && (m !== 'replace' || (a.sound && a.sound !== 'remove'))) e.push('names');
    return e;
}

export function scene(a, caption) {
    const replace = a.mask === 'replace';
    let o = replace ? '<rect width="480" height="270" fill="#fbfbf9"/>' : room(a);
    if (has(a, 'identifiers', 'place') && !replace) {
        o += '<g><rect x="396" y="24" width="66" height="26" fill="#1c4e80"/><text x="429" y="42" font-size="13" text-anchor="middle" fill="#fff" font-family="IBM Plex Sans, sans-serif">Room 12</text>'
            + `<rect x="388" y="16" width="82" height="42" rx="8" fill="none" stroke="${RING}" stroke-width="3" stroke-dasharray="7 5" class="ring"/></g>`;
    }
    o += PEOPLE.map((p, i) => person(p, i, a)).join('');
    if (has(a, 'identifiers', 'voice') && a.sound !== 'remove') {
        const name = has(a, 'identifiers', 'names');
        const wave = a.sound === 'disguise'
            ? '<path d="M26 47l8-12 8 12 8-12 8 12 8-12 8 12 8-12 8 12" stroke="#555" stroke-width="3" fill="none"/>'
            : `<text x="62" y="46" font-size="14" text-anchor="middle" fill="#1b1b1b" font-family="IBM Plex Sans, sans-serif">${name ? 'Hi, Noor!' : 'Look here'}</text>`;
        o += `<path d="M18 22h88a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H82l-4 12-12-12H18a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill="#fff" stroke="${a.sound === 'disguise' ? '#555' : RING}" stroke-width="3" ${a.sound === 'disguise' ? '' : 'stroke-dasharray="7 5" class="ring"'}/>${wave}`;
    }
    // Camera frame
    o += '<g stroke="#fff" stroke-width="4" fill="none" style="mix-blend-mode:difference"><path d="M10 34V10h24M446 10h24v24M470 236v24h-24M34 260H10v-24"/></g>';
    o += '<rect x="202" y="244" width="76" height="20" rx="10" fill="#161616"/><circle cx="217" cy="254" r="5" fill="#ff4d4d"/><text x="246" y="258.5" font-size="12" text-anchor="middle" fill="#fff" font-family="IBM Plex Mono, monospace">REC</text>';
    const label = String(caption).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return `<svg viewBox="0 0 480 270" role="img" aria-label="${label}">${o}</svg>`;
}
