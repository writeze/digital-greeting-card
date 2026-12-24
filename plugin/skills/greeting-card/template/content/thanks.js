// 感谢演示：虚构的师生。学生小南做给周老师的，送老师、同事、家人、帮过忙的朋友都能照着改。
// 故事：高三那年小南数学总不及格，周老师每天晚自习后多留二十分钟；后来小南考上了，和同学冬天一起回去看她。
//
// 怎么改成你们的：和 anniversary.js 一样，那边每项后面都写了字数和「可换成」；网址加 ?slots 看每段字对应哪一项。

export default {
  kind: 'thanks',
  theme: 'autumn',

  stickerPack: 'cute',
  people: { to: '周老师', from: '小南', code: 'MS ZHOU' },

  meta: { title: '给周老师 · 谢谢您', description: '一本翻开会立起来的感谢小书' },

  cover: {
    script: 'Thank You',
    name: '给周老师',
    vol: 'VOL. 1  ·  第四排靠窗',
    window: ['wisher', 'presenter'],
  },
  bookName: '小南做给周老师的小书',
  barcode: 'MS ZHOU · THANKS · VOL.1',

  assets: {
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: '小南做给周老师的小书', hint: '点封面打开' },
    { no: '目录', title: '给您做的一本小书', hint: '点手机，看是哪天' },
    { no: 'NO.1', title: '二十分钟', hint: '开着声音点屏幕' },
    { no: 'NO.2', title: '笑点', hint: '按住笑脸来回挠' },
    { no: 'NO.3', title: '回去看您', hint: '点照片看大图' },
    { no: 'NO.4', title: '补课汇报', hint: '点主讲人翻下一张' },
    { no: 'NO.5', title: '许个愿', hint: '按住蛋糕吹，对着麦克风也行' },
    { no: 'NO.6', title: 'One more thing.', hint: '礼物先拆，气球随便扎' },
    { no: '封底', title: '第一册', hint: '往左翻回去' },
  ],

  pages: {
    intro: {
      title: '周老师，\n谢谢您。',
      lead: '高三那年，我坐第四排靠窗。\n数学考过 37 分，您没告诉我妈。',
      how: '点页面就翻页。\n立起来的东西都能戳。\n拖空白的地方，书会跟着转。',
      note: '别再\n改卷子了',
      phone: {
        date: '09-10',
        mark: '教师节',
        time: '21:50',
        title: '9 月 10 日',
        meta: '晚自习九点半下课，您总是九点五十才走。',
      },
    },
    screen: {
      sub: '晚自习之后', count: ['20', '分钟'],
      big: '大家都走了，\n您还在讲。',
      small: '灯关了一半，黑板上只剩最后一道题。',
      cta: '点屏幕看看 →',
      bubbles: ['懂了吗', '懂了！', '那你讲一遍'],
      who: '周老师',
      chat: [['到家没', 0.9, 'l'], ['到了', 1.9, 'r'], ['最后一题', 2.9, 'l'], ['算出来了！', 3.8, 'r']],
      beat: '再讲一遍',
      stamp: '全部做对',
    },
    laugh: {
      sub: '我们班的老梗', count: ['5', '个哈'],
      cta: '按住，听听三班的笑声 →',
      small: '您说「我只讲两分钟」，全班都看表。',
      counter: { one: (n) => `笑了 ${n} 声。`, ten: '下课铃都响了', twenty: '隔壁班来投诉了' },
    },
    photo: {
      title: '回去看您', sub: '第一个寒假', count: ['1', '张'],
      specs: [['时间', '上大学第一年'], ['地点', '校门外老街'], ['人物', '我和课代表'], ['带了', '您爱吃的栗子'], ['拍的人', '您'], ['您说', '都长高了']],
      stamp: '及格万岁',
      caption: '栗子是热的，您非要再请我们吃面。',
      lightbox: { title: '第一个寒假 · 老街', meta: '这张是您拍的，所以您不在里面。下次换我来拍。' },
    },
    launch: {
      sub: '学生代表小南', count: ['1', '位'],
      big: '37 →\n118',
      left: '拖一拖水珠，看它们滑下去。',
      right: '点主讲人，翻下一张。',
      slides: [['周老师好。', '小南来交作业'], ['只讲一件事。', ''], ['37 分到 118 分', '中间差一个您'], ['多留了 146 晚', '每晚二十分钟'], ['粉笔用掉 60 盒', '您说没数过，我数了'], ['Only you.', '只有您没放弃过'], ['谢谢您。', '这次没有错别字']],
    },
    wish: {
      sub: '给您的蛋糕', count: ['8', '根'],
      big: '您来许个愿',
      wished: '少熬夜，嗓子别哑，\n每届学生都听话。',
    },
    finale: {
      kicker: 'One more thing.',
      big: '谢谢您，\n周老师。',
      small: '放假我就回去看您。',
      tune: 'anniversary',
    },
    end: { big: '下次见面，', small: '换我请您吃面。' },
    back: { text: '小南做给周老师\n第四排靠窗' },
  },

  clawd: {
    0: ['谢谢您！', '翻开看看吧', '点我，我帮您翻'],
    1: ['我是 Clawd。', '便利贴别漏了', '第四排靠窗'],
    2: ['点一下屏幕', '懂了就讲一遍', '第三个气泡能点'],
    3: ['按住笑脸别松手', '笑满二十声有字', '只笑两分钟'],
    4: ['点照片看大图', '栗子很甜', '表格是认真填的'],
    5: ['点主讲人翻页', '水珠可以拖', '第六张会转圈'],
    6: ['按住蛋糕吹', '对着麦克风吹也行', '愿望别说出来'],
    7: ['气球能戳破', '点礼盒有彩纸', '老师辛苦了'],
    8: ['这本就到这里', '有空再翻翻'],
    held: '哎——', blown: '我什么都没听见。', pop: '吓我一跳。', back: '我回来了。',
    drop: ['凉的。', '滑溜溜的。', '再来一颗。'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
