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

  PH.districts = [
    { n: 1, name: 'Lobby Lounge', from: 1, to: 10 },
    { n: 2, name: 'Roller Rink', from: 11, to: 20 },
    { n: 3, name: 'Karaoke Club', from: 21, to: 30 },
    { n: 4, name: 'Sky Lounge', from: 31, to: 40, night: true },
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
  ];
})();
