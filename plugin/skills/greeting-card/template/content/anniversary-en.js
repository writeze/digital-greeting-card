// English Anniversary Demo: fictional couple Maya & Rowan celebrating one year together.
// Replace names, story lines, date, and photos to make it your own, or preview with ?lang=en / ?book=anniversary-en.

export default {
  kind: 'anniversary',
  lang: 'en',
  theme: 'christmas',

  people: { to: 'Maya', from: 'Rowan', code: 'MAYA' }, // Reader, sender, and the spelling on the barcode. The studio looks these up when it changes names, so keep them in step

  meta: { title: 'For Maya · Year One', description: 'An interactive 3D pop-up greeting card' },

  cover: {
    script: 'Happy Anniversary',
    name: 'For Maya',
    vol: 'VOL. 1  ·  365 DAYS',
    window: ['wisher', 'presenter'],
  },
  bookName: 'A Little Book for Maya',
  barcode: 'MAYA · DAY 365 · VOL.1',

  assets: {
    // handFont: 'fonts/hand.woff2', // Optional handwriting font (e.g. LXGW WenKai, OFL). Put the file there, then uncomment this line
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: {
      stand: 'assets/characters/girl/stand.webp',
      wish: 'assets/characters/girl/wish.webp',
      happy: 'assets/characters/girl/happy.webp',
      wave: 'assets/characters/girl/wave.webp',
    },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: 'A Little Book for Maya', hint: 'Click cover to open' },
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
      title: 'One Year\nTogether.',
      lead: 'Last Christmas Eve outside the corner shop,\nyou shared half a warm roasted chestnut bag.',
      how: 'Tap any page to turn it.\nEvery pop-up can be poked.\nDrag the desk to tilt the book.',
      note: 'Take your\ntime.',
      phone: {
        date: '12-24',
        mark: 'Day One',
        time: '9:41',
        title: 'December 24',
        meta: 'The red circle on our calendar started here.',
      },
    },
    screen: {
      sub: 'LATE NIGHT TEXTS', count: ['4', 'msgs'],
      big: 'Six months apart,\ntalking past midnight.',
      small: 'Once I typed "hot coco" as "hot loco".',
      cta: 'Tap the screen →',
      bubbles: ['Typo!', 'Hot cocoa*', 'Hot loco lol'],
      who: 'Rowan',
      chat: [['Made it home', 0.9, 'l'], ['Got hot loco', 1.9, 'l'], ['Hot what??', 2.9, 'r'], ['Still laughing', 3.8, 'r']],
      beat: 'HOT LOCO',
      stamp: 'MADE UP',
    },
    laugh: {
      sub: 'ONLY WE GET IT', count: ['5', 'ha'],
      cta: 'Hold to hear that night →',
      small: 'Saying "hot loco" still ends any argument.',
      counter: { one: (n) => `Laughed ${n}x.`, ten: 'Okay, catch your breath', twenty: 'Cocoa is cold now!' },
    },
    photo: {
      title: 'First Photo', sub: 'NEW YEAR EVE', count: ['1', 'shot'],
      specs: [['DATE', 'Dec 31, last winter'], ['PLACE', 'South Station Gate'], ['WEATHER', 'Light snow, 3 below'], ['HOLDING', 'Two paper cups'], ['CAMERA', 'A kind passerby'], ['RESULT', 'Blurry, still favorite']],
      stamp: 'KEEP IT',
      caption: 'Fresh snow crunching outside the gate.',
      lightbox: { title: 'New Year Eve · Station Gate', meta: 'Four hours on the train to meet you. Shot by a friendly stranger.' },
    },
    launch: {
      sub: 'YEAR ONE KEYNOTE', count: ['1', 'host'],
      big: 'DAY\n365',
      left: 'Drag the water droplets across the page.',
      right: 'Tap the presenter for the next slide.',
      slides: [
        ['Hello there.', 'Welcome to Year One'],
        ['Just one topic.', ''],
        ['365 Days Together', 'Started with warm cocoa'],
        ['11 Weekend Trips', '46 hours on the train'],
        ['3 Tiny Arguments', 'Fixed by one typo'],
        ['Only two.', 'Just us in this story'],
        ['Happy Anniversary.', 'Less train time next year'],
      ],
    },
    wish: {
      sub: 'YEAR ONE CANDLES', count: ['8', 'lit'],
      big: 'Blow them out',
      wished: 'Same city next winter,\nno more train tickets.',
    },
    finale: {
      kicker: 'One more thing.',
      big: 'Happy Year One,\nMaya.',
      small: 'Two hot cocoas this winter.',
      tune: 'anniversary',
    },
    end: { big: 'To be continued.', small: 'More pages next year.' },
    back: { text: 'Made by Rowan for Maya\nDay 365 together' },
  },

  clawd: {
    0: ['Open it up!', 'Look at the cover', 'Tap me to help'],
    1: ['I am Clawd.', 'Check the sticky note', 'All from one warm cup'],
    2: ['Tap the monitor', 'Third bubble clicks', 'Best typo ever'],
    3: ['Hold the face!', '20 laughs unlocks text', 'Still funny a year later'],
    4: ['Tap photo to zoom', 'A bit blurry, very sweet', 'Real stats inside'],
    5: ['Tap for next slide', 'Drag the droplets', 'Watch slide six spin'],
    6: ['Hold cake to blow', 'Or use your mic', 'Keep the wish secret'],
    7: ['Pop the balloons!', 'Tap the gift box', 'Two cups this winter'],
    8: ['End of Vol. 1', 'See you next year'],
    held: 'Whoa—', blown: 'I heard nothing.', pop: 'Jump scare!', back: 'I am back.',
    drop: ['Chilly.', 'So smooth.', 'One more.'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
