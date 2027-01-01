// THE RULES. How things behave anywhere, given only routes and distances. Knows nothing about this corner's looks or any story.
window.RULES = (() => {
  // Where the sun is, from date, time and place (NOAA low-precision formula).
  function sun(lat, lon, utc, day, hour) {
    const P = Math.PI, u = hour - utc, g = 2 * P / 365 * (day - 1 + (u - 12) / 24), { sin, cos, tan } = Math;
    const eq = 229.18 * (.000075 + .001868 * cos(g) - .032077 * sin(g) - .014615 * cos(2 * g) - .040849 * sin(2 * g));
    const dec = .006918 - .399912 * cos(g) + .070257 * sin(g) - .006758 * cos(2 * g) + .000907 * sin(2 * g) - .002697 * cos(3 * g) + .00148 * sin(3 * g);
    const ha = ((u * 60 + eq + 4 * lon) / 4 - 180) * P / 180, p = lat * P / 180;
    return { elev: Math.asin(sin(p) * sin(dec) + cos(p) * cos(dec) * cos(ha)), az: Math.atan2(-sin(ha), cos(p) * tan(dec) - sin(p) * cos(ha)) };
  }
  // A smooth route you can ask for a point and a heading at any distance along it.
  function route(pts) {
    const q = []; const n = pts.length;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 14; k++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)], t = k / 14, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      q.push([f(0), f(1)]);
    }
    q.push(pts[n - 1]); const s = [0]; for (let i = 1; i < q.length; i++) s[i] = s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
    return { len: s[s.length - 1], at(x) { x = Math.max(0, Math.min(x, s[s.length - 1] - .001)); let i = 1; while (s[i] < x) i++; const t = (x - s[i - 1]) / (s[i] - s[i - 1]), a = q[i - 1], b = q[i]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } };
  }
  // Intelligent Driver Model (Treiber, 2000): keep a wanted speed, keep a safe gap to whatever is ahead.
  const idm = (v, v0, gap, dv, a = 1, b = 1.6, T = 1.1, s0 = 1) => a * (1 - (v / v0) ** 4 - ((s0 + Math.max(0, v * T + v * dv / (2 * Math.sqrt(a * b)))) / Math.max(gap, .2)) ** 2);

  function World(spec, rnd = Math.random) {
    const W = { t: 0, movers: [], walkers: [], dog: { ...spec.dog, up: 0 } };
    for (const [r, l] of spec.lanes.entries()) { l.r = route(l.pts); let s = rnd() * 6; while (s < l.r.len - 4) { add(r, s); s += 9 + rnd() * l.gap; } }
    function add(lane, s) { const k = spec.kinds[pick(spec.kinds)]; W.movers.push({ lane, s, v: k.v * .8, v0: k.v * (.85 + rnd() * .3), len: k.len, off: (rnd() - .5) * 1.6, kind: k.id, skin: rnd(), stuck: 0 }); }
    function pick(k) { let x = rnd() * k.reduce((a, b) => a + b.w, 0), i = 0; while ((x -= k[i].w) > 0) i++; return i; }
    for (let i = 0; i < spec.people; i++) { const p = spec.paths[i % spec.paths.length]; p.r = p.r || route(p.pts); W.walkers.push({ p, s: rnd() * p.r.len, dir: rnd() < .5 ? 1 : -1, v: 0, v0: 1 + rnd() * .5, off: (rnd() - .5) * 2, skin: rnd(), wait: 0 }); }
    W.step = dt => {
      W.t += dt;
      for (const m of W.movers) { const p = spec.lanes[m.lane].r.at(m.s); m.h = p.h; m.x = p.x - Math.sin(p.h) * m.off; m.y = p.y + Math.cos(p.h) * m.off; }
      for (const w of W.walkers) { const p = w.p.r.at(w.s); w.h = p.h + (w.dir < 0 ? Math.PI : 0); w.x = p.x - Math.sin(p.h) * w.off; w.y = p.y + Math.cos(p.h) * w.off; }
      // Drivers: the nearest thing inside the strip they are about to sweep is what they follow.
      for (const m of W.movers) {
        let gap = 99, lead = 0; const c = Math.cos(m.h), s = Math.sin(m.h);
        const see = (x, y, half, side, v) => { const dx = x - m.x, dy = y - m.y, f = dx * c + dy * s, l = Math.abs(-dx * s + dy * c); if (f > .1 && f < 22 && l < side) { const g = f - m.len / 2 - half; if (g < gap) { gap = g; lead = v; } } };
        for (const o of W.movers) if (o !== m && (o.lane === m.lane || m.stuck < 5)) see(o.x, o.y, o.len / 2, 1.25, o.v * Math.max(0, Math.cos(o.h - m.h)));
        for (const w of W.walkers) see(w.x, w.y, .3, .75, 0); for (const w of W.others || []) see(w.x, w.y, .3, .75, 0);
        m.a = Math.max(-5, idm(m.v, m.v0, gap, m.v - lead));
      }
      for (const m of W.movers) { m.v = Math.max(0, m.v + m.a * dt); m.stuck = m.v < .15 ? m.stuck + dt : Math.max(0, m.stuck - dt * 2); m.s += m.v * dt; if (m.s > spec.lanes[m.lane].r.len - .5 && !W.movers.some(o => o !== m && o.lane === m.lane && o.s < 7)) { m.s = 0; m.v = m.v0 * .7; } }
      // People on foot: cross when nothing would reach them in the next few seconds; bolder the longer they wait.
      for (const w of W.walkers) {
        let go = 1;
        if (w.p.cross) { const c = Math.cos(w.h), s = Math.sin(w.h), need = Math.max(.9, 2.6 - w.wait * .25);
          for (const m of W.movers) { const px = w.x + c * 1.6, py = w.y + s * 1.6, dx = px - m.x, dy = py - m.y, f = dx * Math.cos(m.h) + dy * Math.sin(m.h), l = Math.abs(-dx * Math.sin(m.h) + dy * Math.cos(m.h)); if (m.v < .4 ? l < .7 && Math.abs(f) < m.len / 2 + .2 : l < 1.5 && f > -m.len / 2 - .5 && f < m.len / 2 + .6 + m.v * need) go = 0; } }
        w.wait = go ? Math.max(0, w.wait - dt) : w.wait + dt; w.v += ((go ? w.v0 : 0) - w.v) * Math.min(1, dt * 4); w.s += w.v * w.dir * dt;
        if (w.s > w.p.r.len) { w.s = w.p.r.len; w.dir = -1; } if (w.s < 0) { w.s = 0; w.dir = 1; }
      }
      // The dog sleeps, and lifts its head when someone comes close.
      const near = [...W.walkers, ...W.movers].some(o => Math.hypot(o.x - W.dog.at[0], o.y - W.dog.at[1]) < 2.6); W.dog.up += ((near ? 1 : 0) - W.dog.up) * Math.min(1, dt * 2);
    };
    W.step(0); return W;
  }
  return { sun, route, idm, World };
})();
