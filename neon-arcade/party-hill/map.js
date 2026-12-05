/* Party Hill floor-select map: a vertical climb up the painted hill (morro-assets/hill.webp).
   Floor 1 is at the bottom, the party is at the summit. */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};
  const SEC_H = 800;
  // zig-zag along the hill for 10 floors, bottom (index 0) to top (index 9)
  const XS = [0.26, 0.55, 0.78, 0.6, 0.3, 0.2, 0.46, 0.74, 0.62, 0.45];
  const BGPOS = ['50% 100%', '20% 75%', '80% 60%', '50% 42%'];
  const TINT = [
    'linear-gradient(180deg, rgba(255,200,120,.05), rgba(40,20,70,.25))',
    'linear-gradient(180deg, rgba(255,140,90,.12), rgba(60,20,80,.3))',
    'linear-gradient(180deg, rgba(160,80,200,.25), rgba(40,20,90,.35))',
    'linear-gradient(180deg, rgba(20,10,60,.72), rgba(50,20,110,.55))',
  ];

  function nodeSvg(f, state) {
    const T = PH.art.THEMES[f.theme] || PH.art.THEMES.pink;
    const wall = state === 'locked' ? '#8e86ad' : T.wall, roof = state === 'locked' ? '#5f5880' : T.deep;
    const big = f.party;
    return PH.art.svg(80, 80, `
      <ellipse cx="40" cy="74" rx="30" ry="5" fill="#000" opacity=".25"/>
      <rect x="12" y="30" width="56" height="44" rx="5" fill="${wall}" stroke="#2b2350" stroke-width="3"/>
      <path d="M6 34 L40 ${big ? 4 : 10} L74 34Z" fill="${roof}" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>
      ${state !== 'locked' ? '<rect x="52" y="14" width="12" height="12" rx="3" fill="#2f6fd6" stroke="#1b3f8a" stroke-width="2"/>' : ''}
      ${big ? '<circle cx="40" cy="20" r="5" fill="#ffd84a" stroke="#2b2350" stroke-width="2"/>' : ''}`);
  }

  PH.renderMap = function (o) {
    const inner = document.getElementById('mapInner');
    const scroll = document.getElementById('mapScroll');
    const { prog, floors, districts } = o;
    const total = floors.reduce((a, f) => a + (prog.stars[f.n] || 0), 0);
    document.getElementById('mapStars').innerHTML = PH.art.icon('star', 22) + `<b>${total}</b><small>/${floors.length * 3}</small>`;
    const W = Math.min(inner.clientWidth || 390, 480);
    let html = '<div class="summit"><div class="neonSign">KING LEO\'S<br><b>PARTY</b></div><img class="summitLeo" alt="" src="brand/leo-happy.webp" onerror="this.onerror=null;this.src=PH.art.leoFallback(\'happy\')"></div>';
    const ds = districts.slice().reverse();
    const reached = Math.min(prog.reached || 1, floors.length);
    ds.forEach((d) => {
      const idx = d.n - 1;
      const fl = floors.filter((f) => f.n >= d.from && f.n <= d.to);
      const pts = fl.map((f, i) => ({ f, x: XS[i % 10] * W, y: SEC_H - 70 - i * ((SEC_H - 150) / 9) }));
      let path = '';
      pts.forEach((p, i) => { path += (i ? ` Q ${(pts[i - 1].x + p.x) / 2 + (i % 2 ? 40 : -40)} ${(pts[i - 1].y + p.y) / 2} ` : 'M ') + `${p.x.toFixed(0)} ${p.y.toFixed(0)}`; });
      const locked = d.from > reached;
      html += `<section class="district ${d.night ? 'night' : ''} ${locked ? 'locked' : ''}" style="height:${SEC_H}px;background-image:${TINT[idx % 4]},url('morro-assets/hill.webp');background-position:center,${BGPOS[idx % 4]}">`;
      html += `<div class="dname"><small>DISTRICT ${d.n}</small>${d.name}</div>`;
      html += `<svg class="mpath" width="${W}" height="${SEC_H}" viewBox="0 0 ${W} ${SEC_H}"><path d="${path}" fill="none" stroke="rgba(30,15,60,.55)" stroke-width="16" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#fff6e8" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/></svg>`;
      pts.forEach((p) => {
        const f = p.f; const s = prog.stars[f.n] || 0;
        const state = f.n > reached ? 'locked' : f.n === reached && !s ? 'current' : 'done';
        const stars = [0, 1, 2].map((i) => `<i class="${i < s ? 'on' : ''}"></i>`).join('');
        html += `<button type="button" class="mnode ${state} ${f.party ? 'party' : ''}" data-n="${f.n}" style="left:${p.x.toFixed(0)}px;top:${p.y.toFixed(0)}px" aria-label="Floor ${f.n}">
          ${nodeSvg(f, state)}<span class="num">${state === 'locked' ? '' : f.n}</span>${state === 'locked' ? '<span class="lock">' + PH.art.icon('lock', 22) + '</span>' : ''}
          ${f.party ? '<span class="ptag">PARTY</span>' : ''}<span class="mstars">${stars}</span>
          ${f.n === reached ? '<img class="token" alt="" src="brand/leo-idle.webp" onerror="this.onerror=null;this.src=PH.art.leoFallback(\'idle\')">' : ''}</button>`;
      });
      html += '</section>';
    });
    html += '<div class="mapFoot">Tap a house to play</div>';
    inner.innerHTML = html;
    inner.querySelectorAll('.mnode').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('locked')) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); return; }
      o.onPick(+b.dataset.n);
    }));
    const cur = inner.querySelector(`.mnode[data-n="${o.scrollTop ? floors.length : reached}"]`);
    requestAnimationFrame(() => {
      if (o.scrollTop) scroll.scrollTop = 0;
      else if (cur) scroll.scrollTop = cur.offsetTop + cur.offsetParent.offsetTop - scroll.clientHeight * 0.6;
    });
  };
})();
