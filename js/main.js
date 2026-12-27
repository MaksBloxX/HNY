(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FUSE_SECONDS = 5;

/* The words live in text.js: TEXT and DEPT */
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'bn';
const num = (v) => lang === 'bn' ? String(v).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : String(v);
const say = (t) => t.replace(/\{old\}/g, num(oldYear)).replace(/\{new\}/g, num(newYear));

/* From July on we look ahead to the next year. Until June we celebrate the current one. */
const now = new Date();
const newYear = now.getFullYear() + (now.getMonth() >= 6 ? 1 : 0);
const oldYear = newYear - 1;
const midnight = new Date(newYear, 0, 1).getTime();
document.title = 'Happy New Year ' + newYear + ' | ' + DEPT;

/* ================= SOUND ================= */
let ac = null, master = null, music = null, noise = null, muted = false, tuneDue = false;

function initAudio() {
    if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createGain();
        master.gain.value = muted ? 0 : 0.7;
        const comp = ac.createDynamicsCompressor();
        master.connect(comp);
        comp.connect(ac.destination);
        noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
}
/* Notes queued while the browser still blocks sound would all play at once later, so skip them. */
const audible = () => ac && ac.state === 'running';

function tone(freq, t, dur, vol, type = 'triangle', to = freq, bus = master) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
}

function hush(t, dur, vol, type, f0, f1 = f0) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true;
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random()); s.stop(t + dur);
    return s;
}

const sfx = {
    tick(n) { if (audible()) tone(n === 1 ? 1175 : 784, ac.currentTime, 0.16, 0.22, 'square'); },
    fizz() { return audible() ? hush(ac.currentTime, FUSE_SECONDS + 1.5, 0.09, 'highpass', 4200, 6500) : null; },
    whoosh(v = 0.3, d = 0.9) { if (audible()) hush(ac.currentTime, d, v, 'bandpass', 500, 3200); },
    boom(v = 0.4) {
        if (!audible()) return;
        const t = ac.currentTime;
        tone(130, t, 0.5, v, 'sine', 38);
        hush(t, 0.55, v * 0.7, 'lowpass', 1500, 160);
        for (let i = 0; i < 7; i++) hush(t + 0.25 + Math.random() * 0.6, 0.03, v * 0.22, 'highpass', 3500);
    },
    thud() { if (audible()) { tone(110, ac.currentTime, 0.32, 0.8, 'sine', 32); hush(ac.currentTime, 0.12, 0.35, 'lowpass', 700); } },
    pop() { if (audible()) { tone(420, ac.currentTime, 0.1, 0.3, 'sine', 90); tone(1319, ac.currentTime + 0.06, 0.4, 0.1); } },
    voice(old) { if (audible()) { const f = old ? rand(150, 205) : rand(430, 610); tone(f, ac.currentTime, old ? .1 : .07, old ? .2 : .13, 'triangle', f * (old ? .86 : 1.14)); } },
    snap() { if (audible()) { hush(ac.currentTime, .07, .22, 'highpass', 2600); tone(988, ac.currentTime + .05, .3, .1); } },
    note(i) { if (audible()) tone([523, 659, 784, 1047][i], ac.currentTime, 0.5, 0.25); }
};

