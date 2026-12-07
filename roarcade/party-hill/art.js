/* Party Hill: art helpers. Everything is drawn as inline SVG strings in a warm,
   saturated hillside style (see morro-assets/hill.webp). No external images. */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};

  // Hillside palette (wall, trim, accent)
  const THEMES = {
    pink:   { wall: '#ff7bb5', trim: '#c63f7e', deep: '#a52f66' },
    yellow: { wall: '#ffd447', trim: '#d39a00', deep: '#a87a00' },
    teal:   { wall: '#35cdbd', trim: '#16897d', deep: '#0f6d63' },
    brick:  { wall: '#e07446', trim: '#a5492a', deep: '#80361e' },
    lime:   { wall: '#a3d84e', trim: '#5f9a1f', deep: '#4a7a14' },
    lilac:  { wall: '#b893ff', trim: '#6b2bd9', deep: '#5420ad' },
    sky:    { wall: '#6fd0ff', trim: '#2a8fc4', deep: '#1f6e98' },
    night:  { wall: '#3a2a7a', trim: '#ff3dbb', deep: '#1c1446' },
  };

  // Puzzle colours are always paired with a shape so meaning never relies on colour alone.
  const COLORS = {
    red: '#ff4d5e', blue: '#3a7bff', yellow: '#ffd23f', green: '#2fcf6a',
    purple: '#9b5cff', orange: '#ff9a2e', pink: '#ff5fb8', white: '#fff6e8', cyan: '#2ff3ff',
  };
  const SHAPE_OF = { red: 'heart', blue: 'circle', yellow: 'star', green: 'triangle', purple: 'diamond', orange: 'square', pink: 'flower', white: 'moon', cyan: 'drop' };

  function shapePath(shape, cx, cy, r, fill, stroke) {
    const s = stroke ? ` stroke="${stroke}" stroke-width="${Math.max(1.5, r * 0.14)}" stroke-linejoin="round"` : '';
    switch (shape) {
      case 'circle': return `<circle cx="${cx}" cy="${cy}" r="${r * 0.82}" fill="${fill}"${s}/>`;
      case 'square': return `<rect x="${cx - r * 0.75}" y="${cy - r * 0.75}" width="${r * 1.5}" height="${r * 1.5}" rx="${r * 0.18}" fill="${fill}"${s}/>`;
      case 'triangle': return `<path d="M${cx} ${cy - r * 0.9}L${cx + r * 0.95} ${cy + r * 0.75}H${cx - r * 0.95}Z" fill="${fill}"${s}/>`;
      case 'diamond': return `<path d="M${cx} ${cy - r}L${cx + r * 0.8} ${cy}L${cx} ${cy + r}L${cx - r * 0.8} ${cy}Z" fill="${fill}"${s}/>`;
      case 'star': {
        let d = '';
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
          d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
        }
        return `<path d="${d}Z" fill="${fill}"${s}/>`;
      }
      case 'heart': return `<path d="M${cx} ${cy + r * 0.85}C${cx - r * 1.3} ${cy - r * 0.1} ${cx - r * 0.7} ${cy - r * 1.1} ${cx} ${cy - r * 0.35}C${cx + r * 0.7} ${cy - r * 1.1} ${cx + r * 1.3} ${cy - r * 0.1} ${cx} ${cy + r * 0.85}Z" fill="${fill}"${s}/>`;
      case 'flower': {
        let p = '';
        for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; p += `<circle cx="${(cx + Math.cos(a) * r * 0.5).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.5).toFixed(1)}" r="${r * 0.42}" fill="${fill}"${s}/>`; }
        return p + `<circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="#fff3a8"/>`;
      }
      case 'moon': return `<path d="M${cx + r * 0.3} ${cy - r * 0.9}A${r * 0.9} ${r * 0.9} 0 1 0 ${cx + r * 0.3} ${cy + r * 0.9}A${r * 0.7} ${r * 0.7} 0 1 1 ${cx + r * 0.3} ${cy - r * 0.9}Z" fill="${fill}"${s}/>`;
      case 'drop': return `<path d="M${cx} ${cy - r}C${cx + r * 0.9} ${cy} ${cx + r * 0.8} ${cy + r * 0.9} ${cx} ${cy + r * 0.9}C${cx - r * 0.8} ${cy + r * 0.9} ${cx - r * 0.9} ${cy} ${cx} ${cy - r}Z" fill="${fill}"${s}/>`;
    }
    return '';
  }
  const svg = (w, h, body, extra) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" ${extra || ''} xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  /* ---------- room backdrop: 360 x 520 ---------- */
  function backdrop(themeName, opts) {
    opts = opts || {};
    const t = THEMES[themeName] || THEMES.pink;
    const night = !!opts.night;
    let bricks = '';
    // exposed brick patch (plaster fallen off), like the reference houses
    const bx = opts.patchX != null ? opts.patchX : 22, by = opts.patchY != null ? opts.patchY : 300;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      if ((r === 0 && c === 3) || (r === 3 && c === 0)) continue;
      bricks += `<rect x="${bx + c * 22 + (r % 2) * 11}" y="${by + r * 11}" width="20" height="9" rx="1.5" fill="#d0683c" opacity=".9"/>`;
    }
    let bulbs = '';
    const bc = ['#ff3dbb', '#ffd84a', '#2ff3ff', '#ff9a2e', '#7dff6a', '#b893ff'];
    for (let i = 0; i < 12; i++) {
      const x = 14 + i * 30, y = 30 + Math.sin(i / 11 * Math.PI) * 14;
      bulbs += `<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y - 1}" stroke="#2b2350" stroke-width="2"/><ellipse class="bulb" cx="${x}" cy="${y + 5}" rx="5" ry="7" fill="${bc[i % bc.length]}"/>`;
    }
    const wall = night ? THEMES.night.wall : t.wall;
    return svg(360, 520, `
      <defs>
        <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${night ? '#251a55' : t.wall}" stop-opacity="${night ? 1 : .82}"/></linearGradient>
        <linearGradient id="sunwash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity="${night ? 0 : .38}"/><stop offset=".6" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
        <pattern id="pl" width="60" height="70" patternUnits="userSpaceOnUse"><rect width="60" height="70" fill="#b8693a"/><rect width="60" height="3" fill="#8f4d27"/><rect x="0" width="3" height="70" fill="#9c5530"/></pattern>
      </defs>
      <rect width="360" height="520" fill="url(#wl)"/>
      <rect width="360" height="520" fill="url(#sunwash)"/>
      <rect y="0" width="360" height="16" fill="${t.trim}"/>
      ${bricks}
      <path d="M0 16 Q180 60 360 16" fill="none" stroke="#2b2350" stroke-width="2"/>
      ${bulbs}
      <rect y="438" width="360" height="14" fill="${t.trim}"/>
      <rect y="452" width="360" height="68" fill="url(#pl)"/>
      <rect y="452" width="360" height="68" fill="#000" opacity="${night ? .45 : .08}"/>
    `);
  }

  /* Painted backdrop (generated art). Falls back to the SVG backdrop above if the image is missing. */
  function paintedBackdrop(floorN, party, themeName, opts) {
    const k = party ? 'party' : floorN <= 10 ? 'lower' : floorN <= 20 ? 'market' : floorN <= 30 ? 'palm' : 'summit';
    const fb = backdrop(themeName, opts).replace(/"/g, '&quot;');
    return `<img alt="" draggable="false" src="party-hill/bg/${k}.webp" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block" onerror="this.onerror=null;this.parentNode.innerHTML=this.dataset.fb" data-fb="${fb}">`;
  }

  function door(themeName) {
    const t = THEMES[themeName] || THEMES.pink;
    return `<div class="door-glow"></div><div class="door-leaf">${svg(64, 110, `
      <rect x="1" y="1" width="62" height="108" rx="6" fill="#2f6fd6" stroke="${t.deep}" stroke-width="2"/>
      <rect x="9" y="10" width="46" height="38" rx="4" fill="#4a8bf0"/><rect x="9" y="58" width="46" height="40" rx="4" fill="#4a8bf0"/>
      <circle cx="52" cy="55" r="4" fill="#ffd84a"/>
      <circle class="lock-light" cx="32" cy="5.5" r="3.6" fill="#ff4d5e"/>`)}</div>`;
  }

  /* ---------- props ---------- */
  const P = {};
  /* glossy toy props for the painted elevator lobbies: gradient body, top-left light, soft shade, dark outline */
  const GD = `<defs>
    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#f2c14a"/><stop offset=".75" stop-color="#b8801c"/><stop offset="1" stop-color="#ffd979"/></linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9773f"/><stop offset="1" stop-color="#7a3d17"/></linearGradient>
    <linearGradient id="gClay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b44a22"/><stop offset=".35" stop-color="#f08a52"/><stop offset="1" stop-color="#9a3a18"/></linearGradient>
    <radialGradient id="gLeaf" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8ef07a"/><stop offset=".5" stop-color="#34b552"/><stop offset="1" stop-color="#16703a"/></radialGradient>
    <radialGradient id="gMango" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe98a"/><stop offset=".5" stop-color="#ffaa2e"/><stop offset="1" stop-color="#d0541a"/></radialGradient>
    <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9fbff"/><stop offset=".5" stop-color="#9fdcf2"/><stop offset="1" stop-color="#5aa9d6"/></linearGradient>
    <linearGradient id="gCopper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3d17"/><stop offset=".3" stop-color="#e8a060"/><stop offset=".55" stop-color="#c46a2a"/><stop offset="1" stop-color="#6a3010"/></linearGradient>
  </defs>`;
  const G = {};
  G.tank = (fill) => svg(110, 100, GD + `<ellipse cx="55" cy="94" rx="44" ry="5" fill="#000" opacity=".25"/><rect x="10" y="20" width="90" height="70" rx="12" fill="url(#gCopper)" stroke="#4a1e08" stroke-width="3"/><rect x="16" y="${88 - 62 * fill}" width="78" height="${62 * fill}" rx="8" fill="#5fd0ff" opacity=".45"/><rect x="10" y="38" width="90" height="6" fill="#4a1e08" opacity=".35"/><rect x="10" y="66" width="90" height="6" fill="#4a1e08" opacity=".35"/><ellipse cx="55" cy="20" rx="45" ry="10" fill="url(#gGold)" stroke="#4a1e08" stroke-width="3"/><rect x="96" y="68" width="14" height="10" rx="3" fill="url(#gGold)" stroke="#4a1e08" stroke-width="2"/><path d="M20 30 Q22 60 20 82" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  G.pot = () => svg(90, 70, GD + `<path d="M10 14 H80 L71 66 H19Z" fill="url(#gClay)" stroke="#5a1e08" stroke-width="3" stroke-linejoin="round"/><rect x="5" y="5" width="80" height="14" rx="5" fill="url(#gClay)" stroke="#5a1e08" stroke-width="3"/><path d="M22 24 L27 58" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>`);
  G.vine = () => svg(60, 300, GD + '<path d="M30 300 Q10 250 30 200 Q50 150 30 100 Q10 50 30 0" stroke="#1e7a3a" stroke-width="9" fill="none"/><path d="M30 300 Q10 250 30 200 Q50 150 30 100 Q10 50 30 0" stroke="#43c766" stroke-width="4" fill="none"/>' + [30, 70, 110, 150, 190, 230, 270].map((y, i) => `<path d="M30 ${y} q${i % 2 ? 26 : -26} -12 ${i % 2 ? 26 : -26} 6 q${i % 2 ? -12 : 12} 10 ${i % 2 ? -26 : 26} -6Z" fill="url(#gLeaf)" stroke="#16703a" stroke-width="1.5"/>`).join('') + '<circle cx="44" cy="20" r="7" fill="#ff3dbb" stroke="#8a0f5a" stroke-width="2"/><circle cx="18" cy="130" r="6" fill="#ffd84a" stroke="#a87a00" stroke-width="2"/>');
  G.mirror = () => svg(70, 110, GD + `<rect x="29" y="62" width="12" height="46" rx="5" fill="url(#gGold)" stroke="#6a4210" stroke-width="2.5"/><ellipse cx="35" cy="36" rx="30" ry="34" fill="url(#gGold)" stroke="#6a4210" stroke-width="2.5"/><ellipse cx="35" cy="36" rx="22" ry="26" fill="url(#gGlass)"/><path d="M22 22 L32 14 M22 34 L42 16" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="35" cy="3" r="4" fill="#ff3dbb" stroke="#6a4210" stroke-width="2"/>`);
  G.table = (w) => svg(w, 60, GD + `<ellipse cx="${w / 2}" cy="56" rx="${w / 2 - 8}" ry="4" fill="#000" opacity=".25"/><rect x="4" y="2" width="${w - 8}" height="12" rx="5" fill="url(#gWood)" stroke="#4a1e08" stroke-width="2.5"/><path d="M14 14 L18 56 M${w - 14} 14 L${w - 18} 56" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round"/>`);
  G.tree = () => svg(260, 300, GD + `<ellipse cx="130" cy="292" rx="70" ry="8" fill="#000" opacity=".25"/><path d="M78 230 H182 L170 292 H90Z" fill="url(#gGold)" stroke="#6a4210" stroke-width="4" stroke-linejoin="round"/><rect x="70" y="220" width="120" height="18" rx="6" fill="url(#gGold)" stroke="#6a4210" stroke-width="4"/><path d="M122 222 Q118 180 126 150 M134 222 Q140 190 132 150" stroke="#6a3a1a" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="130" cy="100" r="82" fill="url(#gLeaf)" stroke="#16703a" stroke-width="4"/><circle cx="66" cy="124" r="48" fill="url(#gLeaf)" stroke="#16703a" stroke-width="4"/><circle cx="196" cy="122" r="50" fill="url(#gLeaf)" stroke="#16703a" stroke-width="4"/><circle cx="128" cy="50" r="50" fill="url(#gLeaf)" stroke="#16703a" stroke-width="4"/><path d="M96 42 Q112 26 134 28" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round"/>`);
  G.mango = (key) => svg(50, 56, GD + `<path d="M25 8 C46 10 48 44 26 52 C6 54 4 18 25 8Z" fill="url(#gMango)" stroke="#a8400a" stroke-width="2.5"/><path d="M26 9 C30 2 38 2 40 6 C34 8 30 9 26 9Z" fill="#3ccf6e" stroke="#1e8a43" stroke-width="2"/><ellipse cx="18" cy="22" rx="4" ry="7" fill="#fff" opacity=".5"/>${key ? '<circle cx="25" cy="34" r="7" fill="url(#gGold)" stroke="#6a4210" stroke-width="2"/><rect x="30" y="32" width="12" height="5" rx="1" fill="url(#gGold)" stroke="#6a4210" stroke-width="1.5"/>' : ''}`);
  G.key = () => svg(60, 30, GD + `<circle cx="13" cy="15" r="10" fill="none" stroke="#6a4210" stroke-width="8"/><circle cx="13" cy="15" r="10" fill="none" stroke="url(#gGold)" stroke-width="5"/><rect x="21" y="11" width="36" height="8" rx="2" fill="url(#gGold)" stroke="#6a4210" stroke-width="2"/><rect x="44" y="18" width="6" height="10" fill="url(#gGold)" stroke="#6a4210" stroke-width="1.5"/><rect x="51" y="18" width="6" height="8" fill="url(#gGold)" stroke="#6a4210" stroke-width="1.5"/>`);
  G.pump = (p) => svg(90, 130, GD + `<ellipse cx="45" cy="124" rx="40" ry="5" fill="#000" opacity=".25"/><rect x="10" y="110" width="70" height="14" rx="6" fill="url(#gWood)" stroke="#4a1e08" stroke-width="2.5"/><rect x="30" y="40" width="30" height="74" rx="8" fill="url(#gCopper)" stroke="#4a1e08" stroke-width="2.5"/><rect x="42" y="${10 + (p || 0) * 24}" width="6" height="36" fill="#cfd6e6" stroke="#4a5068" stroke-width="1"/><rect x="16" y="${4 + (p || 0) * 24}" width="58" height="13" rx="6.5" fill="url(#gGold)" stroke="#6a4210" stroke-width="2.5"/><path d="M36 50 V104" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>`);
  G.hourglass = () => svg(80, 100, GD + `<rect x="6" y="4" width="68" height="11" rx="5" fill="url(#gGold)" stroke="#6a4210" stroke-width="2.5"/><rect x="6" y="85" width="68" height="11" rx="5" fill="url(#gGold)" stroke="#6a4210" stroke-width="2.5"/><path d="M16 15 H64 C64 40 44 44 44 50 C44 56 64 60 64 85 H16 C16 60 36 56 36 50 C36 44 16 40 16 15Z" fill="url(#gGlass)" fill-opacity=".8" stroke="#2b5a7a" stroke-width="2.5"/><path d="M22 21 H58 C56 34 42 40 40 46 C38 40 24 34 22 21Z" fill="#ffc94a"/><path d="M40 68 L58 82 H22Z" fill="#ffc94a"/><path d="M22 20 Q24 34 30 40" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`);
  G.clock = () => svg(60, 60, GD + `<circle cx="30" cy="30" r="27" fill="url(#gGold)" stroke="#6a4210" stroke-width="3"/><circle cx="30" cy="30" r="20" fill="#fffaf0" stroke="#6a4210" stroke-width="2"/><path d="M30 30 V16 M30 30 L40 35" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/><circle cx="30" cy="30" r="2.5" fill="#ff3dbb"/>`);
  G.beadCurtain = () => {
    let s = '';
    const cs = ['#ff3dbb', '#ffd84a', '#2ff3ff', '#ff9a2e', '#b07aff'];
    for (let i = 0; i < 8; i++) { s += `<line x1="${9 + i * 15}" y1="10" x2="${9 + i * 15}" y2="176" stroke="#6a4210" stroke-width="1.5"/>`; for (let j = 0; j < 11; j++) { const c = cs[(i * 3 + j) % 5]; s += `<circle cx="${9 + i * 15}" cy="${20 + j * 15}" r="6.2" fill="${c}" stroke="#2b2350" stroke-width="1.2"/><circle cx="${7 + i * 15}" cy="${18 + j * 15}" r="2" fill="#fff" opacity=".75"/>`; } }
    return svg(124, 180, GD + `<rect x="0" y="2" width="124" height="10" rx="5" fill="url(#gGold)" stroke="#6a4210" stroke-width="2"/>` + s);
  };
  G.codeFrame = (txt, rot) => svg(104, 76, GD + `<rect x="3" y="3" width="98" height="70" rx="9" fill="url(#gGold)" stroke="#6a4210" stroke-width="3"/><rect x="11" y="11" width="82" height="54" rx="5" fill="#2a0e3f"/><g transform="rotate(${rot || 0} 52 38)"><text x="52" y="52" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="38" fill="#ff3dbb" stroke="#fff" stroke-width="1" letter-spacing="3">${txt}</text></g>`);
  // a brass-framed glass console that board puzzles sit on in the elevator scenes
  G.console = (w, h) => svg(w, h, GD + `<rect x="3" y="7" width="${w - 6}" height="${h - 8}" rx="18" fill="#000" opacity=".35"/><rect x="3" y="3" width="${w - 6}" height="${h - 8}" rx="18" fill="url(#gGold)" stroke="#6a4210" stroke-width="3"/><rect x="12" y="12" width="${w - 24}" height="${h - 26}" rx="12" fill="#2a0e3f" fill-opacity=".9" stroke="#6a4210" stroke-width="2"/><path d="M22 18 H${w - 60}" stroke="#fff" stroke-opacity=".18" stroke-width="5" stroke-linecap="round"/>` + [[9, 9], [w - 9, 9], [9, h - 13], [w - 9, h - 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff3c0" stroke="#6a4210" stroke-width="1.5"/>`).join(''));
  P.G = G;
  P.key = (c) => svg(60, 30, `<circle cx="12" cy="15" r="10" fill="none" stroke="${c || '#ffd84a'}" stroke-width="6"/><rect x="20" y="12" width="36" height="6" rx="2" fill="${c || '#ffd84a'}"/><rect x="44" y="16" width="5" height="10" fill="${c || '#ffd84a'}"/><rect x="51" y="16" width="5" height="8" fill="${c || '#ffd84a'}"/>`);
  P.bell = () => svg(90, 110, `<rect x="5" y="5" width="80" height="100" rx="16" fill="#fff3d6" stroke="#2b2350" stroke-width="4"/><circle cx="45" cy="62" r="24" fill="#ffd84a" stroke="#c99a00" stroke-width="4"/><circle cx="45" cy="62" r="10" fill="#fff6b0"/>`);
  P.shirt = (col) => svg(70, 70, `<path d="M18 8 L4 22 L13 33 L18 29 V64 H52 V29 L57 33 L66 22 L52 8 Q35 18 18 8Z" fill="${COLORS[col]}" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>${shapePath(SHAPE_OF[col], 35, 42, 10, '#fff', null)}<rect x="31" y="0" width="8" height="10" rx="2" fill="#c98a4a"/>`);
  P.button = (col, big) => svg(80, 80, `<circle cx="40" cy="43" r="34" fill="#2b2350"/><circle cx="40" cy="38" r="34" fill="${COLORS[col]}" stroke="#2b2350" stroke-width="3"/>${shapePath(SHAPE_OF[col], 40, 38, 15, '#fff', '#2b2350')}`);
  P.tank = (fill) => svg(110, 100, `<rect x="10" y="20" width="90" height="70" rx="12" fill="#2f6fd6" stroke="#1b3f8a" stroke-width="4"/><rect x="14" y="${90 - 66 * fill}" width="82" height="${66 * fill}" rx="9" fill="#5fd0ff" opacity=".55"/><ellipse cx="55" cy="20" rx="45" ry="10" fill="#3f86ff" stroke="#1b3f8a" stroke-width="4"/><rect x="25" y="40" width="60" height="5" fill="#1b3f8a" opacity=".5"/><rect x="25" y="62" width="60" height="5" fill="#1b3f8a" opacity=".5"/><rect x="96" y="70" width="14" height="10" rx="2" fill="#9aa4b8"/>`);
  P.pot = () => svg(90, 70, `<path d="M8 10 H82 L72 66 H18Z" fill="#d0683c" stroke="#8f3f1f" stroke-width="4" stroke-linejoin="round"/><rect x="4" y="4" width="82" height="14" rx="4" fill="#e07d4e" stroke="#8f3f1f" stroke-width="4"/>`);
  P.mango = (key) => svg(50, 56, `<path d="M25 8 C46 10 48 44 26 52 C6 54 4 18 25 8Z" fill="#ffb02e" stroke="#c25e00" stroke-width="3"/><path d="M26 9 C30 2 38 2 40 6 C34 8 30 9 26 9Z" fill="#3ccf6e" stroke="#1e8a43" stroke-width="2"/>${key ? '<path d="M14 30 L22 26 L28 34 L36 28" fill="none" stroke="#7a3a00" stroke-width="3"/><circle cx="25" cy="38" r="5" fill="#ffe14d" stroke="#b78a00" stroke-width="2"/><rect x="28" y="36" width="10" height="4" fill="#ffe14d"/>' : ''}`);
  P.tree = () => svg(260, 260, `<rect x="115" y="150" width="30" height="110" rx="8" fill="#8a4a24"/><path d="M120 200 L90 170 M140 190 L175 160" stroke="#8a4a24" stroke-width="10" stroke-linecap="round"/><circle cx="130" cy="100" r="85" fill="#2fa84f"/><circle cx="70" cy="120" r="52" fill="#36b95a"/><circle cx="195" cy="118" r="55" fill="#2c9c49"/><circle cx="125" cy="55" r="55" fill="#43c766"/>`);
  P.mirror = () => svg(70, 110, `<rect x="29" y="62" width="12" height="46" rx="5" fill="#c99a3d" stroke="#7a5a1a" stroke-width="3"/><ellipse cx="35" cy="36" rx="30" ry="34" fill="#ffd84a" stroke="#7a5a1a" stroke-width="3"/><ellipse cx="35" cy="36" rx="22" ry="26" fill="#bfefff"/><path d="M22 22 L32 14 M22 34 L42 16" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
  P.pump = (p) => svg(90, 130, `<rect x="10" y="110" width="70" height="16" rx="5" fill="#2b2350"/><rect x="30" y="40" width="30" height="74" rx="6" fill="#ff4d5e" stroke="#2b2350" stroke-width="3"/><rect x="42" y="${10 + (p || 0) * 24}" width="6" height="36" fill="#9aa4b8"/><rect x="18" y="${4 + (p || 0) * 24}" width="54" height="12" rx="6" fill="#2b2350"/>`);
  P.balloon = (col) => svg(80, 100, `<ellipse cx="40" cy="40" rx="34" ry="38" fill="${COLORS[col] || col}" stroke="#2b2350" stroke-width="3"/><ellipse cx="28" cy="24" rx="7" ry="11" fill="#fff" opacity=".45"/><path d="M36 78 L44 78 L40 84Z" fill="${COLORS[col] || col}" stroke="#2b2350" stroke-width="2"/>`);
  P.hourglass = () => svg(80, 100, `<rect x="6" y="4" width="68" height="10" rx="4" fill="#8a4a24"/><rect x="6" y="86" width="68" height="10" rx="4" fill="#8a4a24"/><path d="M16 14 H64 C64 40 44 44 44 50 C44 56 64 60 64 86 H16 C16 60 36 56 36 50 C36 44 16 40 16 14Z" fill="#dff6ff" stroke="#2b2350" stroke-width="3"/><path d="M22 20 H58 C56 34 42 40 40 46 C38 40 24 34 22 20Z" fill="#ffd84a"/><path d="M40 70 L58 84 H22Z" fill="#ffd84a"/>`);
  P.crown = (c) => svg(60, 44, `<path d="M4 40 L8 10 L20 24 L30 4 L40 24 L52 10 L56 40Z" fill="${c || '#ffd84a'}" stroke="#a87a00" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="30" r="5" fill="#ff3dbb"/>`);
  P.cushion = (c) => svg(110, 60, `<path d="M8 14 Q55 2 102 14 Q110 30 102 48 Q55 60 8 48 Q0 30 8 14Z" fill="${c}" stroke="#2b2350" stroke-width="3"/><path d="M20 30 Q55 22 90 30" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none"/>`);
  P.cat = () => svg(150, 90, `<ellipse cx="75" cy="60" rx="62" ry="28" fill="#ff9a2e" stroke="#2b2350" stroke-width="3"/><path d="M30 50 Q75 30 120 50" stroke="#c96a10" stroke-width="6" fill="none"/><circle cx="28" cy="48" r="24" fill="#ff9a2e" stroke="#2b2350" stroke-width="3"/><path d="M10 36 L12 16 L26 28Z M34 26 L46 14 L48 34Z" fill="#ff9a2e" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M16 48 q5 4 10 0 M32 48 q5 4 10 0" stroke="#2b2350" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M134 62 Q150 40 140 24" stroke="#ff9a2e" stroke-width="10" fill="none" stroke-linecap="round"/><text x="60" y="22" font-family="Lilita One, sans-serif" font-size="18" fill="#fff">z z</text>`);
  P.fish = () => svg(80, 44, `<path d="M8 22 Q30 0 56 22 Q30 44 8 22Z" fill="#2ff3ff" stroke="#2b2350" stroke-width="3"/><path d="M54 22 L76 8 L72 22 L76 36Z" fill="#2ff3ff" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="19" r="3" fill="#2b2350"/>`);
  P.sock = () => svg(60, 60, `<path d="M20 4 H40 V34 L52 44 Q56 56 44 56 L20 46Z" fill="#9b5cff" stroke="#2b2350" stroke-width="3"/>`);
  P.sun = () => svg(110, 110, (() => { let r = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; r += `<line x1="${55 + Math.cos(a) * 36}" y1="${55 + Math.sin(a) * 36}" x2="${55 + Math.cos(a) * 52}" y2="${55 + Math.sin(a) * 52}" stroke="#ffb02e" stroke-width="7" stroke-linecap="round"/>`; } return r; })() + `<circle cx="55" cy="55" r="32" fill="#ffd84a" stroke="#ff9a2e" stroke-width="4"/><circle cx="45" cy="50" r="3" fill="#7a4a00"/><circle cx="65" cy="50" r="3" fill="#7a4a00"/><path d="M44 62 Q55 70 66 62" stroke="#7a4a00" stroke-width="3" fill="none"/>`);
  P.hill = () => svg(360, 150, `<path d="M0 150 L0 80 Q90 10 190 60 Q270 0 360 50 L360 150Z" fill="#2fa84f"/><path d="M0 150 L0 110 Q120 60 220 100 Q300 70 360 95 L360 150Z" fill="#43c766"/><rect x="60" y="88" width="28" height="22" fill="#ff7bb5"/><rect x="96" y="80" width="26" height="28" fill="#ffd447"/><rect x="230" y="70" width="30" height="26" fill="#35cdbd"/><rect x="270" y="78" width="24" height="24" fill="#e07446"/>`);
  P.camera = () => svg(110, 80, `<rect x="6" y="18" width="98" height="58" rx="10" fill="#2b2350"/><rect x="30" y="8" width="40" height="16" rx="4" fill="#2b2350"/><circle cx="55" cy="47" r="22" fill="#5a4b9c" stroke="#ffd84a" stroke-width="4"/><circle cx="55" cy="47" r="10" fill="#2ff3ff"/><circle cx="90" cy="30" r="6" fill="#ff3dbb"/>`);
  P.face = (col, mood) => {
    const eyes = mood === 'blink' ? '<path d="M24 34 h10 M46 34 h10" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>' : '<circle cx="29" cy="34" r="5" fill="#2b2350"/><circle cx="51" cy="34" r="5" fill="#2b2350"/>';
    const mouth = mood === 'smile' ? '<path d="M24 50 Q40 66 56 50" stroke="#2b2350" stroke-width="4" fill="#fff" stroke-linejoin="round"/>' : mood === 'frown' ? '<path d="M26 58 Q40 46 54 58" stroke="#2b2350" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<path d="M28 54 h24" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>';
    return svg(80, 80, `<circle cx="40" cy="42" r="34" fill="${col}" stroke="#2b2350" stroke-width="3"/>${eyes}${mouth}`);
  };
  P.pad = (col, lit) => svg(90, 90, `<rect x="4" y="8" width="82" height="78" rx="14" fill="#1c1446"/><rect x="4" y="${lit ? 6 : 2}" width="82" height="78" rx="14" fill="${COLORS[col]}" opacity="${lit ? 1 : .55}" stroke="${lit ? '#fff' : '#2b2350'}" stroke-width="4"/>${shapePath(SHAPE_OF[col], 45, lit ? 45 : 41, 18, lit ? '#fff' : 'rgba(255,255,255,.7)', null)}`);
  P.win = (on) => svg(80, 90, `<rect x="4" y="4" width="72" height="82" rx="6" fill="${on ? '#ffe680' : '#2b2a52'}" stroke="#2b2350" stroke-width="5"/>${on ? '<rect x="8" y="8" width="64" height="74" rx="4" fill="#fff6b0" opacity=".6"/>' : ''}<line x1="40" y1="6" x2="40" y2="84" stroke="#2b2350" stroke-width="4"/><line x1="6" y1="45" x2="74" y2="45" stroke="#2b2350" stroke-width="4"/>`);
  P.marble = () => svg(40, 40, `<circle cx="20" cy="20" r="17" fill="#ff3dbb" stroke="#2b2350" stroke-width="3"/><circle cx="14" cy="13" r="5" fill="#fff" opacity=".7"/>`);
  P.cup = () => svg(48, 48, `<circle cx="24" cy="24" r="20" fill="#1c1446" stroke="#ffd84a" stroke-width="4"/><circle cx="24" cy="24" r="9" fill="#000" opacity=".5"/>`);
  P.jar = (sym) => svg(70, 90, `<rect x="18" y="4" width="34" height="12" rx="3" fill="#c99a3d" stroke="#2b2350" stroke-width="3"/><path d="M10 22 Q10 14 20 14 H50 Q60 14 60 22 V80 Q60 86 54 86 H16 Q10 86 10 80Z" fill="#bfefff" stroke="#2b2350" stroke-width="3"/>${shapePath(sym.shape, 35, 52, 15, COLORS[sym.color], '#2b2350')}`);
  P.bucket = (col) => svg(80, 80, `<path d="M10 20 H70 L62 74 H18Z" fill="#c9d3e6" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><ellipse cx="40" cy="20" rx="30" ry="8" fill="${COLORS[col]}" stroke="#2b2350" stroke-width="3"/><path d="M10 20 Q40 -10 70 20" stroke="#2b2350" stroke-width="3" fill="none"/>${shapePath(SHAPE_OF[col], 40, 48, 11, COLORS[col], '#2b2350')}`);
  P.bigpot = (col) => svg(130, 100, `<path d="M8 20 H122 L108 92 H22Z" fill="#6b4a9c" stroke="#2b2350" stroke-width="4" stroke-linejoin="round"/><ellipse cx="65" cy="20" rx="57" ry="14" fill="${col || '#3a2a6a'}" stroke="#2b2350" stroke-width="4"/>`);
  P.frame = (inner, w, h) => svg(w, h, `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="#fff6e8" stroke="#8a4a24" stroke-width="6"/>${inner}`);
  P.lever = () => svg(60, 60, `<circle cx="30" cy="30" r="26" fill="#2b2350"/><circle cx="30" cy="30" r="18" fill="#ff3dbb"/>`);
  P.fridge = () => svg(110, 200, `<rect x="4" y="4" width="102" height="192" rx="12" fill="#e9f3ff" stroke="#2b2350" stroke-width="4"/><line x1="4" y1="74" x2="106" y2="74" stroke="#2b2350" stroke-width="4"/><rect x="88" y="24" width="8" height="34" rx="3" fill="#9aa4b8"/><rect x="88" y="90" width="8" height="50" rx="3" fill="#9aa4b8"/>`);
  P.table = (w) => svg(w, 60, `<rect x="0" y="0" width="${w}" height="12" rx="4" fill="#a5492a"/><rect x="10" y="12" width="10" height="48" fill="#80361e"/><rect x="${w - 20}" y="12" width="10" height="48" fill="#80361e"/>`);
  P.speaker = () => svg(80, 120, `<rect x="4" y="4" width="72" height="112" rx="8" fill="#2b2350" stroke="#ff3dbb" stroke-width="3"/><circle cx="40" cy="36" r="18" fill="#1c1446" stroke="#2ff3ff" stroke-width="3"/><circle cx="40" cy="84" r="24" fill="#1c1446" stroke="#2ff3ff" stroke-width="3"/><circle cx="40" cy="84" r="9" fill="#ff3dbb"/>`);
  P.disco = () => svg(80, 90, `<line x1="40" y1="0" x2="40" y2="14" stroke="#ccc" stroke-width="3"/><circle cx="40" cy="50" r="34" fill="#c9d3e6" stroke="#2b2350" stroke-width="3"/><path d="M8 40 H72 M8 60 H72 M40 16 V84 M22 22 Q30 50 22 78 M58 22 Q50 50 58 78" stroke="#8a94b8" stroke-width="2" fill="none"/><rect x="24" y="30" width="10" height="8" fill="#fff"/><rect x="46" y="52" width="10" height="8" fill="#2ff3ff"/>`);
  P.punch = (f) => svg(140, 90, `<path d="M6 20 Q70 110 134 20Z" fill="#dff6ff" stroke="#2b2350" stroke-width="4"/><path d="M${18 + (1 - f) * 20} ${20 + (1 - f) * 40} Q70 ${110 - (1 - f) * 10} ${122 - (1 - f) * 20} ${20 + (1 - f) * 40}Z" fill="#ff3dbb" opacity="${f > 0.02 ? .85 : 0}"/><rect x="58" y="70" width="24" height="16" fill="#2b2350"/>`);
  P.jug = () => svg(90, 110, `<path d="M20 10 H66 L72 100 H14Z" fill="#dff6ff" stroke="#2b2350" stroke-width="4"/><path d="M18 40 H68 L72 100 H14Z" fill="#ff3dbb" opacity=".8"/><path d="M66 24 Q90 30 70 64" stroke="#2b2350" stroke-width="6" fill="none"/><path d="M20 10 L8 2" stroke="#2b2350" stroke-width="4"/>`);
  P.confetti = () => svg(70, 110, `<rect x="16" y="20" width="38" height="86" rx="6" fill="#ff3dbb" stroke="#2b2350" stroke-width="3"/><path d="M16 40 H54 M16 60 H54 M16 80 H54" stroke="#ffd84a" stroke-width="5"/><path d="M20 20 L35 2 L50 20Z" fill="#2ff3ff" stroke="#2b2350" stroke-width="3"/>`);
  P.bus = () => svg(170, 90, `<rect x="4" y="8" width="162" height="64" rx="12" fill="#ffd23f" stroke="#2b2350" stroke-width="4"/><rect x="16" y="18" width="30" height="24" rx="3" fill="#bfefff"/><rect x="54" y="18" width="30" height="24" rx="3" fill="#bfefff"/><rect x="92" y="18" width="30" height="24" rx="3" fill="#bfefff"/><rect x="132" y="16" width="24" height="50" rx="3" fill="#ff4d5e" stroke="#2b2350" stroke-width="3"/><circle cx="36" cy="76" r="12" fill="#2b2350"/><circle cx="130" cy="76" r="12" fill="#2b2350"/>`);
  P.lamp = () => svg(60, 120, `<path d="M10 40 L50 40 L40 10 L20 10Z" fill="#ffd84a" stroke="#2b2350" stroke-width="3"/><rect x="27" y="40" width="6" height="70" fill="#2b2350"/><rect x="12" y="108" width="36" height="8" rx="3" fill="#2b2350"/>`);
  P.palm = () => svg(120, 160, `<path d="M58 160 Q50 100 62 60" stroke="#8a5a2a" stroke-width="12" fill="none"/><path d="M62 60 Q20 30 2 56 Q30 40 62 60 Q40 10 10 20 Q50 20 62 60 Q70 10 100 14 Q74 26 62 60 Q104 36 118 60 Q90 48 62 60Z" fill="#2fa84f" stroke="#1e7a3a" stroke-width="2"/>`);
  P.rooftank = () => svg(56, 44, `<rect x="6" y="10" width="44" height="32" rx="6" fill="#2f6fd6" stroke="#1b3f8a" stroke-width="3"/><ellipse cx="28" cy="10" rx="22" ry="6" fill="#3f86ff" stroke="#1b3f8a" stroke-width="3"/>`);
  P.leaf = () => svg(150, 120, `<path d="M8 110 Q20 20 140 10 Q130 90 8 110Z" fill="#2fa84f" stroke="#1e7a3a" stroke-width="4"/><path d="M8 110 L120 22 M40 84 L50 50 M60 70 L80 40 M80 56 L106 34" stroke="#1e7a3a" stroke-width="3"/>`);
  P.curtain = () => {
    let s = '';
    const cs = ['#ff3dbb', '#ffd84a', '#2ff3ff', '#ff9a2e', '#9b5cff'];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) s += `<circle cx="${10 + i * 17}" cy="${14 + j * 15}" r="6.5" fill="${cs[(i + j) % 5]}" stroke="#2b2350" stroke-width="1.5"/>`;
    for (let i = 0; i < 9; i++) s = `<line x1="${10 + i * 17}" y1="0" x2="${10 + i * 17}" y2="190" stroke="#2b2350" stroke-width="2"/>` + s;
    return svg(156, 190, `<rect x="0" y="0" width="156" height="8" fill="#8a4a24"/>` + s);
  };
  P.icecream = (cols) => {
    let s = '';
    cols.forEach((c, i) => { const y = 70 - i * 22; s += `<circle cx="40" cy="${y}" r="20" fill="${COLORS[c]}" stroke="#2b2350" stroke-width="3"/>` + shapePath(SHAPE_OF[c], 40, y, 7, '#fff', null); });
    return svg(80, 140, s.replace(/^/, '') + `<path d="M22 84 L40 136 L58 84Z" fill="#e0a050" stroke="#2b2350" stroke-width="3"/>`, 'style="overflow:visible"');
  };

  /* ---------- clue / UI icons ---------- */
  const ph = (body) => `<rect x="34" y="18" width="32" height="56" rx="6" fill="#fff" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="66" r="3" fill="#2b2350"/>${body || ''}`;
  const hand = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0 V-22 a5 5 0 0 1 10 0 V-6 l14 3 a6 6 0 0 1 5 7 L26 18 H4 L-8 4 a5 5 0 0 1 8 -5Z" fill="#ffd9b0" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></g>`;
  const ICONS = {
    tap: hand(42, 52) + '<circle cx="47" cy="22" r="10" fill="none" stroke="#ff3dbb" stroke-width="4"/>',
    tap3: hand(42, 56) + '<text x="62" y="30" font-family="Lilita One" font-size="26" fill="#ff3dbb">x3</text><circle cx="47" cy="24" r="9" fill="none" stroke="#ff3dbb" stroke-width="4"/>',
    drag: hand(26, 56) + '<path d="M44 26 H86 M76 16 L86 26 L76 36" stroke="#ff3dbb" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    tilt: `<g transform="rotate(25 50 46)">${ph()}</g><path d="M14 30 Q8 50 18 66 M86 30 Q92 50 82 66" stroke="#ff3dbb" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M82 66 L90 58 M82 66 L74 60" stroke="#ff3dbb" stroke-width="5" stroke-linecap="round"/>`,
    shake: ph() + '<path d="M22 30 L14 38 L22 46 M78 30 L86 38 L78 46 M20 56 L12 64 M80 56 L88 64" stroke="#ff3dbb" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    flip: `<g transform="rotate(180 50 46)">${ph()}</g><path d="M14 50 A36 36 0 0 1 50 10 M50 10 L42 4 M50 10 L42 18" stroke="#ff3dbb" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    two: hand(18, 60) + hand(62, 60) + '<circle cx="23" cy="30" r="8" fill="none" stroke="#ff3dbb" stroke-width="4"/><circle cx="67" cy="30" r="8" fill="none" stroke="#ff3dbb" stroke-width="4"/>',
    hold: hand(42, 58) + '<circle cx="47" cy="28" r="16" fill="none" stroke="#ff3dbb" stroke-width="5" stroke-dasharray="70 30"/>',
    pinch: hand(30, 62) + '<path d="M20 14 L8 2 M74 14 L90 2 M8 2 h10 M8 2 v10 M90 2 h-10 M90 2 v10" stroke="#ff3dbb" stroke-width="5" fill="none" stroke-linecap="round"/>',
    wait: P.hourglass().replace(/<svg[^>]*>|<\/svg>/g, ''),
    eye: '<path d="M8 46 Q50 6 92 46 Q50 86 8 46Z" fill="#fff" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="46" r="15" fill="#2ff3ff" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="46" r="6" fill="#2b2350"/>',
    timing: '<circle cx="50" cy="48" r="34" fill="#fff" stroke="#2b2350" stroke-width="4"/><path d="M50 48 L50 22 M50 48 L68 58" stroke="#2b2350" stroke-width="5" stroke-linecap="round"/><path d="M50 14 A34 34 0 0 1 80 32" stroke="#2fcf6a" stroke-width="8" fill="none"/>',
    swipe: hand(30, 60) + '<path d="M20 24 H82 M70 14 L82 24 L70 34" stroke="#ff3dbb" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 14 V34" stroke="#ff3dbb" stroke-width="4" stroke-dasharray="4 4"/>',
    rotate: '<path d="M78 46 A28 28 0 1 1 64 22" stroke="#ff3dbb" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M56 10 L68 22 L52 30" stroke="#ff3dbb" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    count: '<text x="50" y="62" text-anchor="middle" font-family="Lilita One" font-size="48" fill="#2b2350">1 2 3</text>'.replace('1 2 3', '123'),
    order: '<circle cx="20" cy="46" r="12" fill="#ff4d5e"/><circle cx="50" cy="46" r="12" fill="#3a7bff"/><circle cx="80" cy="46" r="12" fill="#ffd23f"/><path d="M14 74 H86 M76 66 L86 74 L76 82" stroke="#ff3dbb" stroke-width="5" fill="none" stroke-linecap="round"/>',
    mix: P.bucket('red').replace(/<svg[^>]*>|<\/svg>/g, '').replace(/^/, '<g transform="translate(0 10) scale(.6)">') + '</g><g transform="translate(46 10) scale(.6)">' + P.bucket('blue').replace(/<svg[^>]*>|<\/svg>/g, '') + '</g><text x="50" y="92" text-anchor="middle" font-family="Lilita One" font-size="22" fill="#2b2350">=?</text>',
    bulb: '<path d="M50 8 a28 28 0 0 1 16 51 v10 h-32 v-10 a28 28 0 0 1 16 -51Z" fill="#ffd84a" stroke="#2b2350" stroke-width="4"/><rect x="36" y="72" width="28" height="12" rx="4" fill="#9aa4b8" stroke="#2b2350" stroke-width="3"/>',
    point: '<path d="M10 46 H70 M56 30 L74 46 L56 62" stroke="#ff3dbb" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    star: shapePath('star', 50, 48, 40, '#ffd84a', '#a87a00'),
    lock: '<rect x="22" y="42" width="56" height="44" rx="8" fill="#ffd84a" stroke="#2b2350" stroke-width="4"/><path d="M34 42 V30 a16 16 0 0 1 32 0 V42" stroke="#2b2350" stroke-width="6" fill="none"/>',
    clock: '<circle cx="50" cy="48" r="36" fill="#fff" stroke="#2b2350" stroke-width="4"/><path d="M50 48 V20 M50 48 V26" stroke="#2b2350" stroke-width="6" stroke-linecap="round"/><path d="M70 12 a12 12 0 1 0 14 14 a10 10 0 1 1 -14 -14Z" fill="#ffd84a"/>',
  };
  function icon(name, size) {
    return `<svg viewBox="0 0 100 92" width="${size || 56}" height="${size || 56}" xmlns="http://www.w3.org/2000/svg">${ICONS[name] || ICONS.eye}</svg>`;
  }

  /* ---------- King Leo fallback (used until brand/leo-*.svg exist) ---------- */
  function leoFallback(pose) {
    const mouth = pose === 'happy' ? '<path d="M84 128 Q100 148 116 128" fill="#7a1f3d" stroke="#2b2350" stroke-width="4"/>'
      : pose === 'wow' ? '<ellipse cx="100" cy="134" rx="10" ry="13" fill="#7a1f3d" stroke="#2b2350" stroke-width="4"/>'
        : '<path d="M88 130 Q100 138 112 130" fill="none" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>';
    const arm = pose === 'point' ? '<path d="M150 150 L190 112" stroke="#ffc94a" stroke-width="16" stroke-linecap="round"/><circle cx="192" cy="110" r="10" fill="#ffc94a" stroke="#2b2350" stroke-width="3"/>'
      : pose === 'happy' ? '<path d="M50 150 L18 108 M150 150 L182 108" stroke="#ffc94a" stroke-width="16" stroke-linecap="round"/>' : '';
    let mane = '';
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; mane += `<circle cx="${(100 + Math.cos(a) * 58).toFixed(1)}" cy="${(108 + Math.sin(a) * 56).toFixed(1)}" r="24" fill="${i % 2 ? '#ff9a2e' : '#ff7a1a'}"/>`; }
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">
      <ellipse cx="100" cy="222" rx="60" ry="8" fill="#000" opacity=".25"/>
      <path d="M60 160 Q100 230 140 160 L140 220 H60Z" fill="#6b2bd9"/>${arm}
      ${mane}<circle cx="100" cy="108" r="50" fill="#ffc94a" stroke="#2b2350" stroke-width="4"/>
      <circle cx="62" cy="70" r="12" fill="#ffc94a" stroke="#2b2350" stroke-width="4"/><circle cx="138" cy="70" r="12" fill="#ffc94a" stroke="#2b2350" stroke-width="4"/>
      <path d="M70 100 l10 -9 l10 9 l-10 9z M110 100 l10 -9 l10 9 l-10 9z" fill="#ffd84a" stroke="#2b2350" stroke-width="3"/>
      <rect x="66" y="95" width="68" height="6" fill="#2b2350"/>
      <ellipse cx="100" cy="118" rx="9" ry="6" fill="#7a3a1a"/>${mouth}
      <path d="M66 50 L72 20 L88 38 L100 12 L112 38 L128 20 L134 50Z" fill="#ffd84a" stroke="#a87a00" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="100" cy="38" r="6" fill="#2ff3ff"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }

  PH.art = { THEMES, COLORS, SHAPE_OF, shapePath, svg, backdrop, paintedBackdrop, door, P, icon, ICONS, leoFallback };
})();
