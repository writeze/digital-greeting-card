// 圣诞演示：虚构的一对楼上楼下邻居。书是做给「阿桃」的，送卡的人没写名字，工坊里填了才会出现。
// 故事：去年平安夜电梯坏了，两个不认识的人被困了四十分钟，分着吃了阿桃买的苹果；后来他们管那部电梯叫「圣诞小屋」。
//
// 怎么改成你们的：和 anniversary.js 一样，那边每项后面都写了字数和「可换成」；网址加 ?slots 看每段字对应哪一项。

export default {
  kind: 'christmas',
  theme: 'christmas',

  stickerPack: 'christmas',
  people: { to: '阿桃', from: '', code: 'ATAO' },

  meta: { title: '给阿桃 · 圣诞快乐', description: '一本翻开会立起来的圣诞小书' },

  cover: {
    script: 'Merry Christmas',
    name: '给阿桃',
    vol: 'VOL. 1  ·  DEC 25',
    window: ['wisher', 'presenter'],
  },
  bookName: '做给阿桃的小书',
  barcode: 'ATAO · XMAS · VOL.1',

  assets: {
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: '做给阿桃的小书', hint: '点封面打开' },
    { no: '目录', title: '给你做的一本小书', hint: '点手机，看是哪天' },
    { no: 'NO.1', title: '电梯里', hint: '开着声音点屏幕' },
    { no: 'NO.2', title: '笑点', hint: '按住笑脸来回挠' },
    { no: 'NO.3', title: '圣诞集市', hint: '点照片看大图' },
    { no: 'NO.4', title: '年终总结', hint: '点主讲人翻下一张' },
    { no: 'NO.5', title: '许个愿', hint: '按住蛋糕吹，对着麦克风也行' },
    { no: 'NO.6', title: 'One more thing.', hint: '礼物先拆，气球随便扎' },
    { no: '封底', title: '第一册', hint: '往左翻回去' },
  ],

  pages: {
    intro: {
      title: '阿桃，\n圣诞快乐。',
      lead: '去年平安夜，电梯停在五楼半。\n你分了我半个苹果。',
      how: '点页面就翻页。\n立起来的东西都能戳。\n拖空白的地方，书会跟着转。',
      note: '今年走\n楼梯',
      phone: {
        date: '12-25',
        mark: '圣诞节',
        time: '20:12',
        title: '12 月 25 日',
        meta: '去年这时候，我们刚从电梯里出来。',
      },
    },
    screen: {
      sub: '五楼半的四十分钟', count: ['4', '条'],
      big: '电梯坏了，\n信号只有一格。',
      small: '你给物业发消息，每句都打错字。',
      cta: '点屏幕看看 →',
      bubbles: ['在五楼半', '苹果分你', '物业睡了吗'],
      who: '物业',
      chat: [['电梯停了', 0.9, 'r'], ['在几楼', 1.9, 'l'], ['五楼半', 2.9, 'r'], ['哪来的半', 3.8, 'l']],
      beat: '五楼半见',
      stamp: '已经修好',
    },
    laugh: {
      sub: '只有我俩懂', count: ['5', '个哈'],
      cta: '按住，听那晚的笑声 →',
      small: '后来进电梯，先说一句圣诞快乐。',
      counter: { one: (n) => `笑了 ${n} 声。`, ten: '电梯都听见了', twenty: '楼上来敲门了' },
    },
    photo: {
      title: '圣诞集市', sub: '出电梯以后', count: ['1', '张'],
      specs: [['时间', '去年 12 月 24 日'], ['地点', '街口的集市'], ['原因', '庆祝脱困'], ['手里', '两杯热可可'], ['拍的人', '卖栗子的阿姨'], ['结果', '笑得有点傻']],
      stamp: '成功脱困',
      caption: '出来第一件事，去喝热的。',
      lightbox: { title: '平安夜 · 街口集市', meta: '被困四十分钟之后，我们决定去把热可可喝了。' },
    },
    launch: {
      sub: '楼下住户代表', count: ['1', '位'],
      big: 'DEC\n25',
      left: '拖一拖水珠，看它们滑下去。',
      right: '点主讲人，翻下一张。',
      slides: [['大家好。', '我是楼下邻居'], ['只讲一件事。', ''], ['认识一年了', '从一部坏电梯开始'], ['借过 6 次酱油', '还了 4 次'], ['一起走楼梯 31 回', '电梯又坏了两次'], ['Only one.', '这样的邻居就一个'], ['圣诞快乐。', '今年苹果我来买']],
    },
    wish: {
      sub: '圣诞蜡烛', count: ['8', '根'],
      big: '吹蜡烛许愿',
      wished: '新的一年，\n电梯再也别坏。',
    },
    finale: {
      kicker: 'One more thing.',
      big: '圣诞快乐，\n阿桃。',
      small: '苹果放在你门口了。',
      tune: 'christmas',
    },
    end: { big: '明年见，', small: '还是五楼半。' },
    back: { text: '做给阿桃\n平安夜的五楼半' },
  },

  clawd: {
    0: ['圣诞快乐！', '翻开看看吧', '点我，我帮你翻'],
    1: ['我是 Clawd。', '便利贴别漏了', '今年走楼梯'],
    2: ['点一下屏幕', '哪来的五楼半', '第三个气泡能点'],
    3: ['按住笑脸别松手', '笑满二十声有字', '邻居都听见了'],
    4: ['点照片看大图', '热可可很好喝', '表格是认真填的'],
    5: ['点主讲人翻页', '水珠可以拖', '第六张会转圈'],
    6: ['按住蛋糕吹', '对着麦克风吹也行', '愿望别说出来'],
    7: ['气球能戳破', '点礼盒有彩纸', '门口有苹果'],
    8: ['这本就到这里', '明年圣诞再来'],
    held: '哎——', blown: '我什么都没听见。', pop: '吓我一跳。', back: '我回来了。',
    drop: ['凉的。', '滑溜溜的。', '再来一颗。'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