/* Auld Lang Syne: [semitones from F4, beats] */
const TUNE = [
    [-5, 1], [0, 1.5], [0, .5], [0, 1], [4, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [0, .5], [4, 1], [7, 1], [9, 3],
    [9, 1], [7, 1.5], [4, .5], [4, 1], [0, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [-3, .5], [-3, 1], [-5, 1], [0, 3],
    [9, 1], [7, 1.5], [4, .5], [4, 1], [0, 1], [2, 1.5], [0, .5], [2, 1], [9, 1], [7, 1.5], [4, .5], [4, 1], [7, 1], [9, 3],
    [9, 1], [7, 1.5], [4, .5], [4, 1], [0, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [-3, .5], [-3, 1], [-5, 1], [0, 3]
];
const BASS = [[0, 4, 7], [-5, 2, 5], [0, 4, 7], [5, 9, 12], [0, 4, 7], [-5, 2, 5], [-2, 2, 5], [0, 4, 7]];

const BEAT = 0.56;

function playTune() {
    tuneDue = !audible();
    if (tuneDue) return;
    stopTune();
    beatAt = clock + .05 + BEAT;
    beatN = 0;
    music = ac.createGain();
    music.gain.value = 0.5;
    music.connect(master);
    const f = (s) => 349.23 * Math.pow(2, s / 12), beat = BEAT;
    let t = ac.currentTime + 0.05;
    const bar1 = t + beat;
    TUNE.forEach(([s, b]) => {
        tone(f(s), t, b * beat + 0.5, 0.34, 'triangle', f(s), music);
        tone(f(s + 12), t, b * beat + 0.2, 0.07, 'sine', f(s + 12), music);
        t += b * beat;
    });
    for (let bar = 0; bar < 16; bar++) {
        const ch = BASS[bar % 8], b0 = bar1 + bar * 4 * beat;
        tone(f(ch[0] - 24), b0, 1.1, 0.3, 'triangle', f(ch[0] - 24), music);
        [1, 2, 3].forEach((k) => ch.forEach((n) => tone(f(n - 12), b0 + k * beat, 0.3, 0.05, 'triangle', f(n - 12), music)));
    }
}
function stopTune() { tuneDue = false; if (music) { music.disconnect(); music = null; } }

/* ================= DIGIT CHARACTERS ================= */
/* d: the stroke, eyes: [x1, y1, x2, y2], hat: [x, y, tilt] */
const GLYPH = {
    0: { d: 'M52 24C32 24 26 46 26 70C26 94 32 116 52 116C72 116 78 94 78 70C78 46 72 24 52 24Z', eyes: [41, 28, 63, 28], hat: [52, 7, 0] },
    1: { d: 'M34 44L56 26L56 116', eyes: [45, 36, 67, 36], hat: [58, 9, 8] },
    2: { d: 'M27 46C27 16 77 16 77 46C77 72 30 84 27 116L79 116', eyes: [41, 27, 63, 27], hat: [52, 6, -6] },
    3: { d: 'M28 34C40 18 76 22 74 46C73 62 58 67 46 68C62 68 80 76 78 94C76 122 36 124 24 104', eyes: [42, 27, 64, 28], hat: [53, 6, 5] },
    4: { d: 'M66 116L66 26L24 86L84 86', eyes: [53, 42, 75, 42], hat: [66, 8, 6] },
    5: { d: 'M76 27L34 27L30 64C46 54 80 58 78 88C76 122 36 124 24 104', eyes: [43, 28, 65, 28], hat: [54, 9, 5] },
    6: { d: 'M74 25C44 24 23 56 23 84C23 128 82 128 82 88C82 56 40 54 25 76', eyes: [39, 41, 60, 31], hat: [56, 9, -14], w: 29 },
    7: { d: 'M25 27L79 27C62 52 50 84 46 116', eyes: [41, 28, 63, 28], hat: [52, 9, 7] },
    8: { d: 'M52 68C24 60 26 24 52 24C78 24 80 60 52 68C18 76 20 117 52 117C84 117 86 76 52 68Z', eyes: [41, 27, 63, 27], hat: [52, 7, 0], w: 30 },
    9: { d: 'M77 52C74 80 26 80 26 50C26 16 76 16 78 50C80 82 66 108 40 116', eyes: [41, 27, 63, 27], hat: [52, 6, -5], w: 30 }
};
const COLORS = [['#ff5d73', '#c93650'], ['#ffd23f', '#d69a12'], ['#3ddbc1', '#1b9c8d'], ['#ff8a3c', '#cf5a18']];
const TIRED = ['#a7b3c7', '#74819a'];

const ROCKET = `
    <g stroke-linejoin="round">
        <path class="flame" d="M38 138Q34 168 52 192Q70 168 66 138Z" fill="#ffd23f" stroke="#ff8a3c" stroke-width="7"/>
        <g fill="#fff4dc" stroke="#fff4dc" stroke-width="16"><path d="M30 -2Q52 -48 74 -2V126H30ZM30 88L-6 134H30ZM74 88L110 134H74ZM40 126h24v13H40Z"/></g>
        <g stroke="#0d1729" stroke-width="5">
            <path d="M31 88L-6 134H34ZM73 88L110 134H70Z" fill="#ffd23f"/>
            <path d="M40 124h24v15H40Z" fill="#4a5670"/>
            <path d="M30 -2H74V126H30Z" fill="#e23c3c"/>
            <path d="M30 -2Q52 -48 74 -2Z" fill="#fff4dc"/>
        </g>
    </g>`;

function makeDigit(ch, slot, old) {
    const g = GLYPH[ch], [c, dark] = old ? TIRED : COLORS[slot % 4];
    const [x1, y1, x2, y2] = g.eyes, [hx, hy, hr] = g.hat, w = g.w || 34;
    const el = document.createElement('div');
    el.className = 'digit';
    el.style.left = `calc(var(--u) * ${12 + slot * 104})`;
    const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#0d1729" stroke-width="3.5"/>
        <g class="pupil"><circle cx="${x}" cy="${y}" r="5.4" fill="#0d1729"/><circle cx="${x + 1.8}" cy="${y - 2}" r="1.7" fill="#fff"/></g>`;
    const lid = (x, y) => `<path class="lid" d="M${x - 11} ${y}A11 11 0 0 1 ${x + 11} ${y}Z" fill="${dark}" stroke="#0d1729" stroke-width="3.5" stroke-linejoin="round"/>
        <g class="shut"><circle cx="${x}" cy="${y}" r="11" fill="${dark}" stroke="#0d1729" stroke-width="3.5"/><path d="M${x - 7} ${y + 2}q7 6 14 0" fill="none" stroke="#0d1729" stroke-width="3.5" stroke-linecap="round"/></g>`;
    const tear = (x, y) => `<path class="tear" d="M${x} ${y + 9}q-6 9 0 13q6 -4 0 -13Z" fill="#8fd8ff" stroke="#0d1729" stroke-width="2.5" stroke-linejoin="round"/>`;
    el.innerHTML = `<svg viewBox="0 0 104 142" aria-hidden="true">
        ${old ? ROCKET : ''}
        <g${old ? ' transform="translate(5 -5) scale(.9)"' : ''}>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="${g.d}" stroke="#fff4dc" stroke-width="${w + 18}"/>
            <path d="${g.d}" stroke="#0d1729" stroke-width="${w + 10}"/>
            <path d="${g.d}" stroke="#0d1729" stroke-width="${w + 10}" transform="translate(0 5)"/>
            <path d="${g.d}" stroke="${dark}" stroke-width="${w}" transform="translate(0 5)"/>
            <path class="hit" d="${g.d}" stroke="${c}" stroke-width="${w}"/>
        </g>
        <g class="eyes" style="animation-delay:${-rand(0, 4.6)}s">${eye(x1, y1)}${eye(x2, y2)}${old ? lid(x1, y1) + lid(x2, y2) : ''}</g>
        ${old ? tear(x1, y1) + tear(x2, y2) + '<g transform="translate(92 14)"><g class="zzz"><text>z</text><text>z</text><text>z</text></g></g>' : ''}
        </g>
        ${old ? '' : `<g transform="translate(${hx} ${hy}) rotate(${hr})"><g class="hat" stroke="#0d1729" stroke-width="4" stroke-linejoin="round">
            <path d="M-17 0L0 -38L17 0Q0 7 -17 0Z" fill="${COLORS[(slot + 2) % 4][0]}"/>
            <path d="M-10.500 -14.500L11.500 -12" stroke="#fff4dc" stroke-width="5"/>
            <circle cy="-39" r="6" fill="#fff4dc"/></g></g>`}
    </svg>`;
    const d = { el, slot, old, x: 12 + slot * 104 + (x1 + x2) / 2, y: (y1 + y2) / 2, pupils: [...el.querySelectorAll('.pupil')], hat: el.querySelector('.hat'), px: 0, py: 0 };
    el.querySelector('.hit').addEventListener('click', () => {
        initAudio();
        if (state === 'welcome') return begin();
        if (state === 'story') return advance();
        if (old && state === 'ready') return strike();
        if (state !== 'party') return;
        sfx.note(slot);
        hop(d, 26);
    });
    $('stage').insertBefore(el, $('fuse'));
    return d;
}

const oldS = String(oldYear), newS = String(newYear);
const digits = [], leaving = [], arriving = [];
[...newS].forEach((ch, i) => {
    const changed = oldS[i] !== ch;
    if (changed) leaving.push(makeDigit(oldS[i], i, true));
    const d = makeDigit(ch, i, false);
    if (changed) arriving.push(d);
    digits.push(d);
});

function hop(d, h, delay = 0) {
    if (calm) return;
    const y = (n) => `translateY(calc(var(--u) * ${-n}))`;
    d.el.animate([
        { transform: 'scale(1, 1)', easing: 'ease-out' },
        { transform: 'scale(1.12, .84)', offset: .16, easing: 'cubic-bezier(.2,.7,.4,1)' },
        { transform: `${y(h)} scale(.94, 1.08)`, offset: .48, easing: 'cubic-bezier(.6,0,.8,.3)' },
        { transform: 'scale(1.14, .82)', offset: .78 },
        { transform: 'scale(.97, 1.04)', offset: .9 },
        { transform: 'scale(1, 1)' }
    ], { duration: 620, delay });
}

/* ================= SIZES AND CITY ================= */
const sky = $('skyfx').getContext('2d'), front = $('frontfx').getContext('2d');
let tilted = false, tiltEnd = 0, W = 0, H = 0, U = 1, S = 1, wallTop = 0, stageRect = null, cityW = 0, cityH = 0, rise = 0;

function resize() {
    W = innerWidth; H = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, Math.min(W, H) < 500 ? 1.5 : 2); /* fewer pixels on phones */
    [sky, front].forEach((c) => {
        c.canvas.width = Math.round(W * dpr);
        c.canvas.height = Math.round(H * dpr);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    S = clamp(Math.min(W, H) / 700, .58, 1.35);
    measure();
    placeMemos();
    if (W !== cityW || Math.abs(H - cityH) > 120) {
        cityW = W; cityH = H;
        settle();
        buildCity();
    }
    fitBubble();
    if (tilted) fitLetter();
}
function measure() {
    stageRect = $('stage').getBoundingClientRect();
    U = stageRect.width / 440;
    wallTop = stageRect.bottom;
}

function buildCity() {
    let seed = 71;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const k = clamp(U * 1.05, .85, 1.75), tall = H > W ? 1.35 : 1;
    const size = (svg, h) => { svg.setAttribute('width', W); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${W} ${h}`); };

    let out = '';
    for (let i = 0, n = Math.round(W * H / 11000); i < n; i++)
        out += `<circle class="star${r() < .25 ? ' tw' : ''}" cx="${(r() * W).toFixed(1)}" cy="${(r() * H * .55).toFixed(1)}" r="${(.6 + r() * 1.1).toFixed(2)}" opacity="${(.35 + r() * .5).toFixed(2)}" style="animation-delay:${(-r() * 4).toFixed(1)}s"/>`;
    size($('stars'), H * .6);
    $('stars').innerHTML = out;

    /* Enough to bring the roofs, and the people on them, above the party hats */
    rise = H > W ? Math.round(Math.min(180 * U + 14, H * .25)) : 0;
    $('scene').style.setProperty('--rise', rise + 'px');

    const FH = 230 * k * tall + rise;
    out = '';
    for (let x = -10; x < W + 10;) {
        const w = (30 + r() * 46) * k, h = (70 + r() * 78) * k * tall + rise;
        out += `<rect x="${x}" y="${FH - h}" width="${w + 1}" height="${h}"/>`;
        if (r() < .3) out += `<rect x="${x + w * .3}" y="${FH - h - 9 * k}" width="${w * .35}" height="${10 * k}"/>`;
        if (r() < .16) out += `<rect x="${x + w * .5}" y="${FH - h - 34 * k}" width="${2 * k}" height="${36 * k}"/>`;
        x += w;
    }
    size($('far'), FH);
    $('far').innerHTML = `<g fill="#1a4d69">${out}</g>`;

    const NH = 260 * k + rise, TH = 110 * k;
    out = '';
    let i = 0, trees = '';
    for (let x = -16 * k; x < W + 10; i++) {
        const w = (54 + r() * 48) * k, edge = Math.min(1, Math.abs(x + w / 2 - W / 2) / (W / 2));
        const h = (34 + r() * 30 + 92 * edge * edge * (W > H ? 1 : .55)) * k + rise, y = NH - h;
        out += `<rect x="${x}" y="${y}" width="${w + 1}" height="${h}" fill="${['#0f2f4b', '#0b2740', '#133856'][i % 3]}"/>`;
        out += `<rect x="${x - 2 * k}" y="${y - 3 * k}" width="${w + 5 * k}" height="${5 * k}" fill="#081d33"/>`;
        const cols = Math.floor((w - 8 * k) / (13 * k)), pad = (w - cols * 13 * k + 6 * k) / 2;
        for (let cy = y + 10 * k; cy < NH - 4; cy += 15 * k)
            for (let c = 0; c < cols; c++)
                out += `<rect class="win${r() < .3 ? '' : ' off'}" x="${(x + pad + c * 13 * k).toFixed(1)}" y="${cy.toFixed(1)}" width="${7 * k}" height="${8 * k}" rx="1" style="transition-delay:${(r() * 1.6).toFixed(2)}s"/>`;
        const kind = i % 5, m = x + w * (.3 + r() * .3);
        if (kind === 0) out += `<g fill="#081d33"><path d="M${m} ${y - 2 * k}v${-8 * k}h${18 * k}v${8 * k}" stroke="#081d33" stroke-width="${2 * k}" fill="none"/><rect x="${m - k}" y="${y - 27 * k}" width="${20 * k}" height="${19 * k}" rx="${3 * k}"/><rect x="${m + 5 * k}" y="${y - 30 * k}" width="${8 * k}" height="${4 * k}"/></g>`;
        if (kind === 1 || kind === 3 || (rise && kind === 4)) for (let p = 0; p < 3; p++) {
            const px = x + w * (.2 + p * .26), s = k * (.8 + r() * .35) * (rise ? 1.3 : 1), b = y - 2 * k;
            out += `<g class="fan" style="animation-delay:${(-r()).toFixed(2)}s"><circle cx="${px}" cy="${b - 16 * s}" r="${4 * s}"/><path d="M${px - 4 * s} ${b}v${-9 * s}q${4 * s} ${-5 * s} ${8 * s} 0v${9 * s}z"/><path d="M${px - 3 * s} ${b - 9 * s}l${-5 * s} ${-10 * s}M${px + 3 * s} ${b - 9 * s}l${5 * s} ${-10 * s}" stroke="#071a33" stroke-width="${2.2 * s}" stroke-linecap="round"/></g>`;
        }
        if (kind === 2) out += `<path d="M${m} ${y}l${6 * k} ${-46 * k}l${6 * k} ${46 * k}M${m + 1.500 * k} ${y - 14 * k}h${9 * k}M${m + 3 * k} ${y - 28 * k}h${6 * k}" stroke="#081d33" stroke-width="${2 * k}" fill="none"/><circle class="beacon" cx="${m + 6 * k}" cy="${y - 47 * k}" r="${2.4 * k}"/>`;
        if (kind === 4) out += `<path d="M${x + 6 * k} ${y}v${-20 * k}M${x + w - 6 * k} ${y}v${-20 * k}M${x + 6 * k} ${y - 19 * k}Q${x + w / 2} ${y - 12 * k} ${x + w - 6 * k} ${y - 19 * k}" stroke="#081d33" stroke-width="${1.800 * k}" fill="none"/><path d="M${x + w * .28} ${y - 16 * k}h${9 * k}v${11 * k}h${-9 * k}z" fill="#c9536a"/><path d="M${x + w * .52} ${y - 15.500 * k}h${12 * k}v${8 * k}h${-12 * k}z" fill="#d9b45a"/>`;
        if (r() < .55) {
            const tx = x + w, s = k * (.75 + r() * .45), b = TH - 30 * s, c = i % 2 ? ' b' : '';
            trees += `<g class="tree${c}"><rect x="${tx - 3 * s}" y="${b}" width="${6 * s}" height="${40 * s}" fill="#071a33"/><circle cx="${tx - 15 * s}" cy="${b - 6 * s}" r="${17 * s}"/><circle cx="${tx + 15 * s}" cy="${b - 5 * s}" r="${18 * s}"/><circle cx="${tx}" cy="${b - 22 * s}" r="${20 * s}"/>`;
            [[-20, -4], [-6, -20], [9, -30], [17, -8], [3, 2]].forEach(([a, e]) => { trees += `<ellipse class="mango" cx="${tx + a * s}" cy="${b + e * s}" rx="${2.500 * s}" ry="${3.500 * s}"/>`; });
            trees += '</g>';
        }
        x += w;
    }
    size($('near'), NH);
    $('near').innerHTML = out;
    size($('trees'), TH);
    $('trees').innerHTML = trees;

    /* Fairy lights along the edge of the roof */
    const gap = clamp(W / 26, 24, 46), drop = 7 * U;
    let wire = 'M0 0', lamps = '';
    for (let x = 0, j = 0; x < W; x += gap * 2, j++) {
        wire += `Q${x + gap} ${drop * 2} ${x + gap * 2} 0`;
        [.25, .75].forEach((q, n) => { lamps += `<circle class="bulb" cx="${x + gap * 2 * q}" cy="${drop * .75 + 3.500 * U}" r="${3.900 * U}" stroke="#0d1729" stroke-width="${1.600 * U}" style="animation-delay:${-((j * 2 + n) % 3) * .5}s"/>`; });
    }
    size($('bulbs'), drop * 2);
    $('bulbs').innerHTML = `<path d="${wire}" fill="none" stroke="#0d1729" stroke-width="${1.800 * U}"/>${lamps}`;
}

/* ================= FIREWORKS ================= */
const PAIRS = [['#ff5d73', '#ffd9a0'], ['#ffd23f', '#fff6d8'], ['#3ddbc1', '#d7fff5'], ['#ff8a3c', '#ffe08a'], ['#7cc6ff', '#ffffff'], ['#ff8fd0', '#ffe3f3']];
const sparks = [], rockets = [], flashes = [], puffs = [], bits = [];
let lastBurst = null;

/* over: drawn in front of the fanush, so that a word can always be read */
function spark(x, y, vx, vy, color, life, w, g = 85, drag = 1.7, tail = .07, over = false) {
    sparks.push({ x, y, vx, vy, color, life, max: life, w: w * S, g: g * S, drag, tail, over });
}

function burst(x, y, kind = pick(['peony', 'peony', 'ring', 'willow', 'heart', 'double']), power = 1) {
    const [a, b] = pick(PAIRS), n = calm ? .5 : 1;
    const ray = (ang, sp, c, life, w, g, drag, tail) => spark(x, y, Math.cos(ang) * sp * S * power, Math.sin(ang) * sp * S * power, c, life, w, g, drag, tail);
    if (kind === 'willow') {
        for (let i = 0; i < 60 * n; i++) ray(rand(0, 6.283), rand(80, 340), i % 4 ? '#ffc55a' : '#fff0c4', rand(1.7, 2.5), 2.8, 120, 1.5, .15);
    } else if (kind === 'ring') {
        const m = Math.round(38 * n), tilt = rand(.35, 1), rot = rand(0, 3);
        for (let i = 0; i < m; i++) {
            const t = i / m * 6.283, cx = Math.cos(t), cy = Math.sin(t) * tilt;
            spark(x, y, (cx * Math.cos(rot) - cy * Math.sin(rot)) * 400 * S * power, (cx * Math.sin(rot) + cy * Math.cos(rot)) * 400 * S * power, a, 1.25, 4.5, 60);
        }
        for (let i = 0; i < 18 * n; i++) ray(rand(0, 6.283), rand(40, 150), b, 1.1, 3.4);
    } else if (kind === 'heart') {
        const m = Math.round(44 * n);
        for (let i = 0; i < m; i++) {
            const t = i / m * 6.283;
            spark(x, y, 16 * Math.pow(Math.sin(t), 3) * 21 * S * power, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 21 * S * power, '#ff6f8b', 1.5, 4.5, 45, 1.7, .03);
        }
    } else {
        const m = Math.round((kind === 'double' ? 44 : 58) * n);
        for (let i = 0; i < m; i++) ray(i / m * 6.283 + rand(-.06, .06), rand(330, 440), a, rand(1.1, 1.6), 4.2);
        for (let i = 0; i < 28 * n; i++) ray(rand(0, 6.283), rand(90, 230), kind === 'double' ? pick(PAIRS)[0] : b, rand(.9, 1.3), 3.6);
    }
    flashes.push({ x, y, r: 210 * S * power, color: a, life: .3, max: .3 });
    lastBurst = { x, y, t: clock };
}

/* Fireworks that spell something: sample the word, then throw one spark at every point. */
const wordShapes = {}, HEART = '\u2665';
function wordBurst(word, x, y, width, big, over) {
    if (!wordShapes[word]) {
        const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
        c.width = 420; c.height = 120;
        g.font = "500 92px 'Fredoka', 'Arial Rounded MT Bold', sans-serif";
        g.textAlign = 'center'; g.textBaseline = 'middle';
        if (word === HEART) g.fill(new Path2D('M210 114C150 74 150 34 162 20C178 2 204 10 210 32C216 10 242 2 258 20C270 34 270 74 210 114Z'));
        else g.fillText(word, 210, 62);
        const px = g.getImageData(0, 0, 420, 120).data, pts = [];
        let lo = 420, hi = 0;
        for (let j = 0; j < 120; j += 5) for (let i = 0; i < 420; i += 5) if (px[(j * 420 + i) * 4 + 3] > 130) { pts.push([i - 210, j - 60]); lo = Math.min(lo, i); hi = Math.max(hi, i); }
        wordShapes[word] = { pts, w: hi - lo || 1 };
    }
    const { pts, w } = wordShapes[word], fit = Math.min(width / w, 2.2, H * (big ? .24 : .15) / 70), k = fit * 3.4 / S, [a, b] = word === HEART ? ['#ff5d7f', '#ffc2d0'] : pick(PAIRS);
    pts.forEach(([px, py], i) => spark(x, y, px * k * S, py * k * S, i % 5 ? a : b, rand(2.1, 2.9), clamp(fit * 4.6, 2.4, 9) / S, 12, 3.4, .012, over));
    flashes.push({ x, y, r: width * .7, color: a, life: .35, max: .35 });
    lastBurst = { x, y, t: clock };
}

function shoot(x, y, sound = true) {
    const sx = clamp(x + rand(-60, 60) * S, 10, W - 10), sy = wallTop - 30 * U;
    rockets.push({ sx, sy, x: sx, y: sy, tx: x, ty: Math.min(y, sy - 60), t: 0, dur: clamp((sy - y) / 900, .35, .8), sound, color: pick(PAIRS)[0] });
    if (sound) sfx.whoosh(.07, .5);
}

function puff(x, y, vx, vy, r, life, color = '#e9e2d6') { puffs.push({ x, y, vx, vy, r, life, max: life, color }); }

function confetti(x, y, n) {
    if (calm) n *= .4;
    for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI, 0), sp = rand(200, 980) * S;
        bits.push({ x, y, vx: Math.cos(a) * sp * 1.1, vy: Math.sin(a) * sp, w: rand(7, 12) * S, h: rand(5, 8) * S, rot: rand(0, 6), vr: rand(-7, 7), tilt: rand(0, 6), vt: rand(5, 11), color: COLORS[i % 4][0], life: rand(3, 4.6) });
    }
}

