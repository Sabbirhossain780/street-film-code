// THE LIFE RULES. People with needs choose what to do next; what happens leaves marks that change later choices.
// Runs without any picture. Same seed and options = the same days, minute for minute.
// Every mark (wet, ill, broke, a debt, a feeling) remembers which event made it, so each event can name its causes.
window.LIFE = (() => {
  const START = 380, END = 1260, LEN = END - START;
  const str = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, TAG = {};
  // A dice roll named by who, when and what for. Turning rain off does not reshuffle anyone else's luck.
  const roll = (seed, day, t, a, b, what) => { let h = (TAG[what] ||= str(what)) ^ Math.imul(seed + 1, 0x9E3779B1); for (const v of [day, t, a, b]) { h = Math.imul(h ^ (v + 0x7F4A7C15), 0x85EBCA6B); h ^= h >>> 13; } h = Math.imul(h ^ (h >>> 16), 0xC2B2AE35); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  function run(P, MAP, opt) {
    const { seed = 1, days = 10, rain = true, memory = true, dry = [], record = false } = opt, n = P.length, id = Object.fromEntries(P.map((p, i) => [p.id, i]));
    const log = [], showers = [], R = (day, t, a, b, w) => roll(seed, day, t, a, b, w);
    const say = (kind, a, b, why, x) => { log.push({ i: log.length, day: D, t: T, kind, a, b, why: [...new Set(why.filter(c => c != null))], x }); return log.length - 1; };
    let D = 0, T = START;
    const compat = P.map((_, i) => P.map((_, j) => -.55 + 1.35 * roll(seed, 0, 0, Math.min(i, j), Math.max(i, j), 'compat')));
    const S = P.map((p, i) => ({ i, p, purse: p.purse, ill: 0, illBy: null, brokeBy: null, shy: null, wetLately: 0, umb: 0, umbBy: null, known: null, by: null }));
    const rel = P.map(() => P.map(() => ({ w: 0, met: 0, days: [], low: 0, by: [], debt: 0, debtBy: null, since: 0 })));
    const forget = () => rel.forEach(r => r.forEach(c => Object.assign(c, { w: 0, met: 0, days: [], low: 0, by: [], debt: 0, debtBy: null })));
    const stall = MAP.spots.stall, K = id.rahim, frames = record ? new Float32Array(days * LEN * n * 2) : null, acts = record ? new Uint8Array(days * LEN * n) : null, wet = new Float32Array(days * LEN);
    // Feelings move a little with talk and a lot with deeds. Crossing a line is logged, not planned.
    function feel(a, b, d, why) {
      const r = rel[a][b], was = r.w; r.w = clamp(r.w + d * (d > 0 ? 1 - Math.max(0, r.w) : 1), -1, 1); if (Math.abs(d) > .09 && why != null) { r.by.unshift(why); r.by.length = Math.min(r.by.length, 3); }
      const q = rel[b][a]; if (r.w < -.25 && was >= -.25) { r.low = 1; say('fellout', a, b, [why, ...r.by]); } else if (r.low && r.w > .03) { r.low = 0; say('madeup', a, b, [why, ...r.by]); } else if (r.w > .5 && was <= .5 && q.w > .35) say('friends', a, b, [why, ...r.by, ...q.by.slice(0, 1)]);
    }
    for (D = 0; D < days; D++) {
      T = START;
      if (!memory) { forget(); S.forEach(s => s.wetLately = 0); }
      // Weather: showers arrive at random, last 25 to 130 minutes. A wet-season assumption, not real January weather.
      const sh = []; if (rain && !dry.includes(D)) for (let k = 0; k < 2; k++) if (R(D, k, 0, 0, 'shower') < (k ? .2 : .5)) { const s = START + 30 + R(D, k, 0, 0, 'when') * (LEN - 180); sh.push({ s: s | 0, e: (s + 25 + 105 * R(D, k, 0, 0, 'long')) | 0, k: .5 + .5 * R(D, k, 0, 0, 'hard') }); }
      let raining = 0, rainBy = null, minder = -1, minderBy = null, closedBy = null, closedSaid = 0; const shut = {};
      for (const s of S) {
        const p = s.p, i = s.i; if (D % 7 === 0 && p.weekly) { s.purse += p.weekly; s.brokeBy = null; }
        Object.assign(s, { tea: .2 + .3 * R(D, 0, i, 0, 'tea0'), company: .3, wet: 0, wetBy: null, top: 0, x: MAP.nodes[p.home][0], y: MAP.nodes[p.home][1], in: 1, act: 'home', path: [], stay: 0, goal: null, seen: {}, looked: 0, ride: null, missed: {}, helped: 0, sold: 0, water: 60 + R(D, 0, i, 0, 'kettle') * 90, turned: {}, late: Math.round((R(D, 0, i, 0, 'late') - .4) * 24), with: null, found: 0 });
        s.umb = R(D, 0, i, 0, 'umb') < .15 + .65 * s.wetLately ? 1 : 0; s.umbBy = s.umb && s.wetLately > .3 ? s.wetMem : null;
        if (s.ill > 0 && s.ill-- > 0) { s.sick = 1; s.sickEv = say('ill', i, null, [s.illBy]); if (i === K) closedBy = s.sickEv; if (p.cost > 100) s.brokeBy = s.sickEv; } else s.sick = 0;
      }
      const on = (s, t) => !s.sick && (s.p.on || []).some(([a, b]) => t >= a + s.late && t < b), out = (s, t) => !s.sick && ((s.p.on || []).concat(s.p.out || [])).some(([a, b]) => t >= a + s.late && t < b);
      const open = () => (S[K].act === 'duty' && !S[K].path.length) || (minder >= 0 && S[minder].act === 'mind' && !S[minder].path.length);
      const keeper = () => S[K].act === 'duty' ? K : minder;
      const go = (s, act, spot, stay, extra) => { s.act = act; s.stay = stay; s.in = 0; s.path = MAP.route([s.x, s.y], spot); s.end = spot; Object.assign(s, { goal: null, cover: 0 }, extra); };
      const freeAt = place => { const q = MAP.spots[place]; for (let k = 0; k < q.length; k++) if (!S.some(o => o.place === place && o.slot === k && !o.in)) return k; return -1; };
      const crowd = (s, place) => { let v = 0; for (const o of S) if (o !== s && !o.in && o.place === place && !o.path.length) v += rel[s.i][o.i].w; return v; };
      function choose(s) {
        const p = s.p, i = s.i, c = [], far = q => Math.hypot(q[0] - s.x, q[1] - s.y), noise = k => .12 * R(D, T, i, k, 'mood');
        const here = on(s, T), exposed = raining && !s.umb;
        if (!out(s, T)) return s.in || go(s, 'home', MAP.nodes[p.home], 9999, { place: null });
        if (here) { const q = p.role === 'away' ? MAP.nodes[p.away] : MAP.spots[p.role === 'puller' ? i === id.kashem ? 'rick1' : 'rick2' : p.role === 'stall' ? 'keeper' : p.role][0]; c.push([.62 + (p.role === 'away' ? .5 : 0) + (p.role === 'stall' ? .6 : 0) - (exposed && p.role !== 'stall' && p.role !== 'guard' ? .25 : 0), () => go(s, 'duty', q, p.role === 'away' ? 9999 : 25, { place: p.role })]); }
        else if (p.role === 'free' || p.out) c.push([.3 + .3 * s.company + noise(1), () => { const q = MAP.spots.bench, k = freeAt('bench'); if (k >= 0) go(s, 'sit', q[k], 25, { place: 'bench', slot: k }); else s.stay = 10; }]);
        if (i !== K && !shut[i] && freeAt('stall') >= 0 && T > s.looked) { let v = s.tea * 1.05 + .25 * crowd(s, 'stall') + .25 * s.company - far(stall[0]) * .008 + noise(2) + Math.min(0, rel[i][K].w) * .8; if (here) v -= .3; c.push([v, () => { const k = freeAt('stall'); go(s, 'tea', stall[k], 22, { place: 'stall', slot: k, asked: 0, queue: 0 }); }]); }
        // Out of the rain: any roof will do, but company matters, and so does who turned you away.
        if (exposed && p.role !== 'stall' && !(here && p.role === 'guard')) for (const pl of ['stall', 'awning', 'gate', 'eaves']) { const k = freeAt(pl); if (k >= 0 && !s.turned[pl]) c.push([.95 + s.p.frail * .3 - s.p.greedy * (p.role === 'puller' ? .5 : 0) - far(MAP.spots[pl][0]) * .02 + .35 * crowd(s, pl) + noise(3 + k), () => go(s, 'shelter', MAP.spots[pl][k], 15, { place: pl, slot: k, rainBy })]); }
        // Someone expected is missing: a friend goes to see them.
        for (const o of S) if (o.sick && s.missed[o.i] && !s.seen[o.i] && !here) c.push([.55 + .9 * rel[i][o.i].w, () => go(s, 'visit', MAP.nodes[o.p.home], 25, { place: null, who: o.i })]);
        if (S[K].sick && minder < 0 && s.found && p.role === 'free' && rel[i][K].w > .3) c.push([.5 + .8 * rel[i][K].w, () => { minder = i; minderBy = say('minds', i, K, [closedBy, ...rel[i][K].by.slice(0, 2)]); go(s, 'mind', MAP.spots.keeper[0], 200, { place: 'keeper' }); }]);
        let best = null; for (const q of c) if (!best || q[0] > best[0]) best = q; if (best) best[1](); else if (!s.in) s.stay = 10;
      }
      function arrive(s) {
        const i = s.i, p = s.p;
        if (s.act === 'home') { s.in = 1; s.place = null; return; }
        if (s.act === 'duty' && p.role === 'away') { s.in = 1; s.stay = 9999; return; }
        if (s.act === 'visit') { const o = s.who; s.seen[o] = 1; s.in = 1; const e = say('visits', i, o, [s.missed[o], ...rel[i][o].by.slice(0, 1)]); feel(o, i, .35, e); feel(i, o, .1, e); }
        if (s.place === 'gate' && s.act === 'shelter') { const g = id.babul, G = S[g]; if (on(G, T) && G.place === 'guard' && !G.path.length) { if (rel[g][i].w + G.p.kind * .4 + p.frail * .1 < .15) { const e = say('turned', g, i, [s.rainBy, ...rel[g][i].by.slice(0, 1)]); s.turned.gate = 1; feel(i, g, -.3, e); s.place = null; s.slot = -1; s.stay = 0; } else if (rel[g][i].met < 1) { const e = say('letin', g, i, [s.rainBy]); feel(i, g, .15, e); } } }
      }
      for (T = START; T < END; T++) {
        const r = sh.find(q => T >= q.s && T < q.e), was = raining; raining = r ? r.k : 0; wet[D * LEN + T - START] = raining;
        if (raining && !was) { rainBy = say('rain', null, null, []); for (const s of S) if (!s.in && s.act !== 'duty') s.stay = Math.min(s.stay, 1); else if (!s.in) s.stay = Math.min(s.stay, 2); }
        if (!S[K].sick && T === 420) closedBy = null;
        for (const s of S) {
          const p = s.p, i = s.i;
          if (s.ride != null) { if (raining) soak(s); if (T >= s.ride) { s.ride = null; s.in = 0; s.x = MAP.nodes.east2[0]; s.y = MAP.nodes.east2[1]; go(s, 'duty', MAP.spots[i === id.kashem ? 'rick1' : 'rick2'][0], 25, { place: 'puller' }); } continue; }
          if (!s.in) { s.tea = Math.min(1, s.tea + .0045); s.company = Math.min(1, s.company + .004 * (.5 + p.social)); }
          const roof = s.place && ['stall', 'awning', 'gate', 'eaves', 'keeper', 'guard'].includes(s.place) && !s.path.length;
          if (raining && !s.in && !roof && !s.umb) soak(s); else s.wet = Math.max(0, s.wet - .004);
          if (s.in) { if (out(s, T) && (s.act === 'home' || s.stay < 9999)) { if (s.stay > 0 && s.act === 'visit') s.stay--; else choose(s); } else if (s.act === 'duty' && !on(s, T)) { s.act = 'x'; choose(s); } else if (s.act === 'visit' && !out(s, T)) { s.in = 0; go(s, 'home', MAP.nodes[p.home], 9999, { place: null }); } continue; }
          if (s.path.length) { let d = 4.2; while (d > 0 && s.path.length) { const q = s.path[0], l = Math.hypot(q[0] - s.x, q[1] - s.y); if (l <= d) { s.x = q[0]; s.y = q[1]; d -= l; s.path.shift(); } else { s.x += (q[0] - s.x) / l * d; s.y += (q[1] - s.y) / l * d; d = 0; } } if (!s.path.length) arrive(s); continue; }
          if (s.act === 'tea') tea(s);
          if (s.act === 'duty') work(s);
          if (--s.stay <= 0) { if (s.act === 'mind' && T < 1180) { s.stay = 60; continue; } choose(s); }
        }
        if (T % 2 === 0) meet();
        if (T > 600 && T % 15 === 0) for (const s of S) if (!s.in && !s.path.length) for (const o of S) if (o.sick && !s.missed[o.i] && rel[s.i][o.i].w > .3 && rel[s.i][o.i].days.filter(d => d >= D - 4).length > 1) s.missed[o.i] = say('misses', s.i, o.i, [o.sickEv, ...rel[s.i][o.i].by.slice(0, 1)]);
        if (record) for (const s of S) { const q = (D * LEN + T - START) * n + s.i; frames[q * 2] = s.x; frames[q * 2 + 1] = s.y; acts[q] = s.ride != null ? 9 : s.in ? 0 : s.path.length ? 1 + 4 * s.umb * (raining ? 1 : 0) : s.act === 'sit' ? 3 : 2 + 4 * s.umb * (raining ? 1 : 0); }
      }
      function soak(s) { s.wet = Math.min(1, s.wet + .03 * raining); if (s.wet > .45 && s.top <= .45) s.wetBy = say('soaked', s.i, null, [rainBy, s.ride != null ? s.rideBy : null]); s.top = Math.max(s.top, s.wet); }
      // Tea costs 10. No money: you ask, and the answer depends on what you two have been through.
      function tea(s) {
        if (s.asked) return; const i = s.i; if (!open()) { if (!S[K].sick && on(S[K], T)) { s.stay = Math.max(s.stay, 4); if (++s.queue > 12) { s.looked = T + 60; s.stay = 1; } return; } s.asked = 1; s.looked = T + 120; s.stay = 2; if (S[K].sick) { s.found = 1; if (!closedSaid) { closedSaid = 1; closedBy = say('closed', i, K, [S[K].sickEv]); } } return; }
        s.asked = 1; const k = keeper(), q = rel[K][i], m = rel[i][K];
        if (s.purse >= 10 + q.debt && q.debt) { s.purse -= q.debt; S[K].purse += q.debt; const late = D - q.since; const e = say('repays', i, K, [q.debtBy], late); q.debt = 0; feel(K, i, late > 3 ? .1 : .18, e); }
        if (s.purse >= 10) { s.purse -= 10; S[K].purse += 10; s.tea = 0; return; }
        if (k !== K) { s.stay = 8; return; }
        if (q.w + S[K].p.kind * .5 - q.debt * .012 + .1 * R(D, T, i, K, 'credit') > .2) { q.debt += 10; if (q.debt === 10) q.since = D; s.tea = 0; const e = say('credit', K, i, [s.brokeBy, ...q.by.slice(0, 1)]); q.debtBy = e; feel(i, K, .15, e); } else { const e = say('refused', K, i, [s.brokeBy, q.debt ? q.debtBy : null, ...q.by.slice(0, 1)]); feel(i, K, -.28, e); shut[i] = 1; s.stay = 1; }
      }
      function work(s) {
        const i = s.i, role = s.p.role;
        if (role === 'puller') { if (R(D, T, i, 0, 'fare') < .014 * (raining ? 1.9 : 1)) { const up = raining && s.p.greedy > .5; s.purse += up ? 50 : 30; s.ride = T + 25 + (R(D, T, i, 0, 'trip') * 25 | 0); s.in = 1; s.rideBy = null; } }
        if (role === 'veg') { if (R(D, T, i, 0, 'sale') < (raining ? .004 : .05)) { s.purse += 12; s.sold++; } if (raining && !s.spoilt && T % 5 === 0 && R(D, T, i, 0, 'spoil') < .1) { s.spoilt = D + 1; s.purse -= 60; s.brokeBy = say('spoilt', i, null, [rainBy]); } }
        if (role === 'stall') { if (R(D, T, i, 0, 'passer') < .025) s.purse += 10; if (--s.water <= 0) { s.water = 150; go(s, 'water', MAP.spots.tap[0], 4, { place: null }); } }   // the kettle runs dry
      }
      // Two people standing close may talk. Who they are, how they feel and how long they are stuck together decide the rest.
      function meet() {
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
          const A = S[a], B = S[b]; if (A.in || B.in || A.path.length || B.path.length || Math.abs(A.x - B.x) + Math.abs(A.y - B.y) > 4.6) continue;
          const ab = rel[a][b], ba = rel[b][a], stuck = A.act === 'shelter' || B.act === 'shelter', chill = Math.min(ab.w, ba.w);
          if (R(D, T, a, b, 'talk') > .05 * (A.p.social + B.p.social) * (chill < -.2 ? stuck ? 1 : .15 : 1) * (stuck ? 1.8 : 1)) continue;
          const c = compat[a][b] + .9 * (R(D, T, a, b, 'tone') - .5) + .15, e = stuck ? (A.stuckWith === b && A.stuckDay === D ? A.stuckEv : (A.stuckWith = b, A.stuckDay = D, A.stuckEv = say('stuck', a, b, [A.rainBy ?? B.rainBy ?? rainBy]))) : null;
          ab.met++; ba.met++; if (ab.days[ab.days.length - 1] !== D) { ab.days.push(D); ba.days.push(D); } A.company = Math.max(0, A.company - .3); B.company = Math.max(0, B.company - .3);
          const d = .055 * c * (stuck ? 1.5 : 1); if (e != null) { for (const q of [ab, ba]) if (q.by[0] !== e && q.by[1] !== e) { q.by.unshift(e); q.by.length = Math.min(3, q.by.length); } } feel(a, b, d, e); feel(b, a, d, e);
          // Small kindnesses, offered by kind people to those who need them.
          for (const [x, y] of [[A, B], [B, A]]) { const w = rel[x.i][y.i].w + x.p.kind * .6;
            if (raining && x.umb && !y.umb && !on(y, T) && !x.helped && w > .55) { x.helped = 1; y.umb = 1; const k = say('umbrella', x.i, y.i, [rainBy, x.umbBy, ...rel[x.i][y.i].by.slice(0, 1)]); feel(y.i, x.i, .25, k); feel(x.i, y.i, .1, k); }
            else if (y.purse < 10 && x.purse > 120 && !rel[x.i][y.i].debt && x.i !== K && w > .7) { x.purse -= 50; y.purse += 50; const k = say('lends', x.i, y.i, [y.brokeBy, ...rel[x.i][y.i].by.slice(0, 2)]); Object.assign(rel[x.i][y.i], { debt: 50, debtBy: k, since: D }); feel(y.i, x.i, .25, k); }
            else if (rel[y.i][x.i].debt && y.i !== K && x.purse > rel[y.i][x.i].debt + 40) { const q = rel[y.i][x.i]; x.purse -= q.debt; y.purse += q.debt; q.debt = 0; const k = say('repays', x.i, y.i, [q.debtBy], D - q.since); feel(y.i, x.i, .15, k); } }
        }
      }
      T = END;
      for (const s of S) {
        const p = s.p, i = s.i; if (p.cost) { s.purse -= p.cost; if (s.purse < 0) s.purse = 0; }
        if (p.role !== 'puller' && p.role !== 'veg' && s.purse > 0 && !p.weekly) s.brokeBy = null; if (s.purse > 200) s.brokeBy = null; if (s.spoilt && s.spoilt < D) s.spoilt = 0;
        s.wetLately = Math.max(s.wetLately * .6, s.top > .45 ? 1 : 0); if (s.top > .45) s.wetMem = s.wetBy;
        if (s.top > .45 && !s.sick && R(D, 0, i, 0, 'cold') < (s.top - .2) * (.25 + .75 * p.frail)) { s.ill = 1 + (R(D, 1, i, 0, 'cold') * 2.2 | 0); s.illBy = s.wetBy; }
        for (let j = 0; j < n; j++) { const q = rel[i][j]; if (q.debt && D - q.since > 2) feel(i, j, -.11, q.debtBy); q.w *= q.w < 0 ? .95 : .985; }
      }
      if (minder >= 0) { const e = minderBy; feel(K, minder, .4, e); feel(minder, K, .1, e); }
    }
    return { log, frames, acts, wet, rel, days, seed, opt, purse: S.map(s => s.purse) };
  }
  return { run, START, END, LEN, roll };
})();
