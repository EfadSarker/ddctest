// Headline fitting engine: measures with the real loaded font, wraps on word
// boundaries, and breaks over-long words only on grapheme-cluster boundaries
// (so Bengali conjuncts / vowel signs are never split).
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('bn', { granularity: 'grapheme' }) : null;
const graphemes = (s) => (seg ? [...seg.segment(s)].map((x) => x.segment) : [...s]);

export function wrap(ctx, text, maxW) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if (ctx.measureText(word).width > maxW) {
        if (line) { lines.push(line); line = ''; }
        let part = '';
        for (const g of graphemes(word)) {
          if (part && ctx.measureText(part + g).width > maxW) { lines.push(part); part = ''; }
          part += g;
        }
        line = part;
        continue;
      }
      const t = line ? line + ' ' + word : word;
      if (ctx.measureText(t).width <= maxW) line = t;
      else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}

export function setFont(ctx, o, size) {
  ctx.font = `${o.weight} ${size}px "${o.font}", sans-serif`;
  try { ctx.letterSpacing = (o.ls || 0) + 'px'; } catch { /* unsupported */ }
}

/** @returns {{lines:string[], size:number, height:number, status:'fits'|'adjusted'|'attention'}} */
export function fitHeadline(ctx, text, box, o) {
  const run = (size) => {
    setFont(ctx, o, size);
    const lines = wrap(ctx, text, box.w);
    return { lines, size, height: lines.length * size * o.lh };
  };
  const ok = (r) => r.height <= box.h && r.lines.length <= o.maxLines;
  if (!o.auto) {
    const r = run(o.size);
    return { ...r, status: ok(r) ? 'fits' : 'attention' };
  }
  let r = run(o.max);
  if (ok(r)) return { ...r, status: 'fits' };
  let lo = o.min, hi = o.max, best = null;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    const t = run(mid);
    if (ok(t)) { best = t; lo = mid; } else hi = mid;
  }
  if (!best) { const t = run(o.min); if (ok(t)) best = t; }
  if (best) { setFont(ctx, o, best.size); return { ...best, status: 'adjusted' }; }
  r = run(o.min); // never truncate: draw everything at the minimum size and warn
  return { ...r, status: 'attention' };
}