/* On a phone there is no room for words between the title and the year until the wall sinks.
   Then they come one after another, into the gap between the title and the roofs. */
const SHOW = ['</>', 'CSE', HEART, 'EBAUB', String(newYear), HEART, '{ }'];
let showAt = 0;
function openSky() {
    if (view !== 'sky' || W >= H) return null;
    const top = $('title').getBoundingClientRect().bottom + 8, h = Math.max(100, wallTop - rise - 62 * U - top);
    return { top, h };
}
function skyShow({ top, h }, word = SHOW[showAt++ % SHOW.length]) {
    const x = W * rand(.47, .53), from = wallTop - 40 * U;
    rockets.push({ sx: x, sy: from, x, y: from, tx: x, ty: top + h * rand(.44, .54), t: 0, dur: .7, sound: true, word, over: true, width: Math.min(W * .7, h * (word === HEART ? .95 : 1.9), 460) });
}

/* ================= FANUSH ================= */
const lanterns = [];
let lane = 0, lanternGap = 0;

function addLantern(startY) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'lantern';
    el.tabIndex = -1;
    el.innerHTML = `<svg viewBox="0 0 64 84">
        <path d="M10 12Q32 -4 54 12Q62 40 53 70Q32 79 11 70Q2 40 10 12Z" fill="url(#fg)" stroke="#0d1729" stroke-width="3.500" stroke-linejoin="round"/>
        <path d="M25 6Q19 40 25 74M39 6Q45 40 39 74" fill="none" stroke="#b63f22" stroke-width="2" opacity=".55"/>
        <path d="M32 64Q25 73 32 80Q39 73 32 64Z" fill="#fff6cf" stroke="#ff8a3c" stroke-width="2"/></svg>`;
    lane = (lane + 3) % 7;
    const L = { el, bx: W * (.07 + .86 * (lane + rand(.2, .8)) / 7), y: startY ?? wallTop + 50, v: rand(24, 44) * S, sway: rand(8, 22), f: rand(.4, .8), p: rand(0, 6), s: rand(.62, 1.05) * clamp(S * 1.15, .8, 1.2) };
    L.x = L.bx;
    el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        initAudio();
        openWish(L);
        turnTo('sky');
    });
    $('fanush').append(el);
    lanterns.push(L);
}

let bag = [];
function openWish(L) {
    const i = lanterns.indexOf(L);
    if (i < 0) return;
    lanterns.splice(i, 1);
    L.el.remove();
    sfx.pop();
    for (let k = 0; k < (calm ? 10 : 26); k++) { const a = rand(0, 6.283), sp = rand(60, 260) * S; spark(L.x, L.y, Math.cos(a) * sp, Math.sin(a) * sp, pick(['#ffc55a', '#ff8a3c', '#fff0c4']), rand(.6, 1.1), 3.6); }
    if (!bag.length) bag = TEXT[lang].wishes.map((_, i) => i).sort(() => Math.random() - .5);
    const w = document.createElement('div');
    w.className = 'wish';
    w.textContent = TEXT[lang].wishes[bag.pop()];
    $('scene').insertBefore(w, document.querySelector('.bar'));
    const x = clamp(L.x - w.offsetWidth / 2, 10, W - w.offsetWidth - 10), y = clamp(L.y - w.offsetHeight / 2, 66, wallTop - 40);
    w.animate([
        { transform: `translate(${x}px, ${y}px) scale(.3) rotate(-8deg)`, opacity: 0, easing: 'cubic-bezier(.2,1.7,.4,1)' },
        { transform: `translate(${x}px, ${y}px) scale(1) rotate(-2deg)`, opacity: 1, offset: .16 },
        { transform: `translate(${x}px, ${y - 22}px) scale(1) rotate(-2deg)`, opacity: 1, offset: .84 },
        { transform: `translate(${x}px, ${y - 34}px) scale(.96) rotate(-2deg)`, opacity: 0 }
    ], { duration: 3600, fill: 'both' }).onfinish = () => w.remove();
}

/* ================= THE NIGHT ================= */
/* welcome > story (old year) > ready > burning > launch > story (new year) > party */
let state = 'welcome', clock = 0, queue = [], fizz = null, burnt = 0, shown = 0, nextShow = 0, partyAt = 0;
const after = (s, fn) => queue.push({ t: clock + s, fn });

const FUSE = 'M204 62C236 40 258 90 296 74C330 60 306 34 344 40C392 48 424 72 412 38C408 24 388 18 376 -4';
const fusePaths = [...$('fuse').querySelectorAll('path')];
fusePaths.forEach((p) => p.setAttribute('d', FUSE));
const fuseLen = fusePaths[0].getTotalLength();

const speaker = () => who === 'old' ? leaving[leaving.length - 1] : arriving[arriving.length - 1];
const memos = [], drawn = new Set();
let who = 'old', at = 0, words = [], wordAt = 0, nextWord = 0, photoAt = null, packed = 0, autoT = 0, readAt = -99, armedAt = 0, wordGap = 0, beatAt = 0, beatN = 0;

