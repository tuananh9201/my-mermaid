/**
 * Converts an ASCII UI wireframe into a clean, themed vector SVG
 * with zero <foreignObject> elements so PNG clipboard export works reliably.
 */

const CELL_W = 10;
const CELL_H = 24;
const PAD = 20;

const FONT_SANS = "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FONT_MONO = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

const TOP_LEFT = new Set(['+', '┌']);
const TOP_RIGHT = new Set(['+', '┐']);
const BOT_LEFT = new Set(['+', '└']);
const BOT_RIGHT = new Set(['+', '┘']);
const H_EDGE = new Set(['-', '─', '=', '═', '+', '┬', '┴', '┼']);
const V_EDGE = new Set(['|', '│', '+', '├', '┤', '┼']);

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isHorizontalSpan(grid, r, c1, c2) {
  for (let c = c1 + 1; c < c2; c++) {
    if (!H_EDGE.has(grid[r][c])) return false;
  }
  return true;
}

function isVerticalSpan(grid, c, r1, r2) {
  for (let r = r1 + 1; r < r2; r++) {
    if (!V_EDGE.has(grid[r][c])) return false;
  }
  return true;
}

function detectBoxes(grid, rows, cols) {
  const boxes = [];

  for (let r1 = 0; r1 < rows - 2; r1++) {
    for (let c1 = 0; c1 < cols - 2; c1++) {
      if (!TOP_LEFT.has(grid[r1][c1])) continue;
      if (!H_EDGE.has(grid[r1][c1 + 1]) || !V_EDGE.has(grid[r1 + 1][c1])) continue;

      // Collect candidate top-right corners on row r1
      for (let c2 = c1 + 2; c2 < cols; c2++) {
        const ch = grid[r1][c2];
        if (!H_EDGE.has(ch) && !TOP_RIGHT.has(ch)) break;
        if (!TOP_RIGHT.has(ch)) continue;
        if (!V_EDGE.has(grid[r1 + 1][c2])) continue;

        // Trace downwards for the first matching bottom edge
        for (let r2 = r1 + 2; r2 < rows; r2++) {
          const bl = grid[r2][c1];
          const br = grid[r2][c2];
          if (!V_EDGE.has(bl) && !BOT_LEFT.has(bl)) break;
          if (!V_EDGE.has(br) && !BOT_RIGHT.has(br)) break;

          if (
            BOT_LEFT.has(bl) &&
            BOT_RIGHT.has(br) &&
            isHorizontalSpan(grid, r2, c1, c2) &&
            isVerticalSpan(grid, c1, r1, r2) &&
            isVerticalSpan(grid, c2, r1, r2)
          ) {
            boxes.push({
              r1,
              c1,
              r2,
              c2,
              area: (r2 - r1) * (c2 - c1),
            });
            break;
          }
        }
      }
    }
  }

  // Sort outermost first so nested cards paint on top
  boxes.sort((a, b) => b.area - a.area);

  // Compute nesting depth for subtle visual hierarchy
  for (let i = 0; i < boxes.length; i++) {
    let depth = 0;
    for (let j = 0; j < boxes.length; j++) {
      if (i === j) continue;
      const outer = boxes[j];
      const inner = boxes[i];
      if (
        outer.r1 < inner.r1 &&
        outer.c1 < inner.c1 &&
        outer.r2 > inner.r2 &&
        outer.c2 > inner.c2
      ) {
        depth++;
      }
    }
    boxes[i].depth = depth;
  }

  return boxes;
}

function findEnclosingBox(boxes, r, cStart, cEnd) {
  let best = null;
  for (const box of boxes) {
    if (r > box.r1 && r < box.r2 && cStart > box.c1 && cEnd < box.c2) {
      if (!best || box.area < best.area) {
        best = box;
      }
    }
  }
  return best;
}

function isAllUpperCaseLabel(text) {
  const letters = text.replace(/[^A-Za-zÀ-ỹ]/g, '');
  return letters.length >= 2 && letters === letters.toUpperCase();
}

