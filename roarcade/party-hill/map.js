/* Disco Tower floor-select map: a vertical ride up the tower. The tower banner (bg/tower-map.webp) crowns the top;
   each district is its own painted room. Floor 1 is at the bottom, the rooftop party is at the top. */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};
  const SEC_H = 800;
  // zig-zag across the room for 10 floors, bottom (index 0) to top (index 9)
  const XS = [0.26, 0.55, 0.78, 0.6, 0.3, 0.2, 0.46, 0.74, 0.62, 0.45];
  const ROOMS = ['lower', 'market', 'palm', 'summit'];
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
      <ellipse cx="40" cy="74" rx="28" ry="5" fill="#000" opacity=".25"/>
      <rect x="10" y="14" width="60" height="58" rx="${big ? 14 : 9}" fill="${wall}" stroke="#2b2350" stroke-width="3"/>
      <rect x="17" y="21" width="46" height="44" rx="${big ? 10 : 5}" fill="${state === 'locked' ? '#3d3560' : roof}" stroke="#ffd84a" stroke-width="2" opacity=".95"/>
      ${state !== 'locked' ? '<path d="M20 24 L40 24 L20 44Z" fill="#fff" opacity=".18"/>' : ''}
      ${big ? '<circle cx="40" cy="12" r="9" fill="#d9dff2" stroke="#2b2350" stroke-width="2.5"/><path d="M33 9 H47 M32 14 H48 M40 3 V21 M35 5 V20 M45 5 V20" stroke="#8c93b5" stroke-width="1.3" fill="none"/>' : ''}`);
  }

  PH.renderMap = function (o) {
    const inner = document.getElementById('mapInner');
    const scroll = document.getElementById('mapScroll');
    const { prog, floors, districts } = o;
    const total = floors.reduce((a, f) => a + (prog.stars[f.n] || 0), 0);
    document.getElementById('mapStars').innerHTML = '<img class="ki" src="ui/kit/star.webp" width="26" height="26" alt="">' + `<b>${total}</b><small>/${floors.length * 3}</small>`;
    const W = Math.min(inner.clientWidth || 390, 480);
    let html = '<div class="summit" style="background-image:url(party-hill/bg/tower-map.webp)"><img class="summitLeo" alt="" src="brand/leo-happy.webp" onerror="this.onerror=null;this.src=PH.art.leoFallback(\'happy\')"></div>';
    const ds = districts.slice().reverse();
    const reached = Math.min(prog.reached || 1, floors.length);
    ds.forEach((d) => {
      const idx = d.n - 1;
      const fl = floors.filter((f) => f.n >= d.from && f.n <= d.to);
      const pts = fl.map((f, i) => ({ f, x: XS[i % 10] * W, y: SEC_H - 70 - i * ((SEC_H - 150) / 9) }));
      let path = '';
      pts.forEach((p, i) => { path += (i ? ` Q ${(pts[i - 1].x + p.x) / 2 + (i % 2 ? 40 : -40)} ${(pts[i - 1].y + p.y) / 2} ` : 'M ') + `${p.x.toFixed(0)} ${p.y.toFixed(0)}`; });
      const locked = d.from > reached;
      html += `<section class="district ${d.night ? 'night' : ''} ${locked ? 'locked' : ''}" style="height:${SEC_H}px;background-image:${d.scene ? TINT[d.night ? 2 : 1] : TINT[idx % 4]},url('party-hill/bg/${d.scene ? d.scene + '-elev' : ROOMS[idx % 4]}.webp');background-position:center,50% 50%">`;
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
    html += '<div class="mapFoot">Tap a floor to play</div>';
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
