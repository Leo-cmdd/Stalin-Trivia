/* Roarcade brand constants. The ONE place the app name, mascot name and voice lines live.
 * Load before page code:  <script src="brand/brand.js"></script>   (path relative to neon-arcade/)
 * To rename the app later, change APP_NAME (and TAGLINE) here; nothing else should hard-code it.
 * Lines may contain {APP} and {MASCOT}; use BRAND.say(category) to get a random, filled-in line.
 * Lines are max ~60 chars, family-friendly, and the joke always lands on Leo, never on the player.
 */
(function () {
  'use strict';

  var BRAND = {
    APP_NAME: 'Roarcade',
    MASCOT_NAME: 'King Leo',
    TAGLINE: 'Party games fit for a king.',

    colors: {
      pink: '#ff3dbb',
      cyan: '#2ff3ff',
      gold: '#ffd84a',
      royal: '#6b2bd9',      // royal purple (cape, icon background)
      mane: '#ff9a2e',       // mane orange (hero colour)
      bg: '#1a0b2e',         // dark purple background
      bgDeep: '#0f0620',
      plum: '#2a0e3f',       // outline colour for art, never pure black
      fur: '#ffd9a0',
      white: '#ffffff'
    },

    fonts: {
      display: "'Lilita One', 'Rubik', system-ui, sans-serif",
      body: "'Rubik', system-ui, sans-serif"
    },

    // Placeholder art, relative to neon-arcade/. Swap the files, keep the names.
    art: {
      idle: 'brand/leo-idle.webp',
      happy: 'brand/leo-happy.webp',
      sad: 'brand/leo-sad.webp',
      wow: 'brand/leo-wow.webp',
      point: 'brand/leo-point.webp',
      head: 'brand/leo-head.webp',
      icon: 'brand/icon.svg',
      logo: 'brand/logo-gen.png'
    },

    lines: {
      win: [
        'Naturally. You were trained by royalty.',
        'Bow to the champion! ...Okay, I will bow too. Briefly.',
        'That score is almost as gorgeous as my mane.',
        'Royal decree: tonight we party in YOUR honour!',
        'Magnificent! I taught you that. Probably.',
        'Cue the disco lights! A legend has been born!',
        'I would clap, but my paws are too fabulous.',
        'Victory looks good on you. Almost as good as on me.'
      ],
      lose: [
        'No. We do not speak of this. Royal decree.',
        'The crown has ruled that was a practice round.',
        'I am FINE. I am simply resting my eyes. Dramatically.',
        'A tragedy! Fetch my fainting couch!',
        'Even I lose sometimes. Mostly to mirrors.',
        'That level was rude to us. Shall we try again?',
        'My mane has gone flat from the shock.',
        'Chin up! The king believes in you. Loudly.'
      ],
      dailyReturn: [
        'You are back! I partied with my reflection. Dull.',
        'The throne room missed you. I missed you more.',
        'Welcome back! I saved you a seat. Next to me, obviously.',
        'Another day, another chance to impress me!',
        'Your streak lives! I shall write a song about it.',
        'The royal party started without you. It was worse.',
        'Ah, my favourite subject returns!'
      ],
      adOffer: [
        'One short video and I double your coins. Royal promise!',
        'Psst! Watch a quick video and keep going.',
        'My royal sponsors have a message. You get the prize!',
        'A tiny video for a shiny reward? Excellent deal.',
        'Watch one video, earn a bonus. Even I approve.',
        'Quick video, extra spin. The crown insists!'
      ],
      levelUp: [
        'LEVEL UP! Sound the trumpets! ...Who has trumpets?',
        'Promoted! Royal Party Guest, Second Class. Huge.',
        'New level! I am proud of you. And of me, your coach.',
        'Hear ye, hear ye! A new level has been reached!',
        'Your crown just got shinier. Mine is still shinier.',
        'Level up! This calls for a mane flip.',
        'Higher and higher! Do not forget who taught you.'
      ],
      welcome: [
        'Welcome to {APP}! I am {MASCOT}. Yes, THE {MASCOT}.',
        'Enter, friend! The party palace is open!',
        'Hello! I crowned myself. Do not ask who let me.',
        'Pick a game, any game. They are all fit for a king.',
        'Welcome! Shoes off, crowns on, music up!',
        'Ah, a visitor! Quick, everyone look fabulous!',
        'You are just in time. The party never ends here!'
      ],
      idle: [
        'Is it me, or is this mane extra glossy today?',
        'The disco ball is spinning. Are you?',
        'I am waiting. Majestically. But still waiting.',
        'Tap a game! My crown is getting dusty.',
        'Practising my royal wave. Nailed it.',
        'Psst. The prize chest. It looks lonely.',
        'Mirror, mirror... never mind, I know the answer.',
        'Fun fact: I invented fun. Allegedly.'
      ]
    },

    /** Random line from a category, with {APP} and {MASCOT} filled in. */
    say: function (category) {
      var list = BRAND.lines[category] || BRAND.lines.idle;
      var line = list[Math.floor(Math.random() * list.length)];
      return line.replace(/\{APP\}/g, BRAND.APP_NAME).replace(/\{MASCOT\}/g, BRAND.MASCOT_NAME);
    }
  };

  window.BRAND = BRAND;
})();
