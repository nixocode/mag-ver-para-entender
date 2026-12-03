// One small drawing per tema (viewBox 0 0 120 60). Shared by the home tiles, the index, the tema band and the lesson hero.
const t = (xs: number[], ys: number[]) => xs.map((x, i) => `<rect x="${x}" y="${ys[i]}" width="14" height="${50 - ys[i]}" class="mv-r"/>`).join('');
export const glyphs: Record<number, string> = {
  1: '<line x1="8" y1="34" x2="112" y2="34"/><g class="mv-a mv-zoom">' + [16, 32, 48, 64, 80, 96].map((x) => `<line x1="${x}" y1="28" x2="${x}" y2="40"/>`).join('') + '<circle cx="56" cy="34" r="4" class="mv-f"/></g>',
  2: '<rect x="42" y="16" width="36" height="28" rx="4"/><path d="M8 30h28M84 30h28" /><circle class="mv-a mv-slide mv-f" cx="14" cy="30" r="4"/>',
  3: '<path d="M8 50 Q 40 46 56 30 T 112 10"/><circle cx="56" cy="30" r="4.5" class="mv-hole"/>',
  4: '<path d="M8 52 Q 60 52 112 8"/><g class="mv-a mv-rot"><line x1="28" y1="44" x2="96" y2="24"/></g><circle cx="62" cy="34" r="3.5" class="mv-f"/>',
  5: '<path d="M10 10 Q 60 90 110 10"/><circle class="mv-a mv-roll mv-f" cx="22" cy="22" r="5"/>',
  6: '<path d="M8 50 Q 60 0 112 30"/><g class="mv-a mv-fill">' + t([14, 30, 46, 62, 78, 94], [40, 28, 20, 18, 20, 26]) + '</g><line x1="8" y1="50" x2="112" y2="50"/>',
  7: '<g class="mv-a mv-spin"><ellipse cx="60" cy="30" rx="44" ry="18"/><ellipse cx="60" cy="30" rx="28" ry="11"/><ellipse cx="60" cy="30" rx="12" ry="5"/></g>',
  8: '<g class="mv-a mv-reduce"><rect x="20" y="10" width="80" height="9" class="mv-r"/><rect x="20" y="25" width="80" height="9" class="mv-r mv-r2"/><rect x="20" y="40" width="80" height="9" class="mv-r mv-r3"/></g>',
};
