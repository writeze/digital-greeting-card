// Christmas demo in English. June and Theo are fictional cousins; Theo made the book.
// Story: last Christmas Eve the power went out for six hours, so the whole family played cards by candlelight and June won every round.
//
// To make it yours: the length hints for every field are in docs/en/fields.md. Add ?slots to the address to see which field is which.

export default {
  kind: 'christmas',
  lang: 'en',
  theme: 'christmas',

  stickerPack: 'christmas',
  people: { to: 'June', from: 'Theo', code: 'JUNE' },

  meta: { title: 'For June · Merry Christmas', description: 'A 3D pop-up Christmas book' },

  cover: {
    script: 'Merry Christmas',
    name: 'For June',
    vol: 'VOL. 1  ·  DEC 25',
    window: ['wisher', 'presenter'],
  },
  bookName: 'A Little Book for June',
  barcode: 'JUNE · XMAS · VOL.1',

  assets: {
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: 'A Little Book for June', hint: 'Click cover to open' },
    { no: 'CONTENTS', title: 'A Little Book for You', hint: 'Tap the phone to view the date' },
    { no: 'NO.1', title: 'Lights Out', hint: 'Turn sound on and tap the screen' },
    { no: 'NO.2', title: 'Inside Joke', hint: 'Hold and tickle the laughing face' },
    { no: 'NO.3', title: 'The Market', hint: 'Tap the photo to zoom in' },
    { no: 'NO.4', title: 'Year in Review', hint: 'Tap the speaker for the next slide' },
    { no: 'NO.5', title: 'Make a Wish', hint: 'Hold the cake or blow into the mic' },
    { no: 'NO.6', title: 'One more thing.', hint: 'Open the gift and pop the balloons' },
    { no: 'END', title: 'Volume One', hint: 'Flip left to read again' },
  ],

  pages: {
    intro: {
      title: 'June, it is\nChristmas.',
      lead: 'Last Christmas Eve the lights went out,\nand you beat us all at cards.',
      how: 'Tap any page to turn it.\nEvery pop-up can be poked.\nDrag the desk to tilt the book.',
      note: 'Bring\ncandles.',
      phone: {
        date: '12-25',
        mark: 'Christmas',
        time: '18:04',
        title: 'December 25',
        meta: 'The power came back at midnight. Nobody wanted it to.',
      },
    },
    screen: {
      sub: 'SIX HOURS DARK', count: ['4', 'msgs'],
      big: 'No lights, no wifi,\nbest one yet.',
      small: 'You found the candles in four minutes.',
      cta: 'Tap the screen →',
      bubbles: ['Got a match?', 'Not the oven!', 'One more round'],
      who: 'Theo',
      chat: [['Lights out?', 0.9, 'l'], ['Whole street', 1.9, 'r'], ['Got cards?', 2.9, 'l'], ['Always.', 3.8, 'r']],
      beat: 'NO POWER',
      stamp: 'ALL WARM',
    },
    laugh: {
      sub: 'ONLY WE GET IT', count: ['5', 'ha'],
      cta: 'Hold to hear that night →',
      small: 'Grandpa still blames the toaster.',
      counter: { one: (n) => `Laughed ${n}x.`, ten: 'Mind the candles', twenty: 'The toaster is innocent!' },
    },
    photo: {
      title: 'The Market', sub: 'CHRISTMAS EVE', count: ['1', 'shot'],
      specs: [['DATE', 'Last December 24'], ['PLACE', 'The market street'], ['TIME', 'An hour before dark'], ['HOLDING', 'Too many cookies'], ['CAMERA', 'Aunt Bea'], ['RESULT', 'Framed on her wall']],
      stamp: 'KEEP IT',
      caption: 'An hour later the whole street went dark.',
      lightbox: { title: 'Christmas Eve · market street', meta: 'Aunt Bea took this one hour before the lights went out.' },
    },
    launch: {
      sub: 'FAMILY EDITION', count: ['1', 'host'],
      big: 'DEC\n25',
      left: 'Drag the water droplets across the page.',
      right: 'Tap the presenter for the next slide.',
      slides: [['Hello, family.', 'Welcome to the review'], ['Just one topic.', ''], ['June won 14 rounds', 'Out of 14'], ['6 hours, no power', 'Best evening of the year'], ['3 pies, 1 survivor', 'We do not discuss it'], ['Only once a year.', 'Everyone in one room'], ['Merry Christmas.', 'I want a rematch']],
    },
    wish: {
      sub: 'CHRISTMAS CANDLES', count: ['8', 'lit'],
      big: 'Blow them out',
      wished: 'Everyone home again,\nlights optional.',
    },
    finale: {
      kicker: 'One more thing.',
      big: 'Merry Christmas,\nJune.',
      small: 'I have been practising.',
      tune: 'silentnight',
    },
    end: { big: 'See you at dinner.', small: 'Bring the cards.' },
    back: { text: 'Made by Theo for June\nThe year the lights went out' },
  },

  clawd: {
    0: ['Merry Christmas!', 'Open it up', 'Tap me to help'],
    1: ['I am Clawd.', 'Check the sticky note', 'I brought a candle'],
    2: ['Tap the monitor', 'Third bubble clicks', 'Not the oven!'],
    3: ['Hold the face!', '20 laughs unlocks text', 'Poor toaster'],
    4: ['Tap photo to zoom', 'So many cookies', 'Real stats inside'],
    5: ['Tap for next slide', 'Drag the droplets', 'Watch slide six spin'],
    6: ['Hold cake to blow', 'Or use your mic', 'Keep the wish secret'],
    7: ['Pop the balloons!', 'Tap the gift box', 'Rematch time'],
    8: ['End of Vol. 1', 'See you next Christmas'],
    held: 'Whoa—', blown: 'I heard nothing.', pop: 'Jump scare!', back: 'I am back.',
    drop: ['Chilly.', 'So smooth.', 'One more.'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
