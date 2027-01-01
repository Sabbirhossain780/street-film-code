// WHERE PEOPLE CAN GO on this corner: doors to the rest of the city, roofs, seats and the ways between them. Estimated from the place.
window.MAP = (() => {
  const P = window.PLACE, s = P.stall, th = s.rot * Math.PI / 180, at = (x, z) => [s.at[0] + x * Math.cos(th) + z * Math.sin(th), s.at[1] + x * Math.sin(th) - z * Math.cos(th)];
  const nodes = { lane: [-19, -19.5], lane1: [-12, -10.8], lane2: [-7, -2.2], south: [0, 2.4], west1: [-15.5, 5.6], west: [-50, 11.3], se: [13.5, 7.8], east2: [40, 26.5], north: [-1, 16.9], nw: [-14, 20.6], ne: [9.5, 23.6], flats: [12, 27.6], east: [44, 54.5] };
  const edges = [['lane', 'lane1'], ['lane1', 'lane2'], ['lane2', 'south'], ['lane2', 'west1'], ['south', 'west1'], ['west1', 'west'], ['south', 'se'], ['se', 'east2'], ['south', 'north'], ['north', 'nw'], ['north', 'ne'], ['ne', 'flats'], ['flats', 'east']];
  const spots = {
    keeper: [at(0, -.35)], stall: [-1.6, -.55, .55, 1.6].map(x => at(x, 1.2)), bench: [[-2.4, .2], [-1.2, .6], [4.2, 3.4], [5.4, 3.9], [-4.2, 1]],
    veg: [[7.6, 5]], rick1: [[16.2, 8.6]], rick2: [[18.3, 10]], guard: [[-3.6, 19]],
    awning: [[5.9, 22.3], [6.9, 23.3], [8, 24.3]], gate: [[-6.2, 19.9], [-7.3, 20.2], [-8.4, 20.5]], tap: [[9.4, 5]], eaves: [[-10.3, 1.9], [-11.5, 2.5]]
  };
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), nb = {}; for (const [a, b] of edges) { (nb[a] ||= []).push(b); (nb[b] ||= []).push(a); }
  const near = p => Object.keys(nodes).reduce((a, b) => D(nodes[b], p) < D(nodes[a], p) ? b : a), memo = {};
  function way(a, b) { const k = a + '>' + b; if (memo[k]) return memo[k]; const dist = { [a]: 0 }, prev = {}, todo = new Set(Object.keys(nodes)); while (todo.size) { let u = null; for (const x of todo) if (dist[x] != null && (u == null || dist[x] < dist[u])) u = x; if (u == null || u === b) break; todo.delete(u); for (const v of nb[u]) { const d = dist[u] + D(nodes[u], nodes[v]); if (dist[v] == null || d < dist[v]) { dist[v] = d; prev[v] = u; } } } const p = [b]; while (p[0] !== a) p.unshift(prev[p[0]]); return memo[k] = p; }
  const route = (p, q) => D(p, q) < 7 ? [[...q]] : [...way(near(p), near(q)).map(k => [...nodes[k]]), [...q]];
  return { nodes, spots, route };
})();
