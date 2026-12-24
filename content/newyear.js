// 新年演示：虚构的一家人。在外地工作的小雨做给爸妈的，弟弟小川也帮了忙。
// 故事：姐弟俩小时候每年年三十都去老街买糖画；去年没抢到票，在视频里吃的年夜饭，今年票买好了。
// 日历上圈的是春节，每年日子不一样，按 lunar.js 里的表自动换成下一个。
//
// 怎么改成你们的：和 anniversary.js 一样，那边每项后面都写了字数和「可换成」；网址加 ?slots 看每段字对应哪一项。
import { nextSpringFestival, zhDate } from './lunar.js';

const DAY = nextSpringFestival();

export default {
  kind: 'newyear',
  theme: 'newyear',

  stickerPack: 'newyear',
  people: { to: '爸妈', from: '小雨', code: 'FAMILY' },

  meta: { title: '给爸妈 · 新年快乐', description: '一本翻开会立起来的新年小书' },

  cover: {
    script: 'Happy New Year',
    name: '给爸妈',
    vol: 'VOL. 1  ·  回家过年',
    window: ['wisher', 'presenter'],
  },
  bookName: '小雨做给爸妈的小书',
  barcode: 'FAMILY · NEW YEAR · VOL.1',

  assets: {
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: '小雨做给爸妈的小书', hint: '点封面打开' },
    { no: '目录', title: '给你们做的小书', hint: '点手机，看是哪天' },
    { no: 'NO.1', title: '视频里', hint: '开着声音点屏幕' },
    { no: 'NO.2', title: '笑点', hint: '按住笑脸来回挠' },
    { no: 'NO.3', title: '小时候', hint: '点照片看大图' },
    { no: 'NO.4', title: '家庭年会', hint: '点主讲人翻下一张' },
    { no: 'NO.5', title: '许个愿', hint: '按住蛋糕吹，对着麦克风也行' },
    { no: 'NO.6', title: 'One more thing.', hint: '礼物先拆，气球随便扎' },
    { no: '封底', title: '第一册', hint: '往左翻回去' },
  ],

  pages: {
    intro: {
      title: '爸，妈，\n过年好。',
      lead: '去年没抢到票，年夜饭在视频里吃的。\n今年的票，已经买好了。',
      how: '点页面就翻页。\n立起来的东西都能戳。\n拖空白的地方，书会跟着转。',
      note: '饺子\n等我包',
      phone: {
        date: DAY,
        mark: '春节',
        time: '00:00',
        title: zhDate(DAY),
        meta: '票买的是前两天的，赶得上贴春联。',
      },
    },
    screen: {
      sub: '视频里的年夜饭', count: ['4', '条'],
      big: '去年除夕，\n信号卡了三回。',
      small: '妈把手机靠在鱼盘子上，拍了一晚天花板。',
      cta: '点屏幕看看 →',
      bubbles: ['妈，拿反了', '看见鱼没', '只看见灯'],
      who: '妈',
      chat: [['吃了没', 0.9, 'l'], ['吃了', 1.9, 'r'], ['吃的啥', 2.9, 'l'], ['泡面', 3.8, 'r']],
      beat: '妈拿反了',
      stamp: '今年回家',
    },
    laugh: {
      sub: '咱家的老梗', count: ['5', '个哈'],
      cta: '按住，听听咱家的笑声 →',
      small: '现在一开视频，全家先对着灯打招呼。',
      counter: { one: (n) => `笑了 ${n} 声。`, ten: '爸笑得最大声', twenty: '汤要溢出来了' },
    },
    photo: {
      title: '小时候', sub: '年三十的老街', count: ['1', '张'],
      specs: [['时间', '很多年前的除夕'], ['地点', '老街口'], ['人物', '我和小川'], ['手里', '刚买的糖画'], ['拍的人', '爸'], ['后来', '糖画掉雪里了']],
      stamp: '全家之宝',
      caption: '小川哭了一路，妈又给买了一个。',
      lightbox: { title: '年三十 · 老街口', meta: '爸拍的。拍完不到一分钟，糖画就掉了。' },
    },
    launch: {
      sub: '全家都到齐', count: ['1', '位'],
      big: 'HOME\nSOON',
      left: '拖一拖水珠，看它们滑下去。',
      right: '点主讲人，翻下一张。',
      slides: [['各位家人好。', '年会现在开始'], ['只讲一件事。', ''], ['今年回家过年', '高铁 6 小时 12 分'], ['打了 214 个视频', '妈接了 213 个'], ['剩下那个', '她在跳广场舞'], ['Only home.', '哪里都没有家好'], ['新年快乐。', '红包今年我来发']],
    },
    wish: {
      sub: '新年愿望', count: ['8', '根'],
      big: '一起许个愿',
      wished: '爸少抽烟，妈少操心，\n年年都能回家。',
    },
    finale: {
      kicker: 'One more thing.',
      big: '新年快乐，\n爸妈。',
      small: '买了你们爱吃的，别再买了。',
      tune: 'newyear',
    },
    end: { big: '家里见，', small: '记得给我留灯。' },
    back: { text: '小雨和小川做给爸妈\n今年回家过年' },
  },

  clawd: {
    0: ['过年好！', '翻开看看吧', '点我，我帮你翻'],
    1: ['我是 Clawd。', '便利贴别漏了', '饺子留几个'],
    2: ['点一下屏幕', '手机又拿反了', '第三个气泡能点'],
    3: ['按住笑脸别松手', '笑满二十声有字', '汤要溢出来了'],
    4: ['点照片看大图', '糖画真的掉了', '表格是认真填的'],
    5: ['点主讲人翻页', '水珠可以拖', '第六张会转圈'],
    6: ['按住蛋糕吹', '对着麦克风吹也行', '愿望别说出来'],
    7: ['气球能戳破', '点礼盒有彩纸', '红包在后面'],
    8: ['这本就到这里', '明年再来一本'],
    held: '哎——', blown: '我什么都没听见。', pop: '吓我一跳。', back: '我回来了。',
    drop: ['凉的。', '滑溜溜的。', '再来一颗。'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
