// 毕业演示：虚构的一对大学同桌「阿远」和「老唐」。书是老唐做给阿远的。
// 故事：毕业论文改了很多遍，阿远的文件名从「最终版」一直排到「最终版七」；大一冬天两人逃过一次早课，去古镇看雪。
//
// 怎么改成你们的：和 anniversary.js 一样，那边每项后面都写了字数和「可换成」；网址加 ?slots 看每段字对应哪一项。

export default {
  kind: 'graduation',
  theme: 'spring',

  stickerPack: 'spring',
  people: { to: '阿远', from: '老唐', code: 'AYUAN' },

  meta: { title: '给阿远 · 毕业快乐', description: '一本翻开会立起来的毕业小书' },

  cover: {
    script: 'Congratulations',
    name: '给阿远',
    vol: 'VOL. 1  ·  1384 DAYS',
    window: ['wisher', 'presenter'],
  },
  bookName: '老唐做给阿远的小书',
  barcode: 'AYUAN · CLASS OF 4 · VOL.1',

  assets: {
    photo: 'assets/demo/photo.jpg',
    presenter: 'assets/characters/boy.webp',
    wisher: { stand: 'assets/characters/girl/stand.webp', wish: 'assets/characters/girl/wish.webp', happy: 'assets/characters/girl/happy.webp', wave: 'assets/characters/girl/wave.webp' },
  },
  photoCrops: { polaroid: [110, 260, 980, 1020], detail: [220, 340, 760, 610] },

  spreads: [
    { no: '', title: '老唐做给阿远的小书', hint: '点封面打开' },
    { no: '目录', title: '给你做的一本小书', hint: '点手机，看是哪天' },
    { no: 'NO.1', title: '最终版', hint: '开着声音点屏幕' },
    { no: 'NO.2', title: '笑点', hint: '按住笑脸来回挠' },
    { no: 'NO.3', title: '逃课那天', hint: '点照片看大图' },
    { no: 'NO.4', title: '毕业答辩', hint: '点主讲人翻下一张' },
    { no: 'NO.5', title: '许个愿', hint: '按住蛋糕吹，对着麦克风也行' },
    { no: 'NO.6', title: 'One more thing.', hint: '礼物先拆，气球随便扎' },
    { no: '封底', title: '第一册', hint: '往左翻回去' },
  ],

  pages: {
    intro: {
      title: '阿远，\n毕业快乐。',
      lead: '四年前报到那天，你问我食堂在哪。\n我也不知道，咱俩饿到了晚上。',
      how: '点页面就翻页。\n立起来的东西都能戳。\n拖空白的地方，书会跟着转。',
      note: '食堂卡\n还有钱',
      phone: {
        date: '06-20',
        mark: '毕业典礼',
        time: '09:00',
        title: '6 月 20 日',
        meta: '典礼九点开始，你八点五十还在找学士帽。',
      },
    },
    screen: {
      sub: '论文改了七遍', count: ['7', '版'],
      big: '你说快好了，\n说了两个月。',
      small: '文件名从「最终版」一路排到「最终版七」。',
      cta: '点屏幕看看 →',
      bubbles: ['真的最后一版', '又改了', '导师回了！'],
      who: '阿远',
      chat: [['写完了吗', 0.9, 'r'], ['差一点', 1.9, 'l'], ['昨天也这样', 2.9, 'r'], ['差两点', 3.8, 'l']],
      beat: '最终版七',
      stamp: '顺利通过',
    },
    laugh: {
      sub: '宿舍的老梗', count: ['5', '个哈'],
      cta: '按住，听听宿舍的笑声 →',
      small: '后来谁拖延，都叫「差一点」。',
      counter: { one: (n) => `笑了 ${n} 声。`, ten: '宿管要上来了', twenty: '隔壁宿舍也笑了' },
    },
    photo: {
      title: '逃课那天', sub: '古镇的雪', count: ['1', '张'],
      specs: [['时间', '大一冬天'], ['地点', '坐了两小时车'], ['原因', '听说会下雪'], ['结果', '真的下了'], ['代价', '早课被点名'], ['后来', '写了八百字检讨']],
      stamp: '绝不后悔',
      caption: '检讨写了八百字，雪看了一整天。',
      lightbox: { title: '大一冬天 · 古镇', meta: '那天的早课点了名。你说值，我也觉得值。' },
    },
    launch: {
      sub: '答辩人：老唐', count: ['1', '位'],
      big: 'CLASS\nOVER',
      left: '拖一拖水珠，看它们滑下去。',
      right: '点主讲人，翻下一张。',
      slides: [['各位老师好。', '我是答辩人老唐'], ['只讲一件事。', ''], ['同桌 1384 天', '从找食堂开始'], ['论文 7 个最终版', '真正最后的是第八版'], ['借过 23 次笔记', '字太丑，没看懂'], ['Only once.', '大学只能上一回'], ['答辩结束。', '毕业快乐']],
    },
    wish: {
      sub: '散伙饭的蛋糕', count: ['8', '根'],
      big: '吹蜡烛许愿',
      wished: '去哪儿都顺顺利利，\n想吃食堂就回来。',
    },
    finale: {
      kicker: 'One more thing.',
      big: '毕业快乐，\n阿远。',
      small: '到了新城市，先找食堂。',
      tune: 'auldlangsyne',
    },
    end: { big: '后会有期，', small: '笔记不用还了。' },
    back: { text: '老唐做给阿远\n同桌 1384 天' },
  },

  clawd: {
    0: ['恭喜毕业！', '翻开看看吧', '点我，我帮你翻'],
    1: ['我是 Clawd。', '便利贴别漏了', '食堂在哪'],
    2: ['点一下屏幕', '真的是最终版', '第三个气泡能点'],
    3: ['按住笑脸别松手', '笑满二十声有字', '宿管来了'],
    4: ['点照片看大图', '检讨八百字', '表格是认真填的'],
    5: ['点主讲人翻页', '水珠可以拖', '第六张会转圈'],
    6: ['按住蛋糕吹', '对着麦克风吹也行', '愿望别说出来'],
    7: ['气球能戳破', '点礼盒有彩纸', '常回来看看'],
    8: ['这本就到这里', '有空再翻翻'],
    held: '哎——', blown: '我什么都没听见。', pop: '吓我一跳。', back: '我回来了。',
    drop: ['凉的。', '滑溜溜的。', '再来一颗。'], only: 'Only Clawd can do this.', sleep: 'Zzz…',
  },
};
