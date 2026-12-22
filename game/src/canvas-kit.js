// Canvas drawing kit shared by every renderer: rounded rectangles,
// labelled text, wrapped lines, and the hotspot registry the input
// handler clicks against. Renderers register a hotspot for every
// clickable thing they paint, in paint order; input searches the
// registry back to front so the topmost thing wins the click.

export const hotspots = [];

export function addHotspot(x, y, w, h, action, arg, label) {
  hotspots.push({ x, y, w, h, action, arg, label });
}

export function clearHotspots() {
  hotspots.length = 0;
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, colour, align = 'left', weight = '700') {
  ctx.font = weight + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Greedy word wrap measured in the real font, capped at maxLines.
export function wrapLines(ctx, str, maxWidth, size, weight = '600', maxLines = 4) {
  ctx.font = weight + ' ' + size + 'px Georgia, "Times New Roman", serif';
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) return lines;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

// Soft ellipse shadow that grounds sacks, crates and the keeper.
export function groundShadow(ctx, cx, cy, rx, ry, alpha = 0.3) {
  ctx.fillStyle = 'rgba(40,20,8,' + alpha + ')';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