const ART = {};
[ART.class, ART.adda, ART.award, ART.semester, ART.family] = [
    '<rect width="80" height="62" fill="#ffd9a0"/><rect x="9" y="8" width="62" height="35" rx="2" fill="#2f7d62" stroke="#0d1729" stroke-width="3"/><path d="M27 19l-7 6 7 6M53 19l7 6-7 6M44 16l-8 19" fill="none" stroke="#fff4dc" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 52h80v10H0z" fill="#c9713c"/><circle cx="20" cy="51" r="6" fill="#0d1729"/><circle cx="40" cy="51" r="6" fill="#0d1729"/><circle cx="60" cy="51" r="6" fill="#0d1729"/><path d="M10 62q10-10 20 0zM30 62q10-10 20 0zM50 62q10-10 20 0z" fill="#0d1729"/>',
    '<rect width="80" height="62" fill="#ff8a3c"/><path d="M0 48h80v14H0z" fill="#8c3d22"/><path d="M15 24h20l-3 28H18z" fill="#c9562a" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M45 24h20l-3 28H48z" fill="#c9562a" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M15.500 28h19M45.500 28h19" stroke="#ffe0b0" stroke-width="4"/><path d="M21 18q-4-5 0-9M29 18q-4-5 0-9M51 18q-4-5 0-9M59 18q-4-5 0-9" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/>',
    '<rect width="80" height="62" fill="#ff8fa0"/><path d="M40 31L10 0h16zM40 31L54 0h16zM40 31L0 40v14zM40 31l40 9v14zM40 31L0 12v12zM40 31l40-19v12z" fill="#ffb3be"/><path d="M27 14H17q0 15 13 16M53 14h10q0 15-13 16" fill="none" stroke="#0d1729" stroke-width="4"/><path d="M26 9h28v13q0 15-14 15T26 22z" fill="#ffd23f" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M37 36h6v10h-6z" fill="#d69a12" stroke="#0d1729" stroke-width="3"/><path d="M27 46h26v9H27z" fill="#0d1729"/><path d="M40 13l2.500 5 5.500.6-4 3.800 1 5.600-5-2.700-5 2.700 1-5.600-4-3.800 5.500-.6z" fill="#fff4dc"/>',
    '<rect width="80" height="62" fill="#7cc6ff"/><g transform="rotate(-6 40 31)"><rect x="19" y="7" width="38" height="49" rx="2" fill="#fff" stroke="#0d1729" stroke-width="3"/><path d="M25 34h26M25 41h26M25 48h16" stroke="#9fb0c4" stroke-width="3" stroke-linecap="round"/><path d="M26 27l5-13 5 13M28 23h6M41 20h9M45.500 15.500v9" fill="none" stroke="#e23c3c" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M56 52l12-26 6 3-12 26-7 4z" fill="#ffd23f" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/>',
    '<rect width="80" height="62" fill="#3ddbc1"/><path d="M0 50h80v12H0z" fill="#1b9c8d"/><path d="M12 30L40 8l28 22z" fill="#e2582f" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M18 30h44v23H18z" fill="#fff4dc" stroke="#0d1729" stroke-width="3"/><path d="M40 27c-3-7-11-3-8 3 2 3 8 7 8 7s6-4 8-7c3-6-5-10-8-3z" transform="translate(0 -4) scale(1)" fill="#ff5d73" stroke="#0d1729" stroke-width="2.500"/><g fill="#0d1729"><circle cx="27" cy="44" r="4.500"/><circle cx="40" cy="46" r="3.800"/><circle cx="53" cy="44" r="4.500"/><path d="M20 58q7-14 14 0zM35 58q5-10 10 0zM46 58q7-14 14 0z"/></g>'
];
ART.icpc = `<rect width="80" height="62" fill="#ffe08a"/><g stroke="#0d1729" stroke-width="3" stroke-linejoin="round"><path d="M18 25Q20 34 28 38M40 21V38M62 25Q60 34 52 38" fill="none"/><ellipse cx="18" cy="15" rx="8.5" ry="10.5" fill="#ff5d73"/><ellipse cx="40" cy="12" rx="8.5" ry="10.5" fill="#3ddbc1"/><ellipse cx="62" cy="15" rx="8.5" ry="10.5" fill="#7cc6ff"/><path d="M21 33h38v20H21z" fill="#123a5b"/><path d="M15 53h50l4 6H11z" fill="#dbe3ec"/></g><path d="M32 38l-5 5 5 5M48 38l5 5-5 5M42.500 37l-5 12" fill="none" stroke="#8ff0de" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
ART.lecture = `<rect width="80" height="62" fill="#ffd3dc"/><rect x="8" y="5" width="64" height="37" rx="2" fill="#2f7d62" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M15 14h9M15 22h7M15 30h9M56 14h9M58 22h7M56 30h9" stroke="#fff4dc" stroke-width="2.500" stroke-linecap="round" opacity=".8"/><path d="M40 35c-9-6-13-10-13-15 0-7 10-8 13-2 3-6 13-5 13 2 0 5-4 9-13 15z" fill="#ff8fa0" stroke="#fff4dc" stroke-width="2"/><path d="M0 51h80v11H0z" fill="#c9713c"/><path d="M24 53q8-6 16 0 8-6 16 0v-8q-8-6-16 0-8-6-16 0zM40 45v8" fill="#fff" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/>`;
ART.rally = `<rect width="80" height="62" fill="#2b5f9e"/><path d="M0 0h8L38 62H14zM80 0h-8L42 62h24z" fill="#ffd23f" opacity=".45"/><path d="M11 12v40M69 12v40" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M7 9h66v20H7z" fill="#ff5d73" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><text x="40" y="24.500" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="15.500" fill="#fff4dc">EBAUB</text><g fill="#0d1729"><circle cx="17" cy="46" r="5"/><circle cx="32" cy="44" r="5.500"/><circle cx="48" cy="44" r="5.500"/><circle cx="63" cy="46" r="5"/><path d="M8 62q9-18 18 0zM22 62q10-20 20 0zM38 62q10-20 20 0zM54 62q9-18 18 0z"/><path d="M27 52l-5-14M37 52l4-15M43 52l-3-13M53 52l5-14" stroke="#0d1729" stroke-width="3.500" stroke-linecap="round"/></g>`;
ART.medal = `<rect width="80" height="62" fill="#3ddbc1"/><path d="M40 38L8 6M40 38L72 6M40 38H4M40 38h36M40 38L14 62M40 38l26 24" stroke="#a5f3e6" stroke-width="7"/><path d="M22 0h13l9 24H34zM58 0H45l-9 24h10z" fill="#ff5d73" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="39" r="17" fill="#ffd23f" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M40 28l3.400 7 7.600.9-5.600 5.200 1.500 7.500-6.900-3.700-6.900 3.700 1.500-7.500-5.600-5.200 7.600-.9z" fill="#fff4dc" stroke="#0d1729" stroke-width="2.200" stroke-linejoin="round"/>`;
ART.trip = `<rect width="80" height="62" fill="#8fd8ff"/><circle cx="66" cy="11" r="7" fill="#ffd23f"/><path d="M0 38Q18 14 40 34 58 18 80 34V62H0z" fill="#3fae7a"/><path d="M0 48h80v14H0z" fill="#4a5670"/><path d="M4 56h10M24 56h10M44 56h10M64 56h10" stroke="#fff4dc" stroke-width="2.500"/><path d="M14 27q0-5 5-5h38q9 0 9 11v16H14z" fill="#ff8a3c" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M20 28h9v8h-9zM33 28h9v8h-9zM46 28h9q4 0 4 8H46z" fill="#e4f6ff" stroke="#0d1729" stroke-width="2.200"/><circle cx="26" cy="49" r="5.500" fill="#dbe3ec" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><circle cx="54" cy="49" r="5.500" fill="#dbe3ec" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/>`;
ART.yes = `<rect width="80" height="62" fill="#c9b6ff"/><g transform="rotate(-5 40 31)"><rect x="16" y="6" width="42" height="50" rx="2" fill="#fff" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M23 15h28M23 22h28M23 29h17" stroke="#9fb0c4" stroke-width="3" stroke-linecap="round"/><path d="M23 46q4-11 7-2t6-3 6 2" fill="none" stroke="#2b5f9e" stroke-width="2.800" stroke-linecap="round"/></g><circle cx="57" cy="40" r="14" fill="#35b27c" stroke="#0d1729" stroke-width="3" stroke-linejoin="round"/><path d="M50 40l5 6 9-11" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 22c-6-4-9-7-9-10 0-5 7-6 9-1 2-5 9-4 9 1 0 3-3 6-9 10z" fill="#ff5d73" stroke="#0d1729" stroke-width="2.500"/>`;

