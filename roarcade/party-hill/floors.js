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
    /* ---------- District 1: Lobby Lounge (100 Floors rule: find the lift button and make it work) ----------
       lion: Leo's first line, always a real hint. tips: [after the 1st miss, with the free nudge on the 3rd miss].
       One new idea per floor, in this order: tap, drag, shake, item, dark, flip, watch, tilt, wait, all together. */
    { n: 1, name: 'Hello Button', theme: 'pink', par: 15, clue: ['tap'], lion: 'Find the lift button and press it!', elevator: 'retro',
      tips: ['The brass plate beside the doors, darling. Press it!', 'Right there, by the doors.'],
      winLine: 'Every floor: find the button and make it work.',
      steps: [{ type: 'lift', p: { v: 'hello' } }] },
    { n: 2, name: 'Behind the Picture', theme: 'yellow', par: 20, clue: ['drag', 'tap'], lion: 'No button? That picture is hanging very crooked...', elevator: 'retro',
      tips: ['Pictures can move, darling. Slide it off the wall.', 'Drag the crooked picture away.'],
      steps: [{ type: 'lift', p: { v: 'picture' } }] },
    { n: 3, name: 'Loose Plate', theme: 'teal', par: 20, clue: ['shake'], lion: 'A loose plate is hiding the button. Give the phone a good SHAKE!', elevator: 'retro',
      tips: ['It rattles. Shake the phone, or tap SHAKE.', 'Shake, shake, shake!'],
      steps: [{ type: 'lift', p: { v: 'loose', shakes: 3 } }] },
    { n: 4, name: 'Hammer Time', theme: 'brick', par: 30, clue: ['tap', 'drag'], lion: 'The button is locked behind glass. Is that a hammer in the plant pot?', elevator: 'retro',
      tips: ['Glass needs something heavy. Check the plant pot.', 'Tap the plant, then drag the hammer from your bag onto the glass.'],
      steps: [{ type: 'lift', p: { v: 'hammer' } }] },
    { n: 5, name: 'Lights Out', theme: 'lilac', par: 30, clue: ['tap', 'eye'], lion: 'This button looks fishy. And what does that big switch do?', elevator: 'retro',
      tips: ['That one is a fake. Try the switch box above it.', 'Pull the switch: some things only show in the dark.'],
      steps: [{ type: 'lift', p: { v: 'dark' } }] },
    { n: 6, name: 'Upside Down', theme: 'lime', par: 25, clue: ['flip'], lion: 'Everything is hung upside down! Turn the phone over (or tap FLIP).', elevator: 'retro',
      tips: ['Turn the whole phone upside down, then press.', 'Tap FLIP, then press the button.'],
      steps: [{ type: 'lift', p: { v: 'upside' } }] },
    { n: 7, name: 'Copy the Tune', theme: 'sky', par: 30, clue: ['eye', 'order'], lion: 'The buttons are humming a little tune. Watch them, then play it back!', elevator: 'retro',
      tips: ['Wait and watch: they blink in order. Copy it.', 'Red first. Watch the rest.'],
      steps: [{ type: 'lift', p: { v: 'copy', order: ['red', 'sea', 'sun'], layout: ['sun', 'red', 'sea'] } }] },
    { n: 8, name: 'Runaway Button', theme: 'pink', par: 35, clue: ['tilt', 'drag'], lion: 'The button fell off and rolled under the chair! Tilt the phone to roll it out.', elevator: 'retro',
      tips: ['Tip the phone to the right (or slide TILT).', 'Roll it out, then drag it back onto the plate.'],
      steps: [{ type: 'lift', p: { v: 'tilt' } }] },
    { n: 9, name: 'Patience, Darling', theme: 'yellow', par: 25, clue: ['wait'], lion: 'Shh... hear that? Watch the lights above the doors.', elevator: 'retro', noHelp: true,
      tips: ['It is already coming. Do not touch anything!', 'Hands off. Just watch the dial.'],
      steps: [{ type: 'lift', p: { v: 'patience', secs: 8 } }] },
    { n: 10, name: 'Party Floor', theme: 'lilac', party: true, par: 70, clue: ['drag', 'eye', 'tap'], elevator: 'retro',
      lion: 'PARTY FLOOR! Three buttons, three old tricks. First: that crooked picture...',
      tips: ['Every trick here, you already know.', 'Think back: picture, lights, hammer.'],
      steps: [{ type: 'lift', p: { v: 'picture' } }, { type: 'lift', p: { v: 'dark' }, say: 'Two! This one is a fake again. Where is that switch?' }, { type: 'lift', p: { v: 'hammer' }, say: 'Last one! Behind glass. Plant pot, darling.' }] },

    /* ---------- District 2: Roller Rink (earlier tricks with the rule hidden; a bag for items) ---------- */
    { n: 11, name: 'Token Please', theme: 'pink', par: 25, clue: ['tap', 'drag'], lion: 'This button has a coin slot. Something shiny in that skate?', elevator: 'rink',
      tips: ['Tap the skate. Then pay the button.', 'Drag the token from your bag onto the button.'],
      steps: [{ type: 'lift', p: { v: 'token' } }] },
    { n: 12, name: 'Stuck Doors', theme: 'yellow', par: 25, clue: ['tap', 'swipe'], lion: 'The button works. The doors are a different story...', elevator: 'rink',
      doorLine: 'Press the button first, then we talk about the doors.',
      tips: ['The doors are stuck. Grab one and pull it sideways.', 'Drag each door open by hand.'],
      steps: [{ type: 'lift', p: { v: 'jam' } }] },
    { n: 13, name: 'Hold It', theme: 'teal', par: 20, clue: ['hold'], lion: 'This button is sleepy. Press and HOLD it until it glows.', elevator: 'rink',
      tips: ['Keep your finger on it. Longer!', 'Hold it down until it is fully lit.'],
      steps: [{ type: 'lift', p: { v: 'hold', secs: 1.6 } }] },
    { n: 14, name: 'Turn It Down', theme: 'lilac', par: 25, clue: ['tap', 'eye'], lion: 'The music is so loud, even the button is dancing!', elevator: 'rink',
      tips: ['It cannot sit still while the music plays. Who plays it?', 'Tap the jukebox to stop the music.'],
      steps: [{ type: 'lift', p: { v: 'music' } }] },
    { n: 15, name: 'Dusty Panel', theme: 'sky', par: 30, clue: ['swipe', 'eye'], lion: 'Four buttons under a LOT of dust. Rub it clean!', elevator: 'rink',
      tips: ['Rub the dust away with your finger.', 'The one everyone presses is the shiny one.'],
      steps: [{ type: 'lift', p: { v: 'dust', real: 2 } }] },
    { n: 16, name: 'Down the Drain', theme: 'brick', par: 40, clue: ['tap', 'drag'], lion: 'The button fell down the drain! That wall magnet looks useful.', elevator: 'rink',
      tips: ['Take the magnet and drag it to the drain.', 'Then put the button back on its plate.'],
      steps: [{ type: 'lift', p: { v: 'magnet' } }] },
    { n: 17, name: 'Night Skate', theme: 'night', par: 35, clue: ['tap', 'eye'], lion: 'Who turned off the rink? Something glints on the floor...', elevator: 'rink',
      tips: ['Grab the torch on the floor.', 'Sweep the light around the walls. Low down!'],
      steps: [{ type: 'lift', p: { v: 'night' } }] },
    { n: 18, name: 'Change Please', theme: 'yellow', par: 45, clue: ['tap', 'drag'], lion: 'Tokens only again. And all the skate has is a coin...', elevator: 'rink',
      tips: ['That machine on the wall swaps coins for tokens.', 'Coin into the machine, token into the button.'],
      steps: [{ type: 'lift', p: { v: 'change' } }] },
    { n: 19, name: 'Heavy Doors', theme: 'teal', par: 40, clue: ['tilt'], lion: 'Press the button. If the doors get stuck, let gravity help.', elevator: 'rink',
      doorLine: 'Button first, darling. Then the doors.',
      tips: ['Too heavy to pull. Tilt the phone left, then right.', 'Slide TILT all the way, each way.'],
      steps: [{ type: 'lift', p: { v: 'heavy' } }] },
    { n: 20, name: 'Rink Party', theme: 'lilac', party: true, par: 80, clue: ['tap', 'drag', 'eye'], elevator: 'rink',
      lion: 'RINK PARTY! Three buttons. The first one wants paying...',
      tips: ['Every trick here, you already know.', 'Token, music, torch.'],
      steps: [{ type: 'lift', p: { v: 'token' } }, { type: 'lift', p: { v: 'music' }, say: 'Two! Somebody turn that music down.' }, { type: 'lift', p: { v: 'night', spot: [930, 1100] }, say: 'Last one, in the dark. Torch!' }] },

    /* ---------- District 3: Karaoke Club (a new input per floor: plug, watch, clap, turn, aim, duet, beat, trace, swing) ---------- */
    { n: 21, name: 'Unplugged', theme: 'pink', par: 20, clue: ['drag', 'tap'], lion: 'Welcome to the Karaoke Club! Hmm, this button looks... unplugged.', elevator: 'karaoke',
      tips: ['Drag the plug on the floor into the wall socket.', 'Plug it into the socket on the right wall, then press.'],
      steps: [{ type: 'lift', p: { v: 'plug' } }] },
    { n: 22, name: 'Follow the Ball', theme: 'sky', par: 30, clue: ['eye', 'order'], lion: 'Three buttons and a karaoke screen. Watch the bouncing ball!', elevator: 'karaoke',
      tips: ['The ball on the screen hops over the colours in order.', 'Press the buttons in the order the ball hops.'],
      steps: [{ type: 'lift', p: { v: 'ball', order: ['sea', 'sun', 'red'] } }] },
    { n: 23, name: 'Applause, Please', theme: 'yellow', par: 20, clue: ['tap'], lion: 'This button only works for a crowd. Give it a big round of applause!', elevator: 'karaoke',
      tips: ['Tap CLAP fast to fill the applause meter.', 'Clap faster than it drains, then press the button.'],
      steps: [{ type: 'lift', p: { v: 'applause' } }] },
    { n: 24, name: 'Crank It Up', theme: 'teal', par: 25, clue: ['rotate', 'tap'], lion: 'Press the button. Did you hear that? Me neither.', elevator: 'karaoke',
      tips: ['The bell is too quiet. Turn the volume knob all the way up.', 'Spin the knob clockwise to the end, then press.'],
      steps: [{ type: 'lift', p: { v: 'knob' } }] },
    { n: 25, name: 'Spotlight', theme: 'lilac', par: 30, clue: ['tilt'], lion: 'This button has an eye for light. Steer the light spot onto it!', elevator: 'karaoke',
      tips: ['Tilt the phone (or slide TILT) to move the light.', 'Hold the light on the little eye above the button.'],
      steps: [{ type: 'lift', p: { v: 'spot' } }] },
    { n: 26, name: 'Duet', theme: 'pink', par: 20, clue: ['two'], lion: 'Two buttons, darling. Every great song is a duet.', elevator: 'karaoke',
      tips: ['One alone gives up. Press both together.', 'One finger on each button, at the same time.'],
      steps: [{ type: 'lift', p: { v: 'duet' } }] },
    { n: 27, name: 'On the Beat', theme: 'brick', par: 30, clue: ['timing'], lion: 'This button only listens on the beat. Watch the ball on the screen.', elevator: 'karaoke',
      tips: ['Press when the ball lands on LIFT.', 'Wait for the button to glow, then press.'],
      steps: [{ type: 'lift', p: { v: 'beat' } }] },
    { n: 28, name: 'Tangled Cables', theme: 'sky', par: 40, clue: ['eye', 'drag'], lion: 'Three plugs, one socket, and a terrible tangle.', elevator: 'karaoke',
      tips: ['Follow the cable from the lift button down to its plug.', 'The button\'s cable ends at the plug on the far left.'],
      steps: [{ type: 'lift', p: { v: 'cables' } }] },
    { n: 29, name: 'Stage Fright', theme: 'teal', par: 25, clue: ['tap', 'eye'], lion: 'That poor button! The spotlight is right on it.', elevator: 'karaoke',
      tips: ['The button is shy. Move the spotlight away from it.', 'Tap the spotlight to swing it onto the mic, then press.'],
      steps: [{ type: 'lift', p: { v: 'shy' } }] },
    { n: 30, name: 'Karaoke Party', theme: 'lilac', party: true, par: 90, clue: ['drag', 'tap', 'timing'], elevator: 'karaoke',
      lion: 'KARAOKE PARTY! Three buttons. The first one is unplugged again...',
      tips: ['Every trick here, you already know.', 'Plug, clap, beat.'],
      steps: [{ type: 'lift', p: { v: 'plug' } }, { type: 'lift', p: { v: 'applause' }, say: 'Two! This one wants applause.' }, { type: 'lift', p: { v: 'beat' }, say: 'Last one! Wait for the beat.' }] },

    /* ---------- District 4: Sky Lounge (multi-step, red herrings) ---------- */
    { n: 31, name: 'Big Light Show', theme: 'night', par: 70, clue: ['tap'], bg: { night: true },
      steps: [{ type: 'lights', p: { size: 4, presses: [0, 6, 15] } }] },
    { n: 32, name: 'Marble Palace', theme: 'lilac', par: 70, clue: ['tilt', 'swipe'],
      steps: [{ type: 'slideMaze', p: { grid: ['S...o..', '..#....', '..#.o.o', '#.o....', '....##.', '.....##', '..#...C'] } }] },
    { n: 33, name: 'Birthday Clock', theme: 'pink', par: 60, clue: ['clock', 'count'], lion: 'Cake o\'clock, darling.',
      steps: [{ type: 'clock', p: { h: 7, m: 30, startH: 2, startM: 10, clue: 'cake' } }] },
    { n: 34, name: 'Power Pole', theme: 'teal', par: 70, clue: ['drag'],
      steps: [{ type: 'untangle', p: G7 }] },
    { n: 35, name: 'Hidden Message', theme: 'yellow', par: 60, clue: ['swipe', 'flip'],
      steps: [{ type: 'codeLock', p: { code: '9186', clue: 'curtain', upside: true } }] },
    { n: 36, name: 'Lazy Sunday', theme: 'sky', par: 45, clue: ['wait'], lion: 'Big red button. Do NOT press it. Probably.',
      steps: [{ type: 'wait', p: { secs: 10, tempt: true } }] },
    { n: 37, name: 'Pipe Dream', theme: 'lime', par: 80, clue: ['rotate'],
      steps: [{ type: 'pipes', p: { tiles: ['I1 I1 L2 T0 L1', 'L0 T2 I0 L3 I0', 'T3 L1 L0 L2 T1', 'L2 I0 T0 L0 I1'], src: 0, dst: 3, seed: 17 } }] },
    { n: 38, name: 'Shy Label', theme: 'brick', par: 60, clue: ['drag', 'pinch'],
      steps: [{ type: 'zoom', p: { answer: 4, leaf: true, jars: [{ shape: 'star', color: 'yellow' }, { shape: 'star', color: 'purple' }, { shape: 'heart', color: 'red' }, { shape: 'heart', color: 'pink' }, { shape: 'diamond', color: 'purple' }, { shape: 'diamond', color: 'blue' }] } }] },
    { n: 39, name: 'Mango Storm', theme: 'lime', par: 60, clue: ['shake', 'eye'],
      steps: [{ type: 'shake', p: { fruits: 11, keyOn: 5, perShake: 2, seed: 19 } }] },
    { n: 40, name: 'The Grand Rooftop Bash', theme: 'night', party: true, par: 180, clue: ['tilt', 'shake', 'eye', 'timing'], bg: { night: true },
      steps: [
        { type: 'tiltPour', p: { target: 'punch', need: 2.6, dir: 1 } },
        { type: 'shake', p: { mode: 'meter', need: 7, art: 'confetti' } },
        { type: 'hidden', p: { spots: [[54, 110, 28, null], [118, 348, 32, 0], [300, 196, 24, null]], covers: [[118, 344, '#ffd84a']] } },
        { type: 'timing', p: { mode: 'selfie', seed: 40, period: 3.2, win: 0.9, need: 2 } },
      ] },
  ];
})();