function tokenizeSegment(segmentText, baseCol) {
  const tokens = [];
  const trimmed = segmentText.trim();
  if (!trimmed) return tokens;

  // Standalone horizontal divider line
  if (/^[-─=═]{4,}$/.test(trimmed)) {
    const startOffset = segmentText.indexOf(trimmed);
    tokens.push({
      type: 'divider',
      c1: baseCol + startOffset,
      c2: baseCol + startOffset + trimmed.length - 1,
    });
    return tokens;
  }

  // Match inline widgets:
  // 1) Input: [___] or [___placeholder___]
  // 2) Checkbox: [ ] / [x] / [X] / [✓]
  // 3) Radio: ( ) / (o) / (x) / (•)
  // 4) Logo / Image badge: [ LOGO: ... ]
  // 5) Button: [ Label ]
  const widgetRegex =
    /\[([^\]]*(?:_{3,}|\.{3,})[^\]]*)\]|\[([ xX✓])\]|\(([ oOxX•])\)|\[\s*(?:LOGO|IMG|IMAGE|ICON|AVATAR)\s*:\s*([^\]]+?)\s*\]|\[([^\]]+)\]/gi;

  let lastIndex = 0;
  let match;

  while ((match = widgetRegex.exec(segmentText)) !== null) {
    if (match.index > lastIndex) {
      const rawText = segmentText.slice(lastIndex, match.index);
      const t = rawText.trim();
      if (t) {
        const leading = rawText.length - rawText.trimStart().length;
        tokens.push({
          type: 'text',
          text: t,
          c1: baseCol + lastIndex + leading,
          c2: baseCol + lastIndex + leading + t.length - 1,
        });
      }
    }

    const c1 = baseCol + match.index;
    const c2 = c1 + match[0].length - 1;

    if (match[1] !== undefined) {
      const placeholder = match[1].replace(/[_.]+/g, ' ').trim();
      tokens.push({ type: 'input', placeholder, c1, c2 });
    } else if (match[2] !== undefined) {
      const checked = match[2].trim().length > 0;
      tokens.push({ type: 'checkbox', checked, c1, c2 });
    } else if (match[3] !== undefined) {
      const checked = match[3].trim().length > 0;
      tokens.push({ type: 'radio', checked, c1, c2 });
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'badge', label: match[4].trim(), c1, c2 });
    } else if (match[5] !== undefined) {
      const label = match[5].trim();
      const rawLen = match[0].length;
      const isPrimary = rawLen >= 16 || isAllUpperCaseLabel(label);
      tokens.push({ type: 'button', label, isPrimary, c1, c2 });
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < segmentText.length) {
    const rawText = segmentText.slice(lastIndex);
    const t = rawText.trim();
    if (t) {
      const leading = rawText.length - rawText.trimStart().length;
      tokens.push({
        type: 'text',
        text: t,
        c1: baseCol + lastIndex + leading,
        c2: baseCol + lastIndex + leading + t.length - 1,
      });
    }
  }

  return tokens;
}

