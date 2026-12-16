// 小白板：平板橫放時，題目旁邊的練習區。換題時畫面重畫，白板就自然清空。
const COLORS = [['#263238', '黑筆'], ['#e53935', '紅筆'], ['#1e88e5', '藍筆']];

export function mountBoard(host) {
  if (!host) return;
  host.innerHTML = `
    <div class="wb-tools">
      <span class="wb-title">✏️ 小白板</span>
      ${COLORS.map(([c, n], i) => `<button class="wb-pen ${i ? '' : 'on'}" data-c="${c}" aria-label="${n}" style="--c:${c}"></button>`).join('')}
      <button class="wb-pen wb-eraser" data-c="erase" aria-label="橡皮擦">🧽</button>
      <button class="wb-undo" aria-label="復原上一筆">↶</button>
      <button class="wb-clear" aria-label="清空白板">🗑 清空</button>
    </div>
    <div class="wb-paper"><canvas></canvas>
      <div class="wb-ask" hidden><p>要把白板全部擦掉嗎？</p><div><button class="wb-no">不要</button><button class="wb-yes">擦掉</button></div></div>
    </div>`;
  const paper = host.querySelector('.wb-paper');
  const cv = host.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const ask = host.querySelector('.wb-ask');
  const strokes = []; // 每一筆：{ c, w, pts:[[x,y]...] }，座標用 CSS px，縮放時可以重畫
  let pen = COLORS[0][0], cur = null, pid = null;

  const line = (s, a, b) => {
    ctx.globalCompositeOperation = s.c === 'erase' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.c === 'erase' ? '#000' : s.c;
    ctx.lineWidth = s.w;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  };
  const drawStroke = (s) => { const p = s.pts; if (p.length === 1) line(s, p[0], [p[0][0] + 0.1, p[0][1]]); for (let i = 1; i < p.length; i++) line(s, p[i - 1], p[i]); };
  const redraw = () => { ctx.clearRect(0, 0, cv.width, cv.height); strokes.forEach(drawStroke); };
  const fit = () => {
    const r = paper.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width || !r.height) return;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = ctx.lineJoin = 'round';
    redraw();
  };
  new ResizeObserver(fit).observe(paper);

  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => {
    if (pid !== null || !ask.hidden) return;
    pid = e.pointerId;
    cv.setPointerCapture(pid);
    cur = { c: pen, w: pen === 'erase' ? 26 : 3.5, pts: [pos(e)] };
    strokes.push(cur);
    drawStroke(cur);
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid || !cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) { const p = pos(ev); line(cur, cur.pts[cur.pts.length - 1], p); cur.pts.push(p); }
  });
  const end = (e) => { if (e.pointerId === pid) { pid = null; cur = null; } };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);

  host.querySelectorAll('.wb-pen').forEach((b) => b.addEventListener('click', () => {
    pen = b.dataset.c;
    host.querySelectorAll('.wb-pen').forEach((x) => x.classList.toggle('on', x === b));
  }));
  host.querySelector('.wb-undo').addEventListener('click', () => { strokes.pop(); redraw(); });
  // 清空要再確認一次，免得不小心按到
  host.querySelector('.wb-clear').addEventListener('click', () => { if (strokes.length) ask.hidden = false; });
  host.querySelector('.wb-no').addEventListener('click', () => { ask.hidden = true; });
  host.querySelector('.wb-yes').addEventListener('click', () => { strokes.length = 0; redraw(); ask.hidden = true; });
}