/* The new year is still a pencil sketch. */
const pencil = (d, tint = '') => `<rect width="80" height="62" fill="#fffaf0"/>${tint}<g fill="none" stroke="#33567d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const SKETCH = [
    pencil('<path d="M12 17q14-8 28 0v34q-14-8-28 0zM40 17q14-8 28 0v34q-14-8-28 0zM19 27q7-3 14 0M19 36q7-3 14 0M47 27q7-3 14 0M47 36q7-3 14 0"/>', '<path d="M12 17q14-8 28 0v34q-14-8-28 0z" fill="#ffd23f" opacity=".45"/>'),
    pencil('<circle cx="22" cy="26" r="7"/><circle cx="44" cy="22" r="8"/><path d="M9 52q13-28 26 0M30 52q14-32 28 0M67 17v16M59 25h16"/>', '<circle cx="44" cy="22" r="8" fill="#ff8fa0" opacity=".6"/><circle cx="22" cy="26" r="7" fill="#5eecd3" opacity=".6"/>'),
    pencil('<path d="M15 13h50v40H15zM15 24h50M28 8v10M52 8v10M40 29l3 6 7 .8-5 4.700 1.300 6.800-6.300-3.400-6.300 3.400 1.300-6.800-5-4.700 7-.8z"/>', '<path d="M15 13h50v11H15z" fill="#ff8a3c" opacity=".5"/>'),
    pencil('<path d="M8 52q12-12 22-5t20-3" stroke-dasharray="1 6"/><path d="M59 43q-13-14-13-22a13 13 0 0 1 26 0q0 8-13 22z"/><circle cx="59" cy="21" r="4.500"/><path d="M7 35l12-18 12 18"/>', '<path d="M59 43q-13-14-13-22a13 13 0 0 1 26 0q0 8-13 22z" fill="#ff5d73" opacity=".5"/>'),
    pencil('<path d="M31 38a16 16 0 1 1 18 0q-3 3-3 7H34q0-4-3-7zM35 51h10M37 56h6M36 20l-5 5 5 5M44 20l5 5-5 5M12 12l5 4M9 28h6M68 12l-5 4M71 28h-6"/>', '<circle cx="40" cy="25" r="16" fill="#ffd23f" opacity=".5"/>'),
    pencil('<path d="M18 56V7M18 10q12-6 24 0t24 0v25q-12 6-24 0t-24 0M36 17l-6 6 6 6M50 18l6 6-6 6"/>', '<path d="M18 10q12-6 24 0t24 0v25q-12 6-24 0t-24 0z" fill="#3ddbc1" opacity=".5"/>'),
    pencil('<path d="M30 23q0-11 10.500-11T51 22q0 7-10.500 11v6" stroke-width="5.500"/><path d="M40.500 49.500v.1" stroke-width="7"/><path d="M14 14v8M10 18h8M66 38v8M62 42h8M16 45v.1M65 14v.1"/>', '<circle cx="40" cy="31" r="22" fill="#c9b6ff" opacity=".45"/>')
];
const BLANK = '<rect width="80" height="62" fill="#e6eef3"/><rect x="8" y="8" width="64" height="46" rx="4" fill="none" stroke="#8ba0b4" stroke-width="2.500" stroke-dasharray="6 5"/>';

/* Real photos of the year: images/memories/NAME.jpg, used with art: 'NAME' in text.js */
['pitha', 'friends', 'meeting', 'tour', 'cseday', 'prize', 'rally', 'icpc', 'farewell', 'batch'].forEach((k) => {
    new Image().src = `images/memories/${k}.jpg`;
    ART[k] = `<rect width="80" height="62" fill="#0d1729"/><image href="images/memories/${k}.jpg" width="80" height="62" preserveAspectRatio="xMidYMid meet"/>`;
});

/* Old year: one picture per memory. New year: seven frames that fill in as it talks. */
const pictures = () => who === 'old'
    ? story().filter((l) => l.art).map((l) => ({ svg: ART[l.art], cap: l.cap }))
    : SKETCH.map((svg, i) => drawn.has(i) ? { svg, cap: TEXT[lang].frames[i] } : { svg: BLANK, cap: '&nbsp;' });

function drawMemos() {
    const pics = pictures();
    memos.forEach((m, i) => { m.innerHTML = `<figure><svg viewBox="0 0 80 62">${pics[i].svg}</svg><figcaption>${pics[i].cap}</figcaption></figure>`; });
}
function layRope() {
    drawn.clear();
    memos.forEach((m) => m.remove());
    memos.length = 0;
    pictures().forEach(() => { const m = document.createElement('div'); m.className = 'memo'; $('rope').append(m); memos.push(m); });
    document.documentElement.style.setProperty('--n', memos.length);
    drawMemos();
    placeMemos();
}
/* Hang each picture where the line actually is */
function placeMemos() {
    const lineW = $('probe').offsetWidth;
    memos.forEach((m, i) => { const q = (i + .5) / memos.length * lineW / W; m.style.marginTop = 8 + 112 * q * (1 - q) + 'px'; });
    $('rope').classList.toggle('tiny', $('probe').firstElementChild.offsetWidth < 84);
}
const settle = () => memos.forEach((m) => m.getAnimations().forEach((a) => a.finish()));

function hang(i) {
    memos[i].classList.add('on');
    memos[i].animate([{ transform: 'translateY(-60px) rotate(-24deg) scale(.4)', opacity: 0 }, { transform: 'rotate(9deg)', opacity: 1, offset: .5 }, { transform: 'rotate(-4deg)', offset: .75 }, { transform: 'none' }], { duration: calm ? 1 : 800 });
    sfx.snap();
}

/* Show a picture big first, then let it fly to its place on the line. k of n when two come together. */
function reveal(i, k = 0, n = 1) {
    const m = memos[i];
    m.classList.add('on');
    if (!k) sfx.snap();
    m.getAnimations().forEach((x) => x.cancel());
    const a = m.getBoundingClientRect();
    /* Where there is room: on the wall (portrait), beside the digits (phone held sideways) or above them */
    let x0 = 14, x1 = W - 14, y0 = wallTop + 26, y1 = H - 14;
    if (W >= H && H < 480) { x0 = 8; x1 = stageRect.left - 6; y0 = 48; y1 = H - 12; }
    else if (W >= H) { x0 = 0; x1 = $('probe').offsetWidth; y0 = 62; y1 = stageRect.top - 10; }
    const z = Math.max(1.2, Math.min(Math.min(y1 - y0, H * .36) / a.height, (x1 - x0) * .94 / n / a.width / 1.06));
    const cx = (x0 + x1) / 2 + (k - (n - 1) / 2) * a.width * z * 1.06, cy = Math.max((y0 + y1) / 2, y0 + a.height * z / 2 - 6);
    photoAt = { x: (x0 + x1) / 2, y: cy, t: clock };
    if (calm) return;
    const at = `translate(${cx - a.left - a.width / 2}px, ${cy - a.height * z / 2 - a.top}px)`;
    m.classList.add('big');
    m.animate([
        { transform: `${at} rotate(-22deg) scale(${z * .2})`, opacity: 0, easing: 'cubic-bezier(.2,1.6,.4,1)' },
        { transform: `${at} rotate(${k ? 3 : -3}deg) scale(${z})`, opacity: 1, offset: .15, easing: 'linear' },
        { transform: `${at} rotate(${k ? 1 : -1}deg) scale(${z * 1.03})`, opacity: 1, offset: .76, easing: 'cubic-bezier(.5,0,.3,1)' },
        { transform: 'rotate(8deg) scale(1)', offset: .94 },
        { transform: 'none' }
    ], { duration: 3600 }).onfinish = () => m.classList.remove('big');
}

/* ================= THE LETTER ================= */
function writeLetter() {
    $('albumBtn').hidden = state !== 'party';
    const L = TEXT[lang].letter, box = $('letter');
    box.textContent = '';
    box.classList.toggle('open', state === 'party' && clock - partyAt > 3.5); /* already painted: only the words change */
    [['page', L.teachers, L.toTeachers], ['page', L.students, L.toStudents], ['all', '', L.all], ['sign', '', DEPT]].forEach(([cls, name, text], i) => {
        const p = document.createElement('p');
        p.className = cls;
        p.style.setProperty('--i', i);
        if (name) { const b = document.createElement('b'); b.textContent = name; p.append(b, ' '); }
        p.append(say(text));
        box.append(p);
    });
}
/* The wall grows to hold the letter. If the screen is short, the letter and the title share what is left. */
function fitLetter(slide) {
    const scene = $('scene'), box = $('letter'), t = $('title'), hint = $('hint'), wasHidden = t.hidden;
    scene.classList.remove('tilt', 'turn');
    scene.classList.add('letters');
    scene.style.removeProperty('--wall');
    hint.hidden = t.hidden = false;
    const short = H < 480, base = document.querySelector('.wall').offsetHeight;
    let px = clamp(H * .032, 17, 32), ts = 1;
    const nice = W >= H && !short ? 21 : 17;
    /* The ledge above the message, and the footer line under it */
    const ledge = (short ? 23 : 27) * U, foot = () => (hint.hidden ? 0 : hint.offsetHeight + (short ? 8 : 12)) + H - document.querySelector('.foot').getBoundingClientRect().bottom;
    const need = () => ledge + box.offsetHeight + (short ? 2 : 8) + foot();
    const room = () => {
        /* On wide screens the title fits between the clock and the buttons */
        const half = t.offsetWidth / 2 + 14, free = short || (W / 2 + half < $('lang').getBoundingClientRect().left && W / 2 - half > $('clock').getBoundingClientRect().right);
        const top = short ? 8 : free ? 14 : 62;
        scene.style.setProperty('--st', top + 'px');
        return H - top - t.offsetHeight - 184 * U - 2;
    };
    const apply = () => { box.style.fontSize = px + 'px'; t.style.setProperty('--ts', ts); return need() > room(); };
    t.classList.remove('oneline');
    while (apply()) {
        if (px > nice) px -= .5;
        else if (ts > .82) ts -= .03;
        else if (px > nice - 1.5) px -= .5;
        else if (W < H && !t.classList.contains('oneline')) { t.classList.add('oneline'); ts = .65; }
        else if (px > 14) px -= .5;
        else if (W >= H && ts > .66) ts -= .03;
        else if (px > 12) px -= .5;
        else if (H < 600 && !hint.hidden) hint.hidden = true;
        else break;
    }
    const wall = Math.max(base, need());
    t.hidden = wasHidden;
    if (slide && !calm) { scene.classList.add('tilt'); tiltEnd = clock + 1.25; }
    scene.style.setProperty('--wall', wall + 'px');
    scene.style.setProperty('--read', wall - ledge - foot() + 'px');
    drop = Math.max(0, wall - ledge - foot() - (short ? 6 : 16));
    tilted = true;
    scene.style.setProperty('--drop', (view === 'sky' ? drop : 0) + 'px');
    measure();
}

/* ================= WALL OR SKY ================= */
/* A tap on the sky sinks the wall, a tap on the wall brings it back. With a mouse it is enough to go there,
   but only by crossing from one to the other: a mouse that was already in the sky must not take the message away. */
let view = 'wall', drop = 0, readFrom = 0, zone = '', want = '', wantAt = 0;
const canTurn = () => state === 'party' && clock > readFrom;

function turnTo(v) {
    want = '';
    if (v === view || !canTurn()) return;
    view = v;
    const scene = $('scene');
    scene.classList.remove('tilt');
    if (!calm) { scene.classList.add('turn'); tiltEnd = clock + .85; }
    scene.classList.toggle('skyview', v === 'sky');
    scene.style.setProperty('--drop', (v === 'sky' ? drop : 0) + 'px');
    if (v === 'sky' && H > W) wordGap = nextShow = clock + 1;
    measure();
}

/* Judged by where the wall will come to rest, so a moving wall can never call itself back */
function zoneOf(e) {
    if (e.target.closest && e.target.closest('.bar button')) return '';
    return e.clientY < H - document.querySelector('.wall').offsetHeight + (view === 'sky' ? drop : 0) ? 'sky' : 'wall';
}
function hover(e) {
    const z = state === 'party' ? zoneOf(e) : '';
    if (!z) want = '';
    else if (z !== zone) {
        if (zone) { want = z; wantAt = clock; }
        zone = z;
    }
}

/* Everything on screen that depends on the language */
function setText() {
    const T = TEXT[lang], lead = $('lead');
    document.documentElement.lang = lang;
    lead.textContent = '';
    [['span', T.lead], ['small', T.sub]].forEach(([tag, t]) => {
        const s = document.createElement(tag), o = document.createElement('span');
        o.className = 'o';
        o.dataset.t = o.textContent = say(t);
        s.append(o);
        lead.append(s);
    });
    $('begin').textContent = say(T.begin);
    $('light').textContent = say(T.light);
    $('skip').textContent = T.skip;
    writeLetter();
    $('hint').textContent = T.hint;
    $('shareLabel').textContent = T.share;
    $('share').setAttribute('aria-label', T.share);
    $('lang').textContent = T.other;
    $('lang').setAttribute('aria-label', T.otherLabel);
    [['replay', T.replay], ['mute', T.mute]].forEach(([id, t]) => { $(id).title = t; $(id).setAttribute('aria-label', t); });
    drawMemos();
    if (state === 'party') { buildTitle(); if (tilted) fitLetter(); }
    if (state === 'story' || state === 'ready') { showLine(); finishLine(); }
    tickClock();
}

const story = () => { const s = TEXT[lang][who + 'Story']; return s[who === 'old' ? oldYear : newYear] || s.any; };
const lineText = (line) => say(typeof line.t === 'string' ? line.t : line.t[newYear] || line.t.any);

function showLine() {
    const line = story()[at], p = $('say'), b = $('bubble');
    settle();
    autoT = 0;
    $('next').style.setProperty('--p', '0%');
    p.textContent = '';
    words = lineText(line).split(' ').map((w, i) => {
        const s = document.createElement('span');
        s.textContent = w;
        if (i) p.append(' ');
        p.append(s);
        return s;
    });
    wordAt = 0;
    nextWord = clock + .18;
    $('live').textContent = lineText(line);
    $('next').textContent = at === story().length - 1 ? TEXT[lang].last : TEXT[lang].next;
    b.hidden = false;
    b.classList.remove('in');
    fitBubble();
    void b.offsetWidth;
    b.classList.add('in');
    if (line.art) {
        const i = story().filter((l) => l.art).indexOf(line);
        if (!memos[i].classList.contains('on')) if (!isPhoto(line.art)) after(.2, () => reveal(i));
    }
    showNow(line);
    if (line.frames) memos.forEach((m, i) => { if (!m.classList.contains('on')) after(.4 + i * .12, () => hang(i)); });
    if (line.draw && !drawn.has(line.draw[0])) after(.2, () => {
        line.draw.forEach((i) => drawn.add(i));
        drawMemos();
        line.draw.forEach((i, k) => reveal(i, k, line.draw.length));
    });
    speaker().el.classList.toggle('crying', !!line.cry);
    if (who === 'old' && at === story().length - 1) armFuse();
}
/* Each memory is a card: it pops in, floats while its story is told, then flies to the line */
let card = -1;
const isPhoto = (k) => Boolean(k) && ART[k].includes('<image');
function flyHome() {
    const i = card, box = $('now');
    card = -1;
    if (i < 0 || box.hidden || !memos[i]) return;
    const old = box.firstElementChild, a = old.getBoundingClientRect(), ghost = old.cloneNode(true);
    ghost.className = 'card ghost';
    Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px' });
    document.body.append(ghost);
    const h = memos[i].getBoundingClientRect(), z = h.width / a.width;
    const move = `translate(${h.left + h.width / 2 - a.left - a.width / 2}px, ${h.top + h.height / 2 - a.top - a.height / 2}px)`;
    ghost.animate([{ transform: 'none' }, { transform: 'rotate(-8deg) scale(1.06)', offset: .2 }, { transform: `${move} rotate(10deg) scale(${z})` }],
        { duration: calm ? 1 : 750, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
        ghost.remove();
        if ((state === 'story' || state === 'ready') && memos[i] && !memos[i].classList.contains('on')) hang(i);
    };
}
function showNow(line) {
    const box = $('now'), photo = isPhoto(line.art);
    const i = photo ? story().filter((l) => l.art).indexOf(line) : -1;
    const fresh = i !== card;
    if (fresh) flyHome();
    box.hidden = !photo;
    if (!photo) return;
    card = i;
    const tall = W < H, left = 10, top = tall ? wallTop + 14 : 96;
    const width = tall ? W - 20 : Math.max(150, $('bubble').offsetLeft - 20);
    const height = tall ? H - top - 8 : Math.max(110, stageRect.top - top - 6);
    Object.assign(box.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' });
    const el = box.firstElementChild, img = el.querySelector('img');
    const fit = () => { el.style.width = Math.min(width - 12, (height - 42) * (img.naturalWidth / img.naturalHeight || 4 / 3) + 16) + 'px'; };
    img.onload = fit;
    img.src = `images/memories/${line.art}.jpg`;
    fit();
    img.alt = line.cap;
    el.querySelector('p').textContent = line.cap;
    if (!fresh) return;
    el.classList.remove('in');
    void el.offsetWidth;
    el.classList.add('in');
    sfx.snap();
}
addEventListener('resize', () => setTimeout(() => { if (!$('now').hidden) showNow(story()[at]); }, 150));
/* A long line on a short phone would climb over the pictures, so the text gives way a little. */
function fitBubble() {
    const b = $('bubble');
    if (b.hidden) return;
    b.style.fontSize = '';
    const last = memos[Math.floor(memos.length / 2)], top = W < H && last ? $('rope').offsetTop + last.offsetTop + last.offsetHeight + 4 : H < 480 ? 4 : 62;
    for (let px = parseFloat(getComputedStyle(b).fontSize); b.offsetTop < top && px > 13.5; px -= .5) b.style.fontSize = px - .5 + 'px';
}
function finishLine() {
    words.forEach((w) => w.classList.add('on'));
    wordAt = words.length;
}

function begin() {
    if (state !== 'welcome') return;
    initAudio();
    state = 'story';
    who = 'old';
    at = 0;
    leaving.forEach((d) => { d.el.classList.remove('asleep'); hop(d, 24); });
    $('welcome').hidden = $('lead').hidden = true;
    $('rope').hidden = false;
    after(.45, () => { showLine(); $('next').focus({ preventScroll: true }); });
}

/* If someone taps ahead, whatever this line still had planned happens at once. */
function runNow() { const q = queue; queue = []; q.forEach((x) => x.fn()); }

function advance() {
    if (state !== 'story' || $('bubble').hidden) return;
    initAudio();
    if (wordAt < words.length) return finishLine();
    if (at < story().length - 1) { runNow(); at++; showLine(); }
    else if (who === 'new') finale();
}

function skip() {
    if (state !== 'story') return;
    if (who === 'new') return finale();
    queue = [];
    memos.forEach((m) => m.classList.add('on'));
    at = story().length - 1;
    showLine();
    finishLine();
}

/* The tap that ended the story can land on the button that just appeared, so ignore the first moment. */
function strike() { if (state === 'ready' && clock - armedAt > .6) light(); }

/* The old year has said goodbye: roll the fuse out and offer the start button. */
function armFuse() {
    if (state === 'ready') return;
    state = 'ready';
    armedAt = clock;
    $('row').hidden = true;
    $('light').hidden = false;
    $('fuse').style.display = '';
    if (!calm) fusePaths.forEach((p) => p.animate([{ strokeDashoffset: fuseLen }, { strokeDashoffset: 0 }], { duration: 700, easing: 'ease-out' }));
    $('light').focus({ preventScroll: true });
}

function buildTitle() {
    const t = $('title');
    t.textContent = '';
    const h = document.createElement('h1');
    h.setAttribute('aria-label', 'Happy New Year');
    ['back', 'front'].forEach((cls) => {
        const layer = document.createElement('span');
        layer.className = cls;
        layer.setAttribute('aria-hidden', 'true');
        let i = 0;
        ['Happy ', 'New Year'].forEach((part) => {
            const row = document.createElement('span');
            row.className = 'row';
            [...part].forEach((c) => { const l = document.createElement('i'); l.textContent = c; l.style.setProperty('--i', i++); row.append(l); });
            layer.append(row);
        });
        h.append(layer);
    });
    t.append(h);
    const p = document.createElement('p'), o = document.createElement('span');
    o.className = 'o';
    o.dataset.t = o.textContent = TEXT[lang].to;
    p.append(o);
    t.append(p);
}

function reset() {
    queue = [];
    stopTune();
    if (fizz) { try { fizz.stop(); } catch (e) { /* already stopped */ } fizz = null; }
    [...digits, ...leaving].forEach((d) => {
        d.el.getAnimations().forEach((a) => a.cancel());
        d.el.classList.remove('lit', 'nervous', 'crying');
        d.el.classList.toggle('asleep', d.old);
        d.el.style.visibility = arriving.includes(d) ? 'hidden' : '';
        d.el.querySelectorAll('.lid').forEach((l) => { l.style.display = ''; });
        if (d.hat) d.hat.classList.remove('on');
    });
    memos.forEach((m) => { m.classList.remove('on'); m.getAnimations().forEach((a) => a.cancel()); });
    rockets.length = bits.length = puffs.length = sparks.length = flashes.length = 0;
    document.querySelectorAll('.wish').forEach((w) => w.remove());
    $('live').textContent = '';
    $('scene').classList.remove('party', 'awake', 'tilt', 'turn', 'letters', 'skyview');
    ['--wall', '--read', '--drop'].forEach((v) => $('scene').style.removeProperty(v));
    view = 'wall';
    zone = want = '';
    tilted = false;
    tiltEnd = 0;
    measure();
    $('title').hidden = $('count').hidden = $('bubble').hidden = $('light').hidden = $('rope').hidden = true;
    $('lead').hidden = $('welcome').hidden = $('row').hidden = false;
    $('fuse').style.display = 'none';
    fusePaths.forEach((p) => { p.style.strokeDasharray = `${fuseLen} ${fuseLen}`; p.style.strokeDashoffset = 0; });
    burnt = shown = beatAt = at = showAt = wordGap = 0;
    photoAt = null;
    who = 'old';
    state = 'welcome';
    layRope();
    setText();
}

function light() {
    if (who !== 'old' || !['welcome', 'story', 'ready'].includes(state)) return;
    initAudio();
    queue = [];
    state = 'burning';
    $('light').hidden = $('lead').hidden = $('welcome').hidden = $('bubble').hidden = true;
    $('rope').hidden = false;
    $('fuse').style.display = '';
    settle();
    packed = 0;
    memos.forEach((m) => m.classList.add('on'));
    leaving.forEach((d) => d.el.classList.remove('asleep', 'crying'));
    fizz = sfx.fizz();
}

/* The pictures go into the rocket one after another while the fuse burns. */
function packPhoto(i) {
    const m = memos[i], a = m.getBoundingClientRect(), d = leaving[leaving.length - 1];
    if (!a.width) return;
    const x = stageRect.left + (d.slot * 104 + 64) * U, y = wallTop - 78 * U, dx = x - (a.left + a.width / 2), dy = y - a.top;
    m.animate([
        { transform: 'none', easing: 'cubic-bezier(.3,0,.7,1)' },
        { transform: `translate(${dx * .5}px, ${dy * .5 - 70 * S}px) rotate(160deg) scale(.7)`, offset: .55, easing: 'cubic-bezier(.4,0,1,1)' },
        { transform: `translate(${dx}px, ${dy}px) rotate(350deg) scale(.06)` }
    ], { duration: calm ? 300 : 720, fill: 'forwards' }).onfinish = () => {
        if (state !== 'burning') return;
        m.classList.remove('on');
        sfx.pop();
        hop(d, 5);
        for (let k = 0; k < 6; k++) puff(x + rand(-14, 14) * U, y + rand(-10, 20) * U, rand(-120, 120) * S, rand(-120, 20) * S, rand(5, 9) * U, .4, pick(['#fff4dc', '#ffd23f']));
    };
}

function countTo(n) {
    const c = $('count');
    c.hidden = false;
    c.textContent = c.dataset.t = n;
    c.getAnimations().forEach((a) => a.cancel());
    c.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [
        { transform: 'scale(1.9) rotate(-9deg)', opacity: 0, easing: 'cubic-bezier(.2,.9,.3,1)' },
        { transform: 'scale(.9) rotate(3deg)', opacity: 1, offset: .24 },
        { transform: 'scale(1) rotate(0)', opacity: 1, offset: .38 },
        { transform: 'scale(1)', opacity: 1, offset: .82 },
        { transform: 'scale(.72)', opacity: 0 }
    ], { duration: calm ? 200 : 1000, fill: 'both' });
    sfx.tick(n);
    if (n <= 2) leaving.forEach((d) => {
        d.el.classList.add('nervous');
        d.el.querySelectorAll('.lid').forEach((l) => { l.style.display = 'none'; });
    });
}

function launch() {
    state = 'launch';
    $('count').hidden = true;
    $('fuse').style.display = 'none';
    if (fizz) { try { fizz.stop(); } catch (e) { /* already stopped */ } fizz = null; }
    const ty = H * (H > W ? .24 : .2);
    leaving.forEach((d) => {
        d.el.classList.add('lit');
        const cx = stageRect.left + (d.slot * 104 + 64) * U, cy = wallTop - 70 * U;
        const fly = `translate(${W / 2 - cx}px, ${ty - cy}px) rotate(-16deg) scale(.34)`;
        d.el.animate([
            { transform: 'none' },
            { transform: 'scale(1.16, .8)', offset: .26, easing: 'cubic-bezier(.7,0,.9,.6)' },
            { transform: `translate(${(W / 2 - cx) * .12}px, ${(ty - cy) * .42}px) rotate(-3deg) scale(.86, 1.04)`, offset: .68, easing: 'linear' },
            { transform: fly }
        ], { duration: 1350, fill: 'both' });
    });
    after(.3, () => sfx.whoosh(.5, 1.1));
    after(1.33, () => {
        leaving.forEach((d) => { d.el.style.visibility = 'hidden'; d.el.classList.remove('lit', 'nervous'); });
        burst(W / 2, ty, 'peony', 1.5);
        burst(W / 2, ty, 'ring', 1.25);
        burst(W / 2, ty, 'willow', 1.3);
        sfx.boom(.7);
        $('scene').classList.add('awake');
        $('rope').hidden = true;
    });
    after(2.05, () => arriving.forEach((d) => {
        d.el.style.visibility = '';
        d.el.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [
            { transform: `translateY(${-wallTop - 60}px) scale(.9, 1.15) rotate(8deg)`, easing: 'cubic-bezier(.55,0,.9,.5)' },
            { transform: 'translateY(0) scale(.9, 1.15)', offset: .5 },
            { transform: 'scale(1.32, .62)', offset: .58, easing: 'ease-out' },
            { transform: 'translateY(calc(var(--u) * -14)) scale(.9, 1.14)', offset: .75, easing: 'ease-in' },
            { transform: 'scale(1.09, .9)', offset: .88 },
            { transform: 'none' }
        ], { duration: 1000, fill: 'backwards' });
    }));
    after(2.55, () => {
        sfx.thud();
        const d = arriving[arriving.length - 1], x = stageRect.left + (d.slot * 104 + 64) * U;
        digits.forEach((o) => { if (!arriving.includes(o)) hop(o, 34, Math.abs(d.slot - o.slot) * 55); });
        for (let i = 0; i < 16; i++) puff(x + rand(-30, 30) * U, wallTop - 3, (i % 2 ? 1 : -1) * rand(60, 330) * S, rand(-90, -10) * S, rand(8, 17) * U, rand(.4, .8));
        confetti(x, wallTop - 60 * U, 70);
        confetti(W / 2, wallTop - 60 * U, 70);
        if (!calm) $('scene').animate([
            { transform: 'none' }, { transform: 'translate(-7px, 9px)' }, { transform: 'translate(6px, -5px)' },
            { transform: 'translate(-4px, 4px)' }, { transform: 'translate(2px, -2px)' }, { transform: 'none' }
        ], { duration: 340 });
    });
    after(3.5, () => {
        state = 'story';
        who = 'new';
        at = 0;
        nextShow = clock + 1.5;
        layRope();
        $('rope').hidden = $('row').hidden = false;
        showLine();
        $('next').focus({ preventScroll: true });
    });
}

function finale() {
    state = 'party';
    $('albumBtn').hidden = false;
    queue = [];
    partyAt = clock;
    readFrom = clock + 6.5; /* the message is painted by then */
    zone = want = '';
    nextShow = clock + 3.4;
    $('bubble').hidden = true;
    settle();
    memos.forEach((m, i) => { if (m.classList.contains('on')) m.animate([{ transform: 'none' }, { transform: 'translateY(16px)', offset: .3 }, { transform: 'translateY(-420px) rotate(14deg)' }], { duration: 520, delay: i * 45, easing: 'ease-in', fill: 'forwards' }); });
    after(.8, () => { $('rope').hidden = true; });
    const cx = W / 2, cy = H * (H > W ? .22 : .17), wide = Math.min(W * .8, 560, H * .95);
    after(.15, () => { rockets.push({ sx: cx, sy: wallTop - 60 * U, x: cx, y: wallTop - 60 * U, tx: cx, ty: cy, t: 0, dur: .6, word: 'CSE', big: true, width: wide, color: '#fff' }); sfx.whoosh(.2, .7); });
    after(.9, () => { buildTitle(); fitLetter(true); });
    after(2.3, () => {
        $('scene').classList.add('party');
        $('title').hidden = false;
        $('live').textContent = 'Happy New Year ' + newYear + '. ' + $('letter').innerText.replace(/\s+/g, ' ');
        confetti(W * .12, wallTop, 60);
        confetti(W * .5, wallTop - 60 * U, 60);
        confetti(W * .88, wallTop, 60);
        digits.forEach((d, i) => after(.4 + i * .13, () => { d.hat.classList.add('on'); sfx.note(i); }));
        after(1.1, playTune);
    });
}

/* ================= MAIN LOOP ================= */
const pointer = { x: 0, y: 0, t: -99 };
let last = performance.now();

function lookAt() {
    if (state === 'burning') { const p = fusePoint(); return p; }
    if (state === 'launch') {
        const L = leaving[leaving.length - 1].el, A = arriving[arriving.length - 1].el;
        const r = (L.style.visibility !== 'hidden' ? L : A).getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (state === 'story' || state === 'ready') return photoAt && clock - photoAt.t < 2.8 ? photoAt : null;
    if (clock - pointer.t < 2.5) return pointer;
    if (lastBurst && clock - lastBurst.t < 1.4) return lastBurst;
    return lanterns[0] || null;
}

function fusePoint() {
    const p = fusePaths[0].getPointAtLength(clamp(burnt, 0, 1) * fuseLen);
    return { x: stageRect.left + p.x * U, y: wallTop + p.y * U };
}

function frame(t) {
    const real = Math.min((t - last) / 1000, .25), dt = Math.min(real, .05);
    last = t;
    clock += real;
    for (const q of queue.filter((q) => q.t <= clock)) { queue.splice(queue.indexOf(q), 1); q.fn(); }

    /* While the view tilts, everything that is drawn has to follow it */
    if (tiltEnd) {
        measure();
        if (clock > tiltEnd) { tiltEnd = 0; $('scene').classList.remove('tilt', 'turn'); }
    }
    if (want && clock - wantAt > .25) turnTo(want);

    if (state === 'burning') {
        burnt += real / FUSE_SECONDS;
        fusePaths.forEach((p) => { p.style.strokeDashoffset = -Math.min(burnt, 1) * fuseLen; });
        const n = FUSE_SECONDS - Math.floor(burnt * FUSE_SECONDS);
        if (n !== shown && n > 0) { shown = n; countTo(n); }
        while (packed < memos.length && burnt * FUSE_SECONDS > .15 + packed * 4 / memos.length) packPhoto(packed++);
        if (burnt >= 1) launch();
    }

    /* Say the line one word at a time */
    if ((state === 'story' || state === 'ready') && wordAt < words.length && clock >= nextWord) {
        words[wordAt].classList.add('on');
        nextWord = clock + (/[,।.!?]$/.test(words[wordAt].textContent) ? .3 : .13);
        wordAt++;
        sfx.voice(who === 'old');
        if (!calm) speaker().el.animate([{ transform: 'none' }, { transform: 'scale(1.035, .955)' }, { transform: 'none' }], { duration: 120 });
    }

    /* The story moves on by itself after a comfortable reading time. Moving the mouse over the bubble holds it for a few seconds. */
    if (state === 'story' && !$('bubble').hidden && wordAt >= words.length && !calm) {
        const need = 2.2 + words.length * .2;
        if (clock - readAt > 4) autoT += real;
        $('next').style.setProperty('--p', Math.min(100, autoT / need * 100).toFixed(1) + '%');
        if (autoT >= need) advance();
    }

    /* While the new year is talking, the neighbours keep a few quiet fireworks going */
    if (state === 'story' && who === 'new' && clock > nextShow) {
        shoot(rand(.05, .95) * W, rand(.1, .3) * H, false);
        nextShow = clock + rand(1.6, 2.8);
    }

    /* The digits dance to the tune, one per beat */
    if (state === 'party' && beatAt && music && clock >= beatAt) {
        hop(digits[beatN % 4], beatN % 8 > 3 ? 22 : 13);
        beatAt += BEAT;
        if (++beatN > 63) beatAt = 0;
    }

    if (state === 'party' && (clock > nextShow || (view === 'sky' && H > W && clock > wordGap))) {
        const busy = clock - partyAt < 14, gap = openSky();
        if (gap && clock > wordGap) {
            wordGap = clock + 3.4;
            skyShow(gap);
        } else if (gap) shoot((Math.random() < .5 ? rand(.04, .16) : rand(.84, .96)) * W, rand(.09, .44) * H); /* beside the word, not over it */
        else if (clock > wordGap && Math.random() < .45 && (W >= H || $('title').getBoundingClientRect().top > 125)) {
            wordGap = clock + 4.5;
            const side = Math.random() < .5 ? .17 : .83, tall = H > W, x = tall ? W * rand(.32, .68) : W * side, y = tall ? H * rand(.13, .18) : H * rand(.17, .28);
            rockets.push({ sx: x, sy: wallTop - 40 * U, x, y: wallTop - 40 * U, tx: x, ty: y, t: 0, dur: .7, sound: true, word: pick(['CSE', '</>', 'EBAUB', '{ }', String(newYear)]), width: Math.min(W * .3 + (tall ? W * .22 : 0), 300) });
        } else for (let i = 0; i < (busy && !calm ? pick([1, 2, 2]) : 1); i++) shoot(rand(.08, .92) * W, rand(.08, (H > W ? .4 : .34) + (view === 'sky' ? .12 : 0)) * H);
        nextShow = clock + (gap ? rand(.9, 1.4) : busy ? rand(.55, 1.05) : rand(1.8, 3.4)) * (calm ? 2 : 1);
    }

    lanternGap -= dt;
    if (lanternGap < 0 && lanterns.length < (state === 'party' ? 9 : 4)) { addLantern(); lanternGap = state === 'party' ? 1.5 : 4.5; }

    /* Eyes */
    const shared = lookAt();
    const ease = 1 - Math.exp(-dt * 12);
    const talker = state === 'story' || state === 'ready' ? speaker() : null;
    const face = talker && { x: stageRect.left + talker.x * U, y: stageRect.top + talker.y * U };
    [...digits, ...leaving].forEach((d) => {
        let tx = 0, ty = 0;
        /* During the story the others watch whoever is talking, who looks at you. */
        const target = talker && d !== talker && !(shared && clock % 5 < 1.2) ? face : shared;
        if (target) {
            const dx = target.x - (stageRect.left + d.x * U), dy = target.y - (stageRect.top + d.y * U), m = Math.hypot(dx, dy) || 1, q = Math.min(1, m / 60);
            tx = dx / m * 4.6 * q; ty = dy / m * 4.6 * q;
        }
        d.px += (tx - d.px) * ease; d.py += (ty - d.py) * ease;
        const v = `translate(${d.px.toFixed(2)} ${d.py.toFixed(2)})`;
        d.pupils.forEach((p) => p.setAttribute('transform', v));
    });

    /* Fanush */
    for (let i = lanterns.length - 1; i >= 0; i--) {
        const L = lanterns[i];
        L.y -= L.v * dt; L.p += L.f * dt;
        L.x = L.bx + Math.sin(L.p) * L.sway;
        L.el.style.transform = `translate(${L.x.toFixed(1)}px, ${L.y.toFixed(1)}px) scale(${L.s.toFixed(2)}) rotate(${(Math.cos(L.p) * 4).toFixed(1)}deg)`;
        if (L.y < -80) { L.el.remove(); lanterns.splice(i, 1); }
    }

    /* Sky canvas */
    sky.clearRect(0, 0, W, H);
    sky.globalCompositeOperation = 'lighter';
    sky.lineCap = front.lineCap = 'round';
    front.clearRect(0, 0, W, H);
    for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life -= dt;
        if (f.life <= 0) { flashes.splice(i, 1); continue; }
        const g = sky.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, f.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        sky.globalAlpha = .4 * f.life / f.max;
        sky.fillStyle = g;
        sky.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i], oy = r.y, ox = r.x;
        r.t += dt / r.dur;
        const e = 1 - Math.pow(1 - Math.min(r.t, 1), 2);
        r.x = r.sx + (r.tx - r.sx) * e; r.y = r.sy + (r.ty - r.sy) * e;
        sky.globalAlpha = 1; sky.strokeStyle = '#ffe9b0'; sky.lineWidth = 3.5 * S;
        sky.beginPath(); sky.moveTo(r.x, r.y); sky.lineTo(r.x - (r.x - ox) * 2.2, r.y - (r.y - oy) * 2.2 + 5); sky.stroke();
        if (Math.random() < dt * 45) spark(r.x, r.y, rand(-18, 18), rand(10, 50), '#ffb45a', .4, 2.2);
        if (r.t >= 1) { rockets.splice(i, 1); if (r.word) { wordBurst(r.word, r.tx, r.ty, r.width, r.big, r.over); sfx.boom(.32); } else { burst(r.tx, r.ty); if (r.sound) sfx.boom(.2); } }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life -= dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        const k = Math.exp(-p.drag * dt), f = p.life / p.max;
        p.vx *= k; p.vy = p.vy * k + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const c = p.over ? front : sky;
        c.globalAlpha = Math.min(1, f * 1.8);
        c.strokeStyle = p.color;
        c.lineWidth = Math.max(.8, p.w * (.35 + .65 * f));
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * p.tail, p.y - p.vy * p.tail + .01); c.stroke();
    }

    /* Front canvas */
    if (state === 'launch') leaving.forEach((d) => {
        if (d.el.style.visibility === 'hidden') return;
        const r = d.el.getBoundingClientRect();
        for (let i = 0; i < 2; i++) puff(r.left + r.width / 2 + rand(-8, 8) * U, r.bottom + 14 * U, rand(-110, 110) * S, rand(20, 130) * S, rand(7, 15) * U * clamp(r.width / (104 * U), .4, 1), rand(.5, .95), pick(['#e9e2d6', '#cfc8c0', '#ffd9a0']));
    });
    for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life -= dt;
        if (p.life <= 0) { puffs.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y = Math.min(p.y + p.vy * dt, wallTop - 2); p.vx *= 1 - 2.4 * dt; p.vy *= 1 - 2.4 * dt;
        const f = p.life / p.max;
        front.globalAlpha = Math.min(1, f * 1.6) * .9; front.fillStyle = p.color;
        front.beginPath(); front.arc(p.x, p.y, p.r * (f < .5 ? .5 + f : 1.250 - f * .5), 0, 6.283); front.fill();
    }
    for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i], k = Math.exp(-1.9 * dt);
        p.life -= dt;
        if (p.life <= 0 || p.y > H + 20) { bits.splice(i, 1); continue; }
        p.vx *= k; p.vy = p.vy * k + 420 * S * dt;
        p.tilt += p.vt * dt; p.rot += p.vr * dt;
        p.x += (p.vx + Math.sin(p.tilt) * 40 * S) * dt; p.y += p.vy * dt;
        front.save();
        front.globalAlpha = Math.min(1, p.life);
        front.translate(p.x, p.y); front.rotate(p.rot); front.scale(1, Math.cos(p.tilt));
        front.fillStyle = p.color;
        front.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        front.restore();
    }
    if (state === 'burning') {
        const p = fusePoint();
        front.globalAlpha = 1; front.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
            const a = rand(0, 6.283), l = rand(7, 19) * U;
            front.strokeStyle = pick(['#ffd23f', '#fff6d8', '#ff8a3c']); front.lineWidth = rand(1.5, 3.200) * U;
            front.beginPath(); front.moveTo(p.x, p.y); front.lineTo(p.x + Math.cos(a) * l, p.y + Math.sin(a) * l); front.stroke();
        }
        front.fillStyle = '#fff'; front.beginPath(); front.arc(p.x, p.y, 4.5 * U, 0, 6.283); front.fill();
    }
    front.globalAlpha = 1;
    requestAnimationFrame(frame);
}

/* ================= REAL CLOCK ================= */
let counting = false;
function tickClock() {
    const left = midnight - Date.now(), el = $('clock');
    if (left <= 0) {
        el.textContent = '';
        if (counting && state === 'party') {
            partyAt = nextShow = clock;
            const gap = openSky();
            if (gap) { skyShow(gap, String(newYear)); wordGap = clock + 3.6; }
            [.14, .86].forEach((q) => {
                const x = W * q, y = wallTop - 60 * U;
                if (W >= H) rockets.push({ sx: x, sy: y, x, y, tx: x, ty: H * .27, t: 0, dur: .6, sound: true, word: String(newYear), width: W * .2 });
                else shoot(x, H * .2);
            });
            confetti(W / 2, wallTop - 60 * U, 90);
            playTune();
        }
        counting = false;
        return;
    }
    counting = true;
    const s = Math.ceil(left / 1000), p = (n) => String(n).padStart(2, '0');
    const d = Math.floor(s / 86400);
    el.innerHTML = TEXT[lang].clock(num(newYear), d ? num(d) : '', num(`${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`));
    /* If the page is open on the night itself, the fuse lights so that zero lands on midnight. */
    if (left <= FUSE_SECONDS * 1000 && who === 'old') light();
}

/* ================= CONTROLS ================= */
function toast(text, ms = 2600) {
    const t = $('toast');
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toast.id);
    toast.id = setTimeout(() => { t.hidden = true; }, ms);
}

async function share() {
    const T = TEXT[lang];
    if (!/^https?:$/.test(location.protocol)) return toast(T.offline, 9000);
    const url = location.origin + location.pathname.replace(/index\.html$/, '') + (lang === 'en' ? '?lang=en' : ''), text = say(T.message);
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        try { await navigator.share({ title: document.title, text, url }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(text + '\n' + url); toast(T.copied); }
    catch (e) { toast(T.copy + url, 12000); }
}

$('begin').addEventListener('click', begin);
/* Tap a hung photo to see it large; the story waits meanwhile */
let holding = 0;
const closeView = () => { $('view').hidden = true; clearInterval(holding); readAt = -99; };
$('rope').addEventListener('click', (e) => {
    const m = e.target.closest('.memo'), pic = m && m.querySelector('image');
    if (!pic) return;
    $('view').querySelector('img').src = pic.getAttribute('href');
    $('view').querySelector('p').textContent = m.querySelector('figcaption').textContent;
    $('view').hidden = false;
    readAt = clock;
    clearInterval(holding);
    holding = setInterval(() => { readAt = clock; }, 200);
});
$('view').addEventListener('click', closeView);
$('now').querySelector('img').addEventListener('click', (e) => {
    $('view').querySelector('img').src = e.target.getAttribute('src');
    $('view').querySelector('p').textContent = e.target.alt;
    $('view').hidden = false;
    readAt = clock;
    clearInterval(holding);
    holding = setInterval(() => { readAt = clock; }, 200);
});
['light', 'replay', 'lang'].forEach((id) => $(id).addEventListener('click', () => { if (id !== 'lang') { $('now').hidden = true; card = -1; document.querySelectorAll('.ghost').forEach((g) => g.remove()); } }));
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeView(); });
$('replay').addEventListener('click', closeView);
/* The memory album: every photo of the year in one place, opened from the party */
$('albumBtn').addEventListener('click', () => {
    const grid = $('album').querySelector('div');
    grid.textContent = '';
    (TEXT[lang].oldStory[oldYear] || TEXT[lang].oldStory.any).filter((l) => isPhoto(l.art)).forEach((l) => {
        const fig = document.createElement('figure'), img = new Image(), cap = document.createElement('figcaption');
        img.src = `images/memories/${l.art}.jpg`;
        img.alt = cap.textContent = l.cap;
        img.onclick = () => {
            $('view').querySelector('img').src = img.src;
            $('view').querySelector('p').textContent = l.cap;
            $('view').hidden = false;
        };
        fig.append(img, cap);
        grid.append(fig);
    });
    $('album').querySelector('h2').textContent = lang === 'bn' ? 'স্মৃতির অ্যালবাম' : 'Memory album';
    $('album').hidden = false;
});
const closeAlbum = () => { $('album').hidden = true; };
$('album').querySelector('button').addEventListener('click', closeAlbum);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAlbum(); });
$('replay').addEventListener('click', () => { closeAlbum(); $('albumBtn').hidden = true; });
$('bubble').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') readAt = clock; });
$('bubble').addEventListener('pointerleave', () => { readAt = -99; });
$('light').addEventListener('click', strike);
$('next').addEventListener('click', () => { readAt = -99; advance(); });
$('skip').addEventListener('click', skip);
$('replay').addEventListener('click', () => { initAudio(); reset(); });
$('share').addEventListener('click', share);
$('lang').addEventListener('click', () => { lang = lang === 'bn' ? 'en' : 'bn'; setText(); });
$('mute').addEventListener('click', () => {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.7;
    const b = $('mute');
    b.setAttribute('aria-pressed', muted);
    b.querySelector('.on').toggleAttribute('hidden', muted);
    b.querySelector('.off').toggleAttribute('hidden', !muted);
});

$('scene').addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button, .toast, .hit, .memo, #view, #now img, #album')) return;
    if (state === 'party') {
        initAudio();
        if (e.clientY >= wallTop) return turnTo('wall');
        shoot(e.clientX, Math.max(e.clientY, 30));
        turnTo('sky');
    }
    else if (state === 'story') advance();
    else if (state === 'welcome' || state === 'ready') $(state === 'ready' ? 'light' : 'begin').animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 380 });
});
addEventListener('keydown', (e) => {
    if (e.repeat && e.key === 'Enter') e.preventDefault(); /* holding the key must not run through the whole story */
    if ((e.key === ' ' || e.key === 'Enter') && state === 'party' && !e.repeat && !e.target.closest('button')) { shoot(rand(.1, .9) * W, rand(.12, .4) * H); turnTo('sky'); }
    if (e.key === 'ArrowUp') turnTo('sky');
    if (e.key === 'ArrowDown') turnTo('wall');
});
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = clock; hover(e); } });
addEventListener('resize', resize);
$('scene').addEventListener('scroll', () => { $('scene').scrollTop = $('scene').scrollLeft = 0; });
/* If midnight started the show by itself, the first touch brings the sound in, and the song if it was missed. */
function wakeSound() {
    if (state === 'welcome' && !ac) return;
    initAudio();
    if (tuneDue && ac) ac.resume().then(() => { if (tuneDue && state === 'party') playTune(); }).catch(() => {});
}
['click', 'touchend', 'keydown'].forEach((type) => addEventListener(type, wakeSound, { passive: true }));
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

/* ================= GO ================= */
resize();
reset();
/* The fonts are files of their own. Ask for all of them now, because the fireworks draw with them too, and measure again when they are in. */
if (document.fonts) Promise.all([500, 600, 700].flatMap((w) => [document.fonts.load(w + " 20px 'Fredoka'", 'A'), document.fonts.load(w + " 20px 'Baloo Da 2'", '\u0995')])).then(resize).catch(() => {});
setInterval(tickClock, 200);
for (let i = 0; i < 3; i++) addLantern(H * (.2 + i * .17));
lanternGap = 3;
requestAnimationFrame((t) => { last = t; frame(t); });
})();
