/* Disco Tower (id party-hill) floor definitions. Pure data: each floor composes one or more puzzle-type modules.
   n: floor number (1-based, ordered by difficulty). par: seconds for the Perfect star.
   steps: [{ type: moduleName, p: params }]. clue: icon keys shown by the paid "clue" hint.
   Party floors (every 10th) chain several steps. */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};

  const poly = (n, cx, cy, rx, ry, rot) => Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (rot || 0) + i * Math.PI * 2 / n;
    return [Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry)];
  });
  const perm = (arr, order) => order.map((i) => arr[i].slice());
  const ring = (n) => Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);

  // Untangle graphs: sol is a planar layout, start is a scrambled copy of the same points.
  const g5sol = poly(5, 150, 245, 115, 150);
  const g6sol = poly(6, 150, 250, 118, 160);
  const g7sol = poly(7, 150, 250, 118, 165);
  const G5 = { sol: g5sol, start: perm(g5sol, [0, 2, 1, 4, 3]), edges: ring(5).concat([[0, 2]]) };
  const G6 = { sol: g6sol, start: perm(g6sol, [0, 3, 1, 5, 2, 4]), edges: ring(6).concat([[0, 2], [0, 3], [3, 5]]) };
  const G7 = { sol: g7sol, start: perm(g7sol, [0, 4, 1, 5, 2, 6, 3]), edges: ring(7).concat([[0, 2], [0, 3], [0, 4], [4, 6]]) };
  // more planar graphs: chords never cross on the convex layout; `order` scrambles the start
  const mkG = (n, chords, order) => { const sol = poly(n, 150, 250, 118, 165); return { sol, start: perm(sol, order), edges: ring(n).concat(chords) }; };
  const G6b = mkG(6, [[1, 3], [1, 4], [1, 5]], [0, 3, 5, 1, 4, 2]);
  const G7b = mkG(7, [[1, 3], [3, 5], [5, 1], [0, 5]], [0, 3, 6, 2, 5, 1, 4]);
  const G8 = mkG(8, [[0, 2], [0, 4], [2, 4], [4, 6]], [0, 5, 2, 7, 4, 1, 6, 3]);
  const G8b = mkG(8, [[0, 3], [3, 6], [0, 6], [1, 3], [4, 6]], [0, 4, 1, 5, 2, 6, 3, 7]);
  const G8c = mkG(8, [[1, 4], [4, 7], [1, 7], [1, 3], [4, 6]], [0, 3, 6, 1, 4, 7, 2, 5]);
  // hidden crowns tucked into the painted elevator scenes: [x, y, size, cushion index | null]
  const H2 = { s: [[22, 152, 22, null], [338, 172, 22, null], [70, 330, 24, null], [300, 360, 22, null], [110, 462, 28, 0], [250, 466, 28, 1]], c: [[110, 458, '#ffd84a'], [250, 462, '#ff3dbb']] };
  const H3 = { s: [[26, 192, 20, null], [334, 150, 20, null], [92, 380, 22, null], [286, 250, 20, null], [64, 470, 26, 0], [180, 478, 26, 1], [300, 470, 26, 2]], c: [[64, 466, '#2ff3ff'], [180, 474, '#ff3dbb'], [300, 466, '#ffd84a']] };

  PH.districts = [
    { n: 1, name: 'Lobby Lounge', from: 1, to: 10, scene: 'lobby' },
    { n: 2, name: 'Roller Rink', from: 11, to: 20, scene: 'rink' },
    { n: 3, name: 'Karaoke Club', from: 21, to: 30, scene: 'karaoke' },
    { n: 4, name: 'Sky Lounge', from: 31, to: 40, night: true, scene: 'sky' },
    { n: 5, name: 'Pool Party', from: 41, to: 50, scene: 'pool' },
    { n: 6, name: 'Neon Arcade', from: 51, to: 60, night: true, scene: 'arcade' },
    { n: 7, name: 'Velvet Cinema', from: 61, to: 70, night: true, scene: 'cinema' },
    { n: 8, name: 'Golden Ballroom', from: 71, to: 80, scene: 'ballroom' },
    { n: 9, name: 'Fashion Runway', from: 81, to: 90, scene: 'runway' },
    { n: 10, name: 'Royal Penthouse', from: 91, to: 100, night: true, scene: 'penthouse' },
  ];

  PH.floors = [
    /* ---------- District 1: Lobby Lounge (one input each, teaching floors) ---------- */
    { n: 1, name: 'Call the Lift', theme: 'pink', par: 20, clue: ['tap3'], lion: 'Ring for the King, darling!', elevator: 'lobby',
      steps: [{ type: 'knock', p: { gaps: [1, 1], beat: 450, panel: [903, 791], bulbs: [[433, 418], [512, 418], [590, 418]], bulbR: 34 } }] },
    { n: 2, name: 'Bead Curtain', theme: 'yellow', par: 30, clue: ['swipe', 'count'],
      elevator: 'lobby', lion: 'The lift wants a floor number. It is behind those beads.',
      steps: [{ type: 'codeLock', p: { code: '527', clue: 'curtain' } }] },
    { n: 3, name: 'Laundry Line', theme: 'teal', par: 30, clue: ['order'], elevator: 'lobby',
      steps: [{ type: 'order', p: { clue: 'laundry', seq: ['red', 'blue', 'yellow', 'green'], buttons: ['yellow', 'green', 'red', 'blue'] } }] },
    { n: 4, name: 'Thirsty Vine', theme: 'sky', par: 30, clue: ['tilt'], lion: 'My vine is thirsty. So am I.', elevator: 'lobby',
      steps: [{ type: 'tiltPour', p: { target: 'vine', need: 2.2, dir: 1 } }] },
    { n: 5, name: 'Mirror, Mirror', theme: 'lilac', par: 20, clue: ['drag'], lion: 'I am NOT going in until I look fabulous.', elevator: 'lobby',
      steps: [{ type: 'mirror', p: {} }] },
    { n: 6, name: 'Mango Tree', theme: 'lime', par: 35, clue: ['shake', 'tap'], elevator: 'lobby', lion: 'The lift key is hiding in my mango tree.',
      steps: [{ type: 'shake', p: { fruits: 7, keyOn: 3, perShake: 2, seed: 4 } }] },
    { n: 7, name: 'Two-Button Lift', theme: 'brick', par: 25, clue: ['two'], lion: 'Both buttons. At once. Like a king.',
      elevator: 'lobby', steps: [{ type: 'multiHold', p: { pos: [[56, 268], [304, 268]], lift: false, panels: true } }] },
    { n: 8, name: 'Balloon Lift', theme: 'pink', par: 35, clue: ['hold'], elevator: 'lobby', lion: 'Float the key up to me. Gently, darling.',
      steps: [{ type: 'gauge', p: { count: 1, zone: [0.58, 0.84], rate: 0.4 } }] },
    { n: 9, name: 'Patience, Darling', theme: 'yellow', par: 30, clue: ['wait'], lion: 'A king is never late. Everyone else is early.', elevator: 'lobby',
      steps: [{ type: 'wait', p: { secs: 6 } }] },
    { n: 10, name: 'Rooftop DJ Party', elevator: 'party', theme: 'lilac', party: true, par: 90, clue: ['eye', 'shake'], bg: { night: true },
      steps: [{ type: 'simon', p: { rounds: [3, 4, 5], seed: 21 } }, { type: 'shake', p: { mode: 'meter', need: 6 } }] },

    /* ---------- District 2: Roller Rink ---------- */
    { n: 11, name: 'Tangled Wires', elevator: 'rink', theme: 'teal', par: 40, clue: ['drag'], lion: 'The buzzer is dead. Untangle it, darling.',
      steps: [{ type: 'untangle', p: G5 }] },
    { n: 12, name: 'Upside-Down Poster', elevator: 'rink', theme: 'lilac', par: 40, clue: ['flip'],
      steps: [{ type: 'codeLock', p: { code: '6198', clue: 'upside' } }] },
    { n: 13, name: 'Catnap', elevator: 'rink', theme: 'brick', par: 45, clue: ['tap', 'drag'], lion: 'That cat is sleeping on MY key.',
      steps: [{ type: 'catnap', p: {} }] },
    { n: 14, name: 'Marble Stairs', elevator: 'rink', theme: 'sky', par: 40, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['S...#', '.#...', '...#.', '#....', '..#.C'] } }] },
    { n: 15, name: 'Midnight Clock', elevator: 'rink', theme: 'lilac', par: 45, clue: ['clock'], bg: { night: true },
      steps: [{ type: 'clock', p: { h: 12, m: 0, startH: 3, startM: 40, clue: 'moon' } }] },
    { n: 16, name: 'Hide the Sun', elevator: 'rink', theme: 'yellow', par: 45, clue: ['drag', 'eye'], lion: 'Too bright! Even for me.',
      steps: [{ type: 'sunset', p: { brick: [196, 400] } }] },
    { n: 17, name: 'Selfie Time', elevator: 'rink', theme: 'pink', par: 40, clue: ['timing'], lion: 'Everyone smile for the King!',
      steps: [{ type: 'timing', p: { mode: 'selfie', seed: 8, period: 3.6, win: 1.1 } }] },
    { n: 18, name: 'Window Lights', elevator: 'rink', theme: 'teal', par: 45, clue: ['tap'], bg: { night: true },
      steps: [{ type: 'lights', p: { size: 3, presses: [4] } }] },
    { n: 19, name: 'Tiny Label', elevator: 'rink', theme: 'lime', par: 45, clue: ['pinch'],
      steps: [{ type: 'zoom', p: { answer: 1, jars: [{ shape: 'heart', color: 'green' }, { shape: 'triangle', color: 'green' }, { shape: 'star', color: 'yellow' }, { shape: 'triangle', color: 'red' }, { shape: 'circle', color: 'blue' }] } }] },
    { n: 20, name: 'Rooftop Garden Party', elevator: 'party', theme: 'lime', party: true, par: 120, clue: ['tilt', 'tap', 'two'],
      steps: [{ type: 'tiltPour', p: { target: 'punch', need: 2.4, dir: 1 } }, { type: 'lights', p: { size: 3, presses: [0, 8] } }, { type: 'multiHold', p: { pos: [[60, 180], [300, 180], [180, 462]], lift: false } }] },

    /* ---------- District 3: Karaoke Club ---------- */
    { n: 21, name: 'Water Pipes', elevator: 'karaoke', theme: 'sky', par: 50, clue: ['rotate'], lion: 'Water for my royal flowers!',
      steps: [{ type: 'pipes', p: { tiles: ['I1 L2 L1 L0', 'L3 I0 T0 L2', 'T1 L0 I1 I1'], src: 0, dst: 2, seed: 5 } }] },
    { n: 22, name: 'Count the Balloons', elevator: 'karaoke', theme: 'pink', par: 55, clue: ['count', 'drag'],
      steps: [{ type: 'codeLock', p: { code: '352', clue: 'count', seed: 12, kinds: [{ color: 'red', n: 3 }, { color: 'blue', n: 5 }, { color: 'yellow', n: 2 }], leaf: [215, 160] } }] },
    { n: 23, name: 'Secret Knock', elevator: 'karaoke', theme: 'brick', par: 50, clue: ['tap', 'eye'], lion: 'Only VIPs know the knock.',
      steps: [{ type: 'knock', p: { gaps: [1, 1, 2, 1], beat: 360, strict: true } }] },
    { n: 24, name: 'Ice Cream Order', elevator: 'karaoke', theme: 'yellow', par: 45, clue: ['order'],
      steps: [{ type: 'order', p: { clue: 'icecream', seq: ['pink', 'yellow', 'blue', 'green'], buttons: ['blue', 'green', 'pink', 'red', 'yellow'] } }] },
    { n: 25, name: 'Topsy-Turvy', elevator: 'karaoke', theme: 'teal', par: 50, clue: ['flip'], lion: 'The key is stuck up there. Rude.',
      steps: [{ type: 'flip', p: {} }] },
    { n: 26, name: 'Three Thumbs', elevator: 'karaoke', theme: 'lilac', par: 40, clue: ['two'],
      steps: [{ type: 'multiHold', p: { pos: [[58, 170], [302, 290], [180, 462]] } }] },
    { n: 27, name: 'Night Bus', elevator: 'karaoke', theme: 'sky', par: 50, clue: ['timing'], bg: { night: true },
      steps: [{ type: 'timing', p: { mode: 'bus', need: 2, speed: 150, stopX: 210, tol: 16 } }] },
    { n: 28, name: 'Lost Crowns', elevator: 'karaoke', theme: 'pink', par: 60, clue: ['eye', 'drag'], lion: 'I lost my spare crowns. All five.',
      steps: [{ type: 'hidden', p: { spots: [[54, 110, 30, null], [300, 196, 26, null], [118, 348, 34, 0], [228, 352, 34, 1], [36, 446, 26, null]], covers: [[118, 344, '#ff3dbb'], [228, 348, '#2ff3ff']],
        espots: [[28, 168, 24, null], [334, 214, 22, null], [96, 458, 30, 0], [262, 462, 30, 1], [342, 404, 22, null]], ecovers: [[96, 454, '#ff3dbb'], [262, 458, '#2ff3ff']] } }] },
    { n: 29, name: 'Balloon Bunch', elevator: 'karaoke', theme: 'yellow', par: 60, clue: ['hold'],
      steps: [{ type: 'gauge', p: { count: 3, zone: [0.66, 0.82], rate: 0.48 } }] },
    { n: 30, name: 'Rooftop Glow Party', elevator: 'party', theme: 'brick', party: true, par: 150, clue: ['eye', 'drag', 'shake'], bg: { night: true },
      steps: [{ type: 'simon', p: { pads: ['red', 'blue', 'yellow', 'green', 'purple', 'orange'], rounds: [4, 5], seed: 33 } }, { type: 'untangle', p: G6 }, { type: 'shake', p: { mode: 'meter', need: 8, art: 'confetti' } }] },

    /* ---------- District 4: Sky Lounge (multi-step, red herrings) ---------- */
    { n: 31, name: 'Big Light Show', elevator: 'sky', theme: 'night', par: 70, clue: ['tap'], bg: { night: true },
      steps: [{ type: 'lights', p: { size: 4, presses: [0, 6, 15] } }] },
    { n: 32, name: 'Marble Palace', elevator: 'sky', theme: 'lilac', par: 70, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['S...o..', '..#....', '..#.o.o', '#.o....', '....##.', '.....##', '..#...C'] } }] },
    { n: 33, name: 'Birthday Clock', elevator: 'sky', theme: 'pink', par: 60, clue: ['clock', 'count'], lion: 'Cake o\'clock, darling.',
      steps: [{ type: 'clock', p: { h: 7, m: 30, startH: 2, startM: 10, clue: 'cake' } }] },
    { n: 34, name: 'Power Pole', elevator: 'sky', theme: 'teal', par: 70, clue: ['drag'],
      steps: [{ type: 'untangle', p: G7 }] },
    { n: 35, name: 'Hidden Message', elevator: 'sky', theme: 'yellow', par: 60, clue: ['swipe', 'flip'],
      steps: [{ type: 'codeLock', p: { code: '9186', clue: 'curtain', upside: true } }] },
    { n: 36, name: 'Lazy Sunday', elevator: 'sky', theme: 'sky', par: 45, clue: ['wait'], lion: 'Big red button. Do NOT press it. Probably.',
      steps: [{ type: 'wait', p: { secs: 10, tempt: true } }] },
    { n: 37, name: 'Pipe Dream', elevator: 'sky', theme: 'lime', par: 80, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['I1 I1 L2 T0 L1', 'L0 T2 I0 L3 I0', 'T3 L1 L0 L2 T1', 'L2 I0 T0 L0 I1'], src: 0, dst: 3, seed: 17 } }] },
    { n: 38, name: 'Shy Label', elevator: 'sky', theme: 'brick', par: 60, clue: ['drag', 'pinch'],
      steps: [{ type: 'zoom', p: { answer: 4, leaf: true, jars: [{ shape: 'star', color: 'yellow' }, { shape: 'star', color: 'purple' }, { shape: 'heart', color: 'red' }, { shape: 'heart', color: 'pink' }, { shape: 'diamond', color: 'purple' }, { shape: 'diamond', color: 'blue' }] } }] },
    { n: 39, name: 'Mango Storm', elevator: 'sky', theme: 'lime', par: 60, clue: ['shake', 'eye'],
      steps: [{ type: 'shake', p: { fruits: 11, keyOn: 5, perShake: 2, seed: 19 } }] },
    { n: 40, name: 'The Grand Rooftop Bash', elevator: 'party', theme: 'night', party: true, par: 180, clue: ['tilt', 'shake', 'eye', 'timing'], bg: { night: true },
      steps: [
        { type: 'tiltPour', p: { target: 'punch', need: 2.6, dir: 1 } },
        { type: 'shake', p: { mode: 'meter', need: 7, art: 'confetti' } },
        { type: 'hidden', p: { spots: [[54, 110, 28, null], [118, 348, 32, 0], [300, 196, 24, null]], covers: [[118, 344, '#ffd84a']],
          espots: [[28, 168, 24, null], [96, 458, 28, 0], [334, 214, 22, null]], ecovers: [[96, 454, '#ffd84a']] } },
        { type: 'timing', p: { mode: 'selfie', seed: 40, period: 3.2, win: 0.9, need: 2 } },
      ] },

    /* ---------- District 5: Pool Party ---------- */
    { n: 41, name: 'Cannonball Code', elevator: 'pool', theme: 'sky', par: 60, clue: ['swipe', 'count'], lion: 'The pool lift wants a code. Peek behind the beads.',
      steps: [{ type: 'codeLock', p: { code: '4815', clue: 'curtain' } }] },
    { n: 42, name: 'Float the Floaties', elevator: 'pool', theme: 'pink', par: 60, clue: ['hold'], lion: 'Two floaties. Not too big, darling. Not too small.',
      steps: [{ type: 'gauge', p: { count: 2, zone: [0.62, 0.8], rate: 0.46 } }] },
    { n: 43, name: 'Snow Cone Stack', elevator: 'pool', theme: 'yellow', par: 55, clue: ['order'],
      steps: [{ type: 'order', p: { clue: 'icecream', seq: ['yellow', 'pink', 'blue', 'green'], buttons: ['green', 'pink', 'yellow', 'red', 'blue'] } }] },
    { n: 44, name: 'Splash Pipes', elevator: 'pool', theme: 'teal', par: 65, clue: ['rotate'], lion: 'Fill the pool! A king needs a royal splash.',
      steps: [{ type: 'pipes', p: { tiles: ['I1 L2 L1 L2', 'L3 I0 I0 I0', 'I2 L0 L3 L0'], src: 0, dst: 2, seed: 101 } }] },
    { n: 45, name: 'Diving Board', elevator: 'pool', theme: 'sky', par: 55, clue: ['tap', 'eye'], lion: 'Bounce... bounce, bounce, bounce. Like the diving board.',
      steps: [{ type: 'knock', p: { gaps: [2, 1, 1], beat: 380, strict: true } }] },
    { n: 46, name: 'Lifeguard Lights', elevator: 'pool', theme: 'lime', par: 65, clue: ['tap'],
      steps: [{ type: 'lights', p: { size: 3, presses: [1, 5, 6] } }] },
    { n: 47, name: 'Pool Noodles', elevator: 'pool', theme: 'pink', par: 65, clue: ['drag'], lion: 'Who knotted my pool noodles?',
      steps: [{ type: 'untangle', p: G6b }] },
    { n: 48, name: 'Poolside Nap', elevator: 'pool', theme: 'brick', par: 55, clue: ['tap', 'drag'], lion: 'The cat is sunbathing on MY key. Again.',
      steps: [{ type: 'catnap', p: {} }] },
    { n: 49, name: 'Slippery Tiles', elevator: 'pool', theme: 'sky', par: 65, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['.S##..', '..#...', '..C...', '.....#', '.#....', '.#.#..'] } }] },
    { n: 50, name: 'Pool Party Splash', elevator: 'party', theme: 'teal', party: true, par: 180, clue: ['tilt', 'eye', 'drag'],
      steps: [
        { type: 'tiltPour', p: { target: 'punch', need: 2.6, dir: 1 } },
        { type: 'simon', p: { rounds: [4, 5, 6], seed: 50 } },
        { type: 'hidden', p: { spots: H2.s, covers: H2.c, espots: H2.s, ecovers: H2.c } },
      ] },

    /* ---------- District 6: Neon Arcade ---------- */
    { n: 51, name: 'High Score', elevator: 'arcade', theme: 'lilac', par: 70, clue: ['count', 'drag'], lion: 'Count the prizes, darling. The score is the code.',
      steps: [{ type: 'codeLock', p: { code: '426', clue: 'count', seed: 51, kinds: [{ color: 'yellow', n: 4 }, { color: 'red', n: 2 }, { color: 'blue', n: 6 }], leaf: [215, 160] } }] },
    { n: 52, name: 'Pinball Slide', elevator: 'arcade', theme: 'sky', par: 70, clue: ['tilt', 'swipe'], lion: 'Mind the holes. Pinballs have no manners.',
      steps: [{ type: 'slideMaze', p: { grid: ['#o.#C#', 'S..#..', '#.....', '......', '.o..#.', '......'] } }] },
    { n: 53, name: 'Button Mash', elevator: 'arcade', theme: 'brick', par: 60, clue: ['two'], lion: 'All four buttons. Use your royal fingers.',
      steps: [{ type: 'multiHold', p: { pos: [[56, 180], [304, 180], [92, 446], [268, 446]], lift: false } }] },
    { n: 54, name: 'Pixel Lights', elevator: 'arcade', theme: 'teal', par: 75, clue: ['tap'],
      steps: [{ type: 'lights', p: { size: 4, presses: [5, 10] } }] },
    { n: 55, name: 'Joystick Rhythm', elevator: 'arcade', theme: 'pink', par: 65, clue: ['tap', 'eye'],
      steps: [{ type: 'knock', p: { gaps: [1, 2, 1, 1], beat: 340, strict: true } }] },
    { n: 56, name: 'Token Pipes', elevator: 'arcade', theme: 'lime', par: 75, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['T1 L2 L1 L2 L1', 'L2 L0 I0 I0 I0', 'L0 I1 L3 L0 L3'], src: 1, dst: 0, seed: 102 } }] },
    { n: 57, name: 'Bonus Bus', elevator: 'arcade', theme: 'yellow', par: 70, clue: ['timing'], lion: 'Three perfect stops for the bonus round!',
      steps: [{ type: 'timing', p: { mode: 'bus', need: 3, speed: 170, stopX: 150, tol: 15 } }] },
    { n: 58, name: 'Joystick Wires', elevator: 'arcade', theme: 'lilac', par: 75, clue: ['drag'],
      steps: [{ type: 'untangle', p: G7b }] },
    { n: 59, name: 'Game Over Clock', elevator: 'arcade', theme: 'brick', par: 70, clue: ['clock', 'count'], lion: 'Cake time. Count the candles.',
      steps: [{ type: 'clock', p: { h: 9, m: 15, startH: 4, startM: 45, clue: 'cake' } }] },
    { n: 60, name: 'Arcade After Party', elevator: 'party', theme: 'night', party: true, par: 200, clue: ['eye', 'tilt', 'shake'],
      steps: [
        { type: 'simon', p: { pads: ['red', 'blue', 'yellow', 'green', 'purple', 'orange'], rounds: [4, 5], seed: 60 } },
        { type: 'slideMaze', p: { grid: ['..C.#.', '..#...', '#oS...', '.o.o..', '##....', '...#..'] } },
        { type: 'shake', p: { mode: 'meter', need: 8, art: 'confetti' } },
      ] },

    /* ---------- District 7: Velvet Cinema ---------- */
    { n: 61, name: 'Costume Line', elevator: 'cinema', theme: 'pink', par: 70, clue: ['order'], lion: 'Wear them in the order they hang. Obviously.',
      steps: [{ type: 'order', p: { clue: 'laundry', seq: ['purple', 'red', 'green', 'yellow', 'blue'], buttons: ['yellow', 'blue', 'purple', 'green', 'red'] } }] },
    { n: 62, name: 'Reel Pipes', elevator: 'cinema', theme: 'sky', par: 80, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['L2 L2 L1 L2', 'I0 L3 I0 I0', 'I0 T1 I0 I0', 'L0 I1 L3 L0'], src: 0, dst: 3, seed: 103 } }] },
    { n: 63, name: 'Upside-Down Credits', elevator: 'cinema', theme: 'lilac', par: 70, clue: ['flip'], lion: 'The credits are upside down. Typical.',
      steps: [{ type: 'codeLock', p: { code: '8166', clue: 'upside' } }] },
    { n: 64, name: 'Lights Down', elevator: 'cinema', theme: 'yellow', par: 75, clue: ['drag', 'eye'], lion: 'Dim the sun. The movie is starting.',
      steps: [{ type: 'sunset', p: { brick: [144, 400] } }] },
    { n: 65, name: 'Silent Film', elevator: 'cinema', theme: 'night', par: 70, clue: ['wait'], lion: 'Shhh. Silent film. Touch NOTHING.',
      steps: [{ type: 'wait', p: { secs: 12, tempt: true } }] },
    { n: 66, name: 'Spot the Star', elevator: 'cinema', theme: 'lime', par: 75, clue: ['drag', 'pinch'],
      steps: [{ type: 'zoom', p: { answer: 3, leaf: true, jars: [{ shape: 'star', color: 'yellow' }, { shape: 'heart', color: 'red' }, { shape: 'star', color: 'purple' }, { shape: 'flower', color: 'pink' }, { shape: 'heart', color: 'pink' }, { shape: 'flower', color: 'yellow' }] } }] },
    { n: 67, name: 'Projector Maze', elevator: 'cinema', theme: 'teal', par: 80, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['#......', '..o.#..', '.....S.', '#..#.#o', 'C#...#.', '.....#o'] } }] },
    { n: 68, name: 'Premiere Selfie', elevator: 'cinema', theme: 'pink', par: 70, clue: ['timing'], lion: 'Red carpet selfie. Two perfect ones!',
      steps: [{ type: 'timing', p: { mode: 'selfie', seed: 68, period: 3.0, win: 0.8, need: 2 } }] },
    { n: 69, name: "Usher's Key", elevator: 'cinema', theme: 'brick', par: 75, clue: ['flip'],
      steps: [{ type: 'flip', p: {} }] },
    { n: 70, name: 'Movie Night Party', elevator: 'party', theme: 'night', party: true, par: 220, clue: ['tap', 'count', 'timing'],
      steps: [
        { type: 'lights', p: { size: 4, presses: [0, 3, 12, 15] } },
        { type: 'codeLock', p: { code: '351', clue: 'count', seed: 70, kinds: [{ color: 'pink', n: 3 }, { color: 'green', n: 5 }, { color: 'purple', n: 1 }] } },
        { type: 'timing', p: { mode: 'bus', need: 2, speed: 160, stopX: 230, tol: 15 } },
      ] },

    /* ---------- District 8: Golden Ballroom ---------- */
    { n: 71, name: 'Waltz Knock', elevator: 'ballroom', theme: 'lilac', par: 75, clue: ['tap', 'eye'], lion: 'One-two-three, one-two-three... knock it, darling.',
      steps: [{ type: 'knock', p: { gaps: [1, 1, 2, 1, 1], beat: 330, strict: true } }] },
    { n: 72, name: 'Gown Line', elevator: 'ballroom', theme: 'pink', par: 75, clue: ['order'],
      steps: [{ type: 'order', p: { clue: 'laundry', seq: ['pink', 'purple', 'blue', 'yellow', 'red'], buttons: ['blue', 'red', 'yellow', 'pink', 'purple'] } }] },
    { n: 73, name: 'Chandelier Pipes', elevator: 'ballroom', theme: 'yellow', par: 85, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['L1 L2 L0 L1 I1', 'I0 L0 L2 I0 I2', 'I0 L0 L0 L3 L2', 'L3 T2 L2 T0 T3'], src: 3, dst: 0, seed: 104 } }] },
    { n: 74, name: 'Fabulous Again', elevator: 'ballroom', theme: 'lilac', par: 50, clue: ['drag'], lion: 'A ball! I must check my mane first.',
      steps: [{ type: 'mirror', p: {} }] },
    { n: 75, name: 'Ribbon Dance', elevator: 'ballroom', theme: 'teal', par: 85, clue: ['drag'], lion: 'The ribbons are a mess. Untangle them!',
      steps: [{ type: 'untangle', p: G8 }] },
    { n: 76, name: 'Midnight Waltz', elevator: 'ballroom', theme: 'night', par: 75, clue: ['clock'], lion: 'The last dance is at midnight.',
      steps: [{ type: 'clock', p: { h: 12, m: 0, startH: 7, startM: 25, clue: 'moon' } }] },
    { n: 77, name: 'Four-Hand Lift', elevator: 'ballroom', theme: 'brick', par: 65, clue: ['two'],
      steps: [{ type: 'multiHold', p: { pos: [[52, 168], [308, 168], [52, 430], [308, 430]], lift: false } }] },
    { n: 78, name: 'Candle Lights', elevator: 'ballroom', theme: 'yellow', par: 85, clue: ['tap'],
      steps: [{ type: 'lights', p: { size: 4, presses: [1, 4, 11, 14] } }] },
    { n: 79, name: 'Grand Staircase', elevator: 'ballroom', theme: 'sky', par: 85, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['...##..', '#....o#', '#o.#...', '...o...', 'C.#..So', '#......', '.....#.'] } }] },
    { n: 80, name: 'The Golden Gala', elevator: 'party', theme: 'night', party: true, par: 240, clue: ['eye', 'hold', 'drag'],
      steps: [
        { type: 'simon', p: { pads: ['red', 'blue', 'yellow', 'green', 'purple', 'orange'], rounds: [5, 6], seed: 80 } },
        { type: 'gauge', p: { count: 3, zone: [0.7, 0.82], rate: 0.5 } },
        { type: 'hidden', p: { spots: H3.s, covers: H3.c, espots: H3.s, ecovers: H3.c } },
      ] },

    /* ---------- District 9: Fashion Runway ---------- */
    { n: 81, name: 'Spotlight Code', elevator: 'runway', theme: 'pink', par: 85, clue: ['swipe', 'flip'], lion: 'Behind the curtain, upside down. Very avant-garde.',
      steps: [{ type: 'codeLock', p: { code: '8619', clue: 'curtain', upside: true } }] },
    { n: 82, name: 'Catwalk Pipes', elevator: 'runway', theme: 'teal', par: 90, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['I1 I1 L2 L1 L2', 'L0 I0 I0 I0 I0', 'L2 L1 I0 I0 I0', 'L3 L0 L0 L3 L0'], src: 0, dst: 3, seed: 105 } }] },
    { n: 83, name: 'Flash Photo', elevator: 'runway', theme: 'yellow', par: 80, clue: ['timing'], lion: 'Three flawless photos. Work it!',
      steps: [{ type: 'timing', p: { mode: 'selfie', seed: 83, period: 2.8, win: 0.75, need: 3 } }] },
    { n: 84, name: 'Mango Couture', elevator: 'runway', theme: 'lime', par: 80, clue: ['shake', 'tap'],
      steps: [{ type: 'shake', p: { fruits: 13, keyOn: 6, perShake: 2, seed: 84 } }] },
    { n: 85, name: 'Runway Rhythm', elevator: 'runway', theme: 'lilac', par: 75, clue: ['tap', 'eye'],
      steps: [{ type: 'knock', p: { gaps: [1, 1, 1, 2, 1], beat: 320, strict: true } }] },
    { n: 86, name: 'Sequin Count', elevator: 'runway', theme: 'brick', par: 85, clue: ['count', 'drag'],
      steps: [{ type: 'codeLock', p: { code: '536', clue: 'count', seed: 86, kinds: [{ color: 'cyan', n: 5 }, { color: 'orange', n: 3 }, { color: 'yellow', n: 6 }], leaf: [215, 160] } }] },
    { n: 87, name: 'Model Wires', elevator: 'runway', theme: 'sky', par: 95, clue: ['drag'],
      steps: [{ type: 'untangle', p: G8b }] },
    { n: 88, name: 'Golden Hour', elevator: 'runway', theme: 'yellow', par: 85, clue: ['drag', 'eye'], lion: 'Golden hour is over. Now the REAL show.',
      steps: [{ type: 'sunset', p: { brick: [248, 400] } }] },
    { n: 89, name: 'Backstage Maze', elevator: 'runway', theme: 'night', par: 95, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['.S##...', '.....#.', '...#.o.', '#......', '#o.o...', '..o..o.', '#...#C.'] } }] },
    { n: 90, name: 'Fashion Week Party', elevator: 'party', theme: 'pink', party: true, par: 260, clue: ['pinch', 'rotate', 'two'],
      steps: [
        { type: 'zoom', p: { answer: 2, leaf: true, jars: [{ shape: 'diamond', color: 'purple' }, { shape: 'diamond', color: 'blue' }, { shape: 'drop', color: 'cyan' }, { shape: 'drop', color: 'blue' }, { shape: 'star', color: 'yellow' }, { shape: 'square', color: 'orange' }] } },
        { type: 'pipes', p: { tiles: ['L1 L2 T1 L0 L0 I3', 'L3 L0 L2 T1 I1 I3', 'L1 I1 L3 L1 I1 I1', 'L0 I1 I1 L3 I2 L2'], src: 1, dst: 2, seed: 106 } },
        { type: 'multiHold', p: { pos: [[58, 170], [302, 170], [180, 462]], lift: false } },
      ] },

    /* ---------- District 10: Royal Penthouse ---------- */
    { n: 91, name: 'Penthouse Code', elevator: 'penthouse', theme: 'lilac', par: 95, clue: ['count', 'drag'], lion: 'My penthouse, my code. Count carefully.',
      steps: [{ type: 'codeLock', p: { code: '627', clue: 'count', seed: 91, kinds: [{ color: 'red', n: 6 }, { color: 'blue', n: 2 }, { color: 'green', n: 7 }], leaf: [215, 160] } }] },
    { n: 92, name: 'Infinity Pipes', elevator: 'penthouse', theme: 'sky', par: 100, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['L3 L1 I1 I1 L2', 'L2 I0 L1 I1 L3', 'L2 I0 I0 T0 L1', 'L0 L3 L0 I1 L3'], src: 2, dst: 2, seed: 107 } }] },
    { n: 93, name: 'Royal Sundae', elevator: 'penthouse', theme: 'pink', par: 80, clue: ['order'], lion: 'My royal sundae. Bottom scoop first.',
      steps: [{ type: 'order', p: { clue: 'icecream', seq: ['purple', 'pink', 'orange', 'cyan'], buttons: ['cyan', 'orange', 'red', 'pink', 'purple'] } }] },
    { n: 94, name: 'Velvet Wires', elevator: 'penthouse', theme: 'brick', par: 100, clue: ['drag'],
      steps: [{ type: 'untangle', p: G8c }] },
    { n: 95, name: 'Crown Lights', elevator: 'penthouse', theme: 'yellow', par: 100, clue: ['tap'],
      steps: [{ type: 'lights', p: { size: 4, presses: [0, 5, 6, 10, 15] } }] },
    { n: 96, name: 'Royal Patience', elevator: 'penthouse', theme: 'night', par: 80, clue: ['wait'], lion: 'Kings never rush. Not even for the top floor.',
      steps: [{ type: 'wait', p: { secs: 15, tempt: true } }] },
    { n: 97, name: 'Topsy Penthouse', elevator: 'penthouse', theme: 'teal', par: 85, clue: ['flip'],
      steps: [{ type: 'flip', p: {} }] },
    { n: 98, name: 'Last Cake Clock', elevator: 'penthouse', theme: 'pink', par: 90, clue: ['clock', 'count'], lion: 'Almost the top. Time for one more cake.',
      steps: [{ type: 'clock', p: { h: 11, m: 30, startH: 5, startM: 5, clue: 'cake' } }] },
    { n: 99, name: 'Marble Penthouse', elevator: 'penthouse', theme: 'lilac', par: 110, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['#....#.', 'S.#....', '#..C...', '#.oo..#', '.o.#...', '##.o...', '....#..'] } }] },
    { n: 100, name: "The King's Crown Party", elevator: 'party', theme: 'night', party: true, par: 360, clue: ['eye', 'rotate', 'drag', 'timing'],
      steps: [
        { type: 'simon', p: { pads: ['red', 'blue', 'yellow', 'green', 'purple', 'orange'], rounds: [5, 6, 7], seed: 100 } },
        { type: 'pipes', p: { tiles: ['I1 I1 L2 T1 L1 L2', 'L1 I1 L3 L1 L3 I0', 'L0 I1 L2 I0 L1 L3', 'I3 I2 L0 L3 L0 I1'], src: 0, dst: 3, seed: 108 } },
        { type: 'untangle', p: G7b },
        { type: 'hidden', p: { spots: H3.s, covers: H3.c, espots: H3.s, ecovers: H3.c } },
        { type: 'timing', p: { mode: 'selfie', seed: 100, period: 3.0, win: 0.8, need: 2 } },
      ] },
  ];
})();