export function renderAsciiWireframeSvg(asciiText, theme) {
  const normalized = (asciiText || '').normalize('NFC').replace(/\r\n/g, '\n');
  const rawLines = normalized.split('\n');

  // Trim completely empty leading/trailing lines
  while (rawLines.length > 0 && rawLines[0].trim() === '') rawLines.shift();
  while (rawLines.length > 0 && rawLines[rawLines.length - 1].trim() === '') rawLines.pop();

  if (rawLines.length === 0) return '';

  const rows = rawLines.length;
  const cols = Math.max(...rawLines.map((l) => l.length), 1);
  const grid = rawLines.map((line) => line.padEnd(cols, ' ').split(''));

  const boxes = detectBoxes(grid, rows, cols);

  // Mark box border cells as consumed
  const consumed = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const b of boxes) {
    for (let c = b.c1; c <= b.c2; c++) {
      consumed[b.r1][c] = true;
      consumed[b.r2][c] = true;
    }
    for (let r = b.r1; r <= b.r2; r++) {
      consumed[r][b.c1] = true;
      consumed[r][b.c2] = true;
    }
  }

  const svgWidth = Math.ceil(cols * CELL_W + PAD * 2);
  const svgHeight = Math.ceil(rows * CELL_H + PAD * 2);

  const elements = [];

  // 1. Render detected boxes (outermost to innermost)
  for (const b of boxes) {
    const x = PAD + b.c1 * CELL_W + CELL_W / 2;
    const y = PAD + b.r1 * CELL_H + CELL_H / 2;
    const w = (b.c2 - b.c1) * CELL_W;
    const h = (b.r2 - b.r1) * CELL_H;
    const isOuter = b.depth === 0;
    const fill = isOuter ? theme.paper : theme.card;
    const stroke = isOuter ? theme.border : theme.ink;
    const strokeOpacity = isOuter ? '1' : '0.35';
    const rx = isOuter ? 10 : 8;

    elements.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ry="${rx}" fill="${fill}" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="1" />`
    );
  }

  // Track first text row inside each nested box for subtle heading emphasis
  const seenHeadingInBox = new Set();

  // 2. Scan remaining unconsumed runs per row
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (consumed[r][c]) {
        c++;
        continue;
      }
      const startCol = c;
      let seg = '';
      while (c < cols && !consumed[r][c]) {
        seg += grid[r][c];
        c++;
      }

      const tokens = tokenizeSegment(seg, startCol);
      const cy = PAD + r * CELL_H + CELL_H / 2;

      for (let ti = 0; ti < tokens.length; ti++) {
        const tok = tokens[ti];
        const x1 = PAD + tok.c1 * CELL_W;
        const w = (tok.c2 - tok.c1 + 1) * CELL_W;

        if (tok.type === 'divider') {
          elements.push(
            `<line x1="${x1}" y1="${cy}" x2="${x1 + w}" y2="${cy}" stroke="${theme.border}" stroke-width="1" />`
          );
        } else if (tok.type === 'input') {
          const boxH = 30;
          const y = cy - boxH / 2;
          elements.push(
            `<rect x="${x1}" y="${y}" width="${w}" height="${boxH}" rx="6" ry="6" fill="${theme.paper}" stroke="${theme.border}" stroke-width="1" />`
          );
          if (tok.placeholder) {
            elements.push(
              `<text x="${x1 + 10}" y="${cy + 4}" font-family="${FONT_SANS}" font-size="12" fill="${theme.muted}">${escapeXml(tok.placeholder)}</text>`
            );
          }
        } else if (tok.type === 'checkbox') {
          const size = 16;
          const y = cy - size / 2;
          const fill = tok.checked ? theme.accent : theme.card;
          const stroke = tok.checked ? theme.accent : theme.border;
          elements.push(
            `<rect x="${x1 + 2}" y="${y}" width="${size}" height="${size}" rx="4" ry="4" fill="${fill}" stroke="${stroke}" stroke-width="1.25" />`
          );
          if (tok.checked) {
            elements.push(
              `<path d="M ${x1 + 5.5} ${cy} L ${x1 + 8.5} ${cy + 3} L ${x1 + 14.5} ${cy - 3.5}" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />`
            );
          }
        } else if (tok.type === 'radio') {
          const cx = x1 + 10;
          const stroke = tok.checked ? theme.accent : theme.border;
          elements.push(
            `<circle cx="${cx}" cy="${cy}" r="8" fill="${theme.card}" stroke="${stroke}" stroke-width="1.25" />`
          );
          if (tok.checked) {
            elements.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${theme.accent}" />`);
          }
        } else if (tok.type === 'badge') {
          const boxH = 30;
          const y = cy - boxH / 2;
          const cx = x1 + w / 2;
          elements.push(
            `<rect x="${x1}" y="${y}" width="${w}" height="${boxH}" rx="6" ry="6" fill="${theme.accentTint}" stroke="${theme.accent}" stroke-width="1" />`
          );
          elements.push(
            `<text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="500" letter-spacing="0.06em" fill="${theme.accent}">${escapeXml(tok.label)}</text>`
          );
        } else if (tok.type === 'button') {
          const boxH = 30;
          const y = cy - boxH / 2;
          const cx = x1 + w / 2;
          const fill = tok.isPrimary ? theme.accent : theme.card;
          const stroke = tok.isPrimary ? theme.accent : theme.border;
          const textFill = tok.isPrimary ? '#ffffff' : theme.ink;
          const fontWeight = tok.isPrimary ? '600' : '500';
          elements.push(
            `<rect x="${x1}" y="${y}" width="${w}" height="${boxH}" rx="6" ry="6" fill="${fill}" stroke="${stroke}" stroke-width="1" />`
          );
          elements.push(
            `<text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-family="${FONT_SANS}" font-size="13" font-weight="${fontWeight}" fill="${textFill}">${escapeXml(tok.label)}</text>`
          );
        } else if (tok.type === 'text') {
          const enclosing = findEnclosingBox(boxes, r, tok.c1, tok.c2);
          const isSingleTokenOnRun = tokens.length === 1;
          const isFooter = /©|•|powered by/i.test(tok.text);

          let isHeading = false;
          if (enclosing && enclosing.depth >= 1 && !seenHeadingInBox.has(enclosing) && !isFooter) {
            seenHeadingInBox.add(enclosing);
            isHeading = true;
          }

          let xPos = x1;
          let anchor = 'start';

          if (enclosing && isSingleTokenOnRun) {
            const leftGap = tok.c1 - enclosing.c1;
            const rightGap = enclosing.c2 - tok.c2;
            if (Math.abs(leftGap - rightGap) <= 4 && leftGap >= 4) {
              xPos = PAD + ((enclosing.c1 + enclosing.c2) / 2) * CELL_W + CELL_W / 2;
              anchor = 'middle';
            }
          }

          const fontSize = isFooter ? 11.5 : isHeading ? 15.5 : 13;
          const fontWeight = isHeading ? '600' : '400';
          const fill = isFooter ? theme.muted : theme.ink;

          elements.push(
            `<text x="${xPos}" y="${cy + 4.5}" text-anchor="${anchor}" font-family="${FONT_SANS}" font-size="${fontSize}" font-weight="${fontWeight}" fill="${fill}">${escapeXml(tok.text)}</text>`
          );
        }
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
  ${elements.join('\n  ')}
</svg>`;
}
