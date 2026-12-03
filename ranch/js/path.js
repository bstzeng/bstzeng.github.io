// A* 找路：8 方向、不切角。passable(x, y) 決定能不能走。
export function findPath(n, passable, sx, sy, goalTest, hx, hy, maxNodes = 4000) {
  const key = (x, y) => y * n + x;
  const g = new Map();
  const came = new Map();
  const open = [];      // 小型二元堆積
  const push = (node) => {
    open.push(node);
    let i = open.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (open[p].f <= open[i].f) break;
      [open[p], open[i]] = [open[i], open[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = open[0];
    const last = open.pop();
    if (open.length) {
      open[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < open.length && open[l].f < open[m].f) m = l;
        if (r < open.length && open[r].f < open[m].f) m = r;
        if (m === i) break;
        [open[m], open[i]] = [open[i], open[m]];
        i = m;
      }
    }
    return top;
  };
  const h = (x, y) => {
    const dx = Math.abs(x - hx), dy = Math.abs(y - hy);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  const sk = key(sx, sy);
  g.set(sk, 0);
  push({ x: sx, y: sy, f: h(sx, sy) });
  let count = 0;
  while (open.length && count++ < maxNodes) {
    const cur = pop();
    const ck = key(cur.x, cur.y);
    if (goalTest(cur.x, cur.y)) {
      const path = [];
      let k = ck;
      while (k !== sk) {
        path.push([k % n, (k / n) | 0]);
        k = came.get(k);
      }
      return path.reverse();
    }
    const cg = g.get(ck);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      if (!passable(nx, ny) && !goalTest(nx, ny)) continue;
      if (dx && dy && (!passable(cur.x + dx, cur.y) || !passable(cur.x, cur.y + dy))) continue;
      const nk = key(nx, ny);
      const ng = cg + (dx && dy ? 1.414 : 1);
      if (ng < (g.has(nk) ? g.get(nk) : Infinity)) {
        g.set(nk, ng);
        came.set(nk, ck);
        push({ x: nx, y: ny, f: ng + h(nx, ny) });
      }
    }
  }
  return null;
}
