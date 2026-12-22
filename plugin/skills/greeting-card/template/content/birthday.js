// 生日演示：虚构的一对老朋友「小禾」和「阿舟」，大学同寝四年，毕业后在两个城市，认识第七年。书是阿舟做给小禾的。
// 故事：有一回阿舟熬夜到三点，顺手给小禾发了「早安」，结果小禾也没睡，后来谁熬夜另一个就发早安；
// 前年冬天小禾出差去阿舟那边，两人约了一家面馆，到了才发现提前关门，只好在便利店吃关东煮，在面馆门口拍了第一张正经合照。
//
// 怎么改成你们的：和 anniversary.js 一样，每项后面的「可换成」是现成的替换写法；开发时网址加 ?book=birthday 看这一套，加 ?slots 看每段字对应哪一项。

export default {
  kind: 'birthday',

  // 整本书的样子。可换成：'christmas' / 'winter' / 'spring' / 'summer' / 'autumn' / 'travel'
  theme: 'travel',

  people: { to: '小禾', from: '阿舟', code: 'XIAOHE' }, // 收卡的人、送卡的人、条形码里的拼写。工坊换名字时按这里找，改了名字这里也要改

  meta: { title: '给小禾 · 生日快乐', description: '一本翻开会立起来的小书' },

  cover: {
    script: 'Happy Birthday', // 可换成：'Happy Anniversary' / 'Happy New Year' / 'Congratulations'
    name: '给小禾',
    vol: 'VOL. 1  ·  2026',
    window: ['wisher'], // 圆窗里是寿星。可换成：['wisher', 'presenter'] 两个人 / 'photo' 合照
  },
  bookName: '阿舟做给小禾的小书',
  barcode: 'XIAOHE · 7 YEARS · VOL.1',

  assets: {
    // handFont: 'fonts/hand.woff2', // 可选手写体：下载霞鹜文楷（OFL）转成 WOFF2 放到这个路径，再去掉这一行开头的 //
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp', // 发布会主讲人（默认是通用纸偶男生，可换成自己的立绘）
    // 许愿页的寿星（默认是通用纸偶女生）：平时 / 吹蜡烛时闭眼 / 吹灭后笑 / 被点到时挥手
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
    // phone: 'assets/my/phone.png', // 可选：自己手机的截图（横屏，约 5:3）。写了就显示在折叠屏手机上，点开放大的也是它
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: '阿舟做给小禾的小书', hint: '点封面打开' },
    { no: '目录', title: '给你做的一本小书', hint: '点手机，看是哪天' },
    { no: 'NO.1', title: '屏幕里', hint: '开着声音点屏幕' },
    { no: 'NO.2', title: '笑点', hint: '按住笑脸来回挠' },
    { no: 'NO.3', title: '第一张合照', hint: '点照片看大图' },
    { no: 'NO.4', title: '发布会', hint: '点主讲人翻下一张' },
    { no: 'NO.5', title: '许个愿', hint: '按住蛋糕吹，对着麦克风也行' },
    { no: 'NO.6', title: 'One more thing.', hint: '礼物先拆，气球随便扎' },
    { no: '封底', title: '第一册', hint: '往左翻回去' },
  ],

  pages: {
    intro: {
      title: '小禾，\n生日快乐。',
      lead: '认识第七年，在两个城市。\n今年没法当面过，做了这本。',
      how: '点页面就翻页。\n立起来的东西都能戳。\n拖空白的地方，书会跟着转。',
      note: '面还欠着\n记得',
      // 目录右页左下角的折叠屏手机，圈出 date 那天。点它看大图
      phone: {
        date: '12-20',
        mark: '小禾生日',
        time: '00:00',
        title: '12 月 20 日',
        meta: '零点一过，先在日历上圈出来。',
      },
    },
    screen: {
      sub: '凌晨三点的早安', count: ['4', '条'],
      big: '两个城市，\n作息总对不上。',
      small: '有一回我熬到三点，给你发了早安。',
      cta: '点屏幕看看 →',
      bubbles: ['看错时间了', '以为天亮了', '早安哈哈哈'],
      who: '阿舟',
      chat: [['早安', 0.9, 'l'], ['今天也加油', 1.9, 'l'], ['现在三点', 2.9, 'r'], ['你还没睡？', 3.8, 'r']],
      beat: '三点早安',
      stamp: '快去睡觉',
    },
    laugh: {
      sub: '七年的老梗', count: ['5', '个哈'],
      cta: '按住，听我们笑 →',
      small: '后来谁熬夜，另一个就发早安。',
      counter: { one: (n) => `笑了 ${n} 声。`, ten: '行了，别笑了', twenty: '再笑天真亮了' },
    },
    photo: {
      title: '第一张合照', sub: '面馆门口', count: ['1', '张'],
      specs: [['时间', '前年 12 月'], ['地点', '面馆门口'], ['原因', '你来出差'], ['结果', '面馆关门了'], ['天气', '下大雪'], ['后来', '吃了关东煮']],
      stamp: '没吃上面',
      caption: '面没吃上，雪倒是很大。',
      lightbox: { title: '面馆门口', meta: '你出差来我这边，那家面馆提前关门了。' },
    },
    launch: {
      sub: '生日发布会', count: ['1', '位'],
      big: 'AGE\n+1',
      left: '拖一拖水珠，看它们滑下去。',
      right: '点主讲人，翻下一张。',
      slides: [['大家好。', '今天是小禾生日'], ['只讲一件事。', ''], ['小禾又长了一岁', '认识第七年'], ['今年见了 2 次', '聊天记录 3 万多条'], ['三点早安 17 次', '大部分是我发的'], ['Only one.', '这样的朋友就一个'], ['生日快乐。', '下次见面吃面']],
    },
    wish: {
      sub: '生日蜡烛', count: ['8', '根'],
      big: '吹蜡烛许愿',
      wished: '今年早点睡，\n想去的地方都去成。',
    },
    finale: {
      kicker: 'One more thing.',
      big: '生日快乐，\n小禾。',
      small: '冬天了，记得早点睡。',
      tune: 'birthday',
    },
    end: { big: '下次见面，', small: '那碗面我请。' },
    back: { text: '阿舟做给小禾\n认识第七年' },
  },

  clawd: {
    0: ['今天是小禾生日', '翻开看看吧', '点我，我帮你翻'],
    1: ['我是 Clawd。', '便利贴别漏了', '面还欠着呢'],
    2: ['点一下屏幕', '三点发早安的人', '第三个气泡能点'],
    3: ['按住笑脸别松手', '笑满二十声有字', '今晚别熬夜了'],
    4: ['点照片看大图', '那天面馆关门了', '表格是认真填的'],
    5: ['点主讲人翻页', '水珠可以拖', '第六张会转圈'],
    6: ['按住蛋糕吹', '对着麦克风吹也行', '愿望别说出来'],
    7: ['气球能戳破', '点礼盒有彩纸', '下次记得吃面'],
    8: ['这本就到这里', '明年生日再来'],
    held: '哎——', blown: '我什么都没听见。', pop: '吓我一跳。', back: '我回来了。',
    drop: ['凉的。', '滑溜溜的。', '再来一颗。'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
