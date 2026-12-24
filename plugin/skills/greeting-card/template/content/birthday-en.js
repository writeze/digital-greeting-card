// Birthday demo in English. Nora and Ellis are fictional old friends; Ellis made the book.
// Story: the bakery once wrote "Norma" on the birthday cake. Nobody noticed until the candles were lit, and the name stuck.
//
// To make it yours: the length hints for every field are in docs/en/fields.md. Add ?slots to the address to see which field is which.

export default {
  kind: 'birthday',
  lang: 'en',
  theme: 'summer',

  stickerPack: 'birthday',
  people: { to: 'Nora', from: 'Ellis', code: 'NORA' },

  meta: { title: 'For Nora · Happy Birthday', description: 'A 3D pop-up birthday book' },

  cover: {
    script: 'Happy Birthday',
    name: 'For Nora',
    vol: 'VOL. 1  ·  9 YEARS',
    window: ['wisher'],
  },
  bookName: 'A Little Book for Nora',
  barcode: 'NORA · 9 YEARS · VOL.1',

  assets: {
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: 'A Little Book for Nora', hint: 'Click cover to open' },
    { no: 'CONTENTS', title: 'A Little Book for You', hint: 'Tap the phone to view the date' },
    { no: 'NO.1', title: 'On Screen', hint: 'Turn sound on and tap the screen' },
    { no: 'NO.2', title: 'Inside Joke', hint: 'Hold and tickle the laughing face' },
    { no: 'NO.3', title: 'First Photo', hint: 'Tap the photo to zoom in' },
    { no: 'NO.4', title: 'The Keynote', hint: 'Tap the speaker for the next slide' },
    { no: 'NO.5', title: 'Make a Wish', hint: 'Hold the cake or blow into the mic' },
    { no: 'NO.6', title: 'One more thing.', hint: 'Open the gift and pop the balloons' },
    { no: 'END', title: 'Volume One', hint: 'Flip left to read again' },
  ],

  pages: {
    intro: {
      title: 'Nora, today\nis your day.',
      lead: 'Nine years of friendship, two time zones.\nI could not be there, so I made this.',
      how: 'Tap any page to turn it.\nEvery pop-up can be poked.\nDrag the desk to tilt the book.',
      note: 'Not\nNorma.',
      phone: {
        date: '08-14',
        mark: 'Nora Day',
        time: '12:00',
        title: 'August 14',
        meta: 'Circled in red so I never call a day late again.',
      },
    },
    screen: {
      sub: 'THE CAKE INCIDENT', count: ['4', 'msgs'],
      big: 'One letter off,\nnine years ago.',
      small: 'The bakery wrote "Norma". It stuck.',
      cta: 'Tap the screen →',
      bubbles: ['Who is Norma?', 'Too late', 'Light it!'],
      who: 'Ellis',
      chat: [['Got the cake', 0.9, 'l'], ['Is it cute?', 1.9, 'r'], ['Very. Um.', 2.9, 'l'], ['Um what??', 3.8, 'r']],
      beat: 'HI NORMA',
      stamp: 'SO CLOSE',
    },
    laugh: {
      sub: 'ONLY WE GET IT', count: ['5', 'ha'],
      cta: 'Hold to hear us laugh →',
      small: 'You still sign my cards as Norma.',
      counter: { one: (n) => `Laughed ${n}x.`, ten: 'Okay, breathe', twenty: 'Norma would be proud!' },
    },
    photo: {
      title: 'First Photo', sub: 'WINTER MARKET', count: ['1', 'shot'],
      specs: [['DATE', 'Our first winter'], ['PLACE', 'The old market street'], ['WEATHER', 'Snow in our shoes'], ['HOLDING', 'Nothing. Hands frozen'], ['CAMERA', 'A nice stranger'], ['RESULT', 'Eyes open, finally']],
      stamp: 'KEEP IT',
      caption: 'Eleven tries, one good one.',
      lightbox: { title: 'Winter market · first photo', meta: 'Take eleven. In the other ten, one of us is blinking.' },
    },
    launch: {
      sub: 'BIRTHDAY KEYNOTE', count: ['1', 'host'],
      big: 'AGE\n+1',
      left: 'Drag the water droplets across the page.',
      right: 'Tap the presenter for the next slide.',
      slides: [['Hello there.', 'Welcome to Nora Day'], ['Just one topic.', ''], ['Nora is a year older', 'And exactly as funny'], ['2 visits this year', 'Aiming for 3'], ['31,000 messages', 'Half of them are cats'], ['Only one.', 'There is just one Nora'], ['Happy Birthday.', 'Cake is on me']],
    },
    wish: {
      sub: 'BIRTHDAY CANDLES', count: ['8', 'lit'],
      big: 'Blow them out',
      wished: 'More sleep, more trips,\nand the right name.',
    },
    finale: {
      kicker: 'One more thing.',
      big: 'Happy Birthday,\nNora.',
      small: 'I checked the spelling twice.',
      tune: 'birthday',
    },
    end: { big: 'See you soon.', small: 'I will bring the cake.' },
    back: { text: 'Made by Ellis for Nora\nNine years and counting' },
  },

  clawd: {
    0: ['It is Nora Day!', 'Open it up', 'Tap me to help'],
    1: ['I am Clawd.', 'Check the sticky note', 'Not Norma, got it'],
    2: ['Tap the monitor', 'Third bubble clicks', 'Who is Norma?'],
    3: ['Hold the face!', '20 laughs unlocks text', 'Still funny'],
    4: ['Tap photo to zoom', 'Take eleven', 'Real stats inside'],
    5: ['Tap for next slide', 'Drag the droplets', 'Watch slide six spin'],
    6: ['Hold cake to blow', 'Or use your mic', 'Keep the wish secret'],
    7: ['Pop the balloons!', 'Tap the gift box', 'Spelled it right'],
    8: ['End of Vol. 1', 'See you next birthday'],
    held: 'Whoa—', blown: 'I heard nothing.', pop: 'Jump scare!', back: 'I am back.',
    drop: ['Chilly.', 'So smooth.', 'One more.'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
