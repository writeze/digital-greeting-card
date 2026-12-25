// 主题：一本书的整体样子。内容文件里写 theme: 'christmas'，开发时网址加 ?theme=spring 临时换着看。
// 每套主题管这几样，页面的结构和玩法不变：
//   cover   封面布的颜色、烫金、圆窗里的天和地、圆窗四周的烫金小图案
//   fall    页面上飘的东西：snow 雪 / petal 花瓣 / leaf 落叶 / bubble 泡泡 / star 小星星 / none 不飘
//   motif   贴纸和桌上剪纸用的图案：flake 雪花 / holly 冬青 / blossom 花 / leaf 叶子 / shell 海星 / plane 纸飞机 / tree 圣诞树 / ticket 车票
//   pages   每个跨页的纸色和撕纸彩条
//   desk    桌面：oak 浅木 / walnut 深木 / linen 绿格布 / aqua 蓝格布 / map 深蓝切割垫 / snow 浅蓝格布 / butter 黄格布 / pine 绿切割垫
//   flags   桌边彩旗的花色。'dot:#颜色' 圆点、'stripe:#颜色' 斜纹、'gingham' 红白格、'#颜色' 纯色
//   pixel   第一章像素屏里的天、地、树和飘的东西
// 加一套：复制一段改颜色，起个新名字，在内容文件里写这个名字。颜色挑三四个主色就够，其余用它们的深浅。

// 发布会那页的彩虹拱门：苹果 1977 年彩虹标的六色，从外圈到内圈：绿、黄、橙、红、紫、蓝。
// 每套主题都用它；想换成自己的颜色，就在那套主题的 pages.launch.rainbow 里写 6 个颜色
export const APPLE_RAINBOW = ['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc'];

// 经典冬日：原来那本书的样子，豆沙玫瑰布面，浅木桌
const winter = {
  label: '冬日',
  cover: { cloth: '#a96878', dark: '#331e23', foil: 'gold', sky: ['#e6f1fa', '#c9def0'], ground: '#f7fbff', dots: 'rgba(255,255,255,0.85)', motif: 'spark', eye: '#4d2d35', backInk: '#3a2a2e', wear: { stickers: 'christmas', seal: '#8f2f3a', check: ['#a8505f', '#4d6b5a'], sprig: ['pine', ['#4a6f58', '#5b8068', '#3d5f4b'], '#b8323a'] } },
  fall: 'snow', motif: 'flake', motifColor: '#6fa8d8',
  tabs: ['#f2b8c6', '#8fd8d0', '#9fc8ee', '#d9d9de', '#ffd36a', '#f4a37a'],
  pages: {
    intro: { paper: '#fdf0d3', band: '#f5aebd', foot: '#fdf4ef', check: 'rgba(214,58,58,0.42)' },
    screen: { paper: '#d6e8f5', night: '#25316f', ground: ['#eef6fb', '#ffffff'], small: '#41536e', tree: ['#2f6b57', '#3c8069', '#ffffff'] },
    laugh: { paper: '#8fd8d0', ray: ['#86d2ca', '#a8e6de'], band: '#ffdf5a', small: '#1f5852' },
    photo: { paper: '#e6f2fa', band: '#9ccbe9', key: '#4a7896', sky: '#9ccbe9', layers: ['#c3e0f1', '#def0f9', '#ffffff'], ground: ['#e9eef4', '#f2f5f8', '#fbfcfd'], trail: 'rgba(150,165,185,0.45)', caption: '#4a6478' },
    launch: { paper: '#f5f5f7', rainbow: APPLE_RAINBOW },
    wish: { paper: '#ffe09a', ray: ['#ffdf98', '#ffedc4'], foot: '#fdf4ef' },
    finale: { paper: '#f7b9c6', foot: '#fff5e2' },
  },
  confetti: ['#d8402e', '#ffd36a', '#9fc8ee', '#f4a37a', '#ffffff', '#7fc2a4'],
  desk: 'oak',
  flags: null, // null：用引擎里每页一套的花色
  pixel: { sky: ['#1d2c66', '#141f4d', '#2a3d86'], ground: '#eef0f5', tree: '#2f6b4f', fall: 'snow', fallColor: '#eef0f5' },
};

// 圣诞：松绿布面配金，冬青和雪花，深木桌，红绿彩旗
const christmas = {
  label: '圣诞',
  cover: { cloth: '#3e6b55', dark: '#1e3329', foil: 'gold', sky: ['#22346e', '#3b5196'], ground: '#f3f7fb', dots: 'rgba(255,255,255,0.9)', motif: 'tree', eye: '#2e4d3e', backInk: '#fbe9d0', wear: { stickers: 'christmas', seal: '#8f1d22', check: ['#b23a35', '#2f6b4c'], sprig: ['pine', ['#2f5b3a', '#3f7349', '#274d33', '#56875a'], '#c4262e'] } },
  fall: 'snow', motif: 'holly', motifColor: '#2f6b4f',
  tabs: ['#c8323a', '#2f6b4f', '#9fc8ee', '#e0b050', '#f2b8c6', '#fdf7ea'],
  pages: {
    intro: { paper: '#fbf1e1', band: '#c8323a', foot: '#eef3ea', check: 'rgba(47,107,79,0.38)', ink: '#fff6e8' }, // ink：彩条上的标题颜色，彩条深就用浅色
    screen: { paper: '#dfe9f3', night: '#1c2a5a', ground: ['#eef6fb', '#ffffff'], small: '#3b4a66', tree: ['#2f6b57', '#3c8069', '#ffffff'] },
    laugh: { paper: '#a9d8b8', ray: ['#9ccfae', '#bfe5cb'], band: '#f2c84b', small: '#1f5236' },
    photo: { paper: '#e9f0f6', band: '#2f6b4f', ink: '#fff6e8', soft: '#d6eadc', red: '#ffd36a', key: '#2f6b4f', sky: '#a9c6de', layers: ['#c9dcea', '#e2edf5', '#ffffff'], ground: ['#e9eef4', '#f2f5f8', '#fbfcfd'], trail: 'rgba(150,165,185,0.45)', caption: '#3f5a70' },
    launch: { paper: '#f6f3ee', rainbow: APPLE_RAINBOW },
    wish: { paper: '#f6dca8', ray: ['#f3d49a', '#f9e6c0'], foot: '#f3f6ef' },
    finale: { paper: '#efc2bd', foot: '#fff5e2' },
  },
  confetti: ['#c8323a', '#e0b050', '#2f6b4f', '#ffffff', '#f2b8c6', '#9fc8ee'],
  desk: 'walnut',
  flags: ['dot:#c8323a', '#2f6b4f', 'stripe:#c8323a', '#fdf7ea', 'dot:#2f6b4f', '#e0b050', 'gingham'],
  pixel: { sky: ['#1a2858', '#121c44', '#26387a'], ground: '#eef0f5', tree: '#2f6b4f', fall: 'snow', fallColor: '#ffffff', lights: true },
};

// 春：橄榄绿布面，樱花，绿格布，花瓣
const spring = {
  label: '春',
  cover: { cloth: '#87985a', dark: '#2d331f', foil: 'gold', sky: ['#fdeef2', '#f6d3de'], ground: '#eaf5e4', dots: 'rgba(255,255,255,0.9)', motif: 'blossom', eye: '#444c2e', backInk: '#26351f', wear: { stickers: 'spring', seal: '#b8607a', check: ['#d98aa0', '#7c9a5a'], sprig: ['leaf', ['#8aa86a', '#a3bd84', '#74925a'], '#f3a6b8'] } },
  fall: 'petal', motif: 'blossom', motifColor: '#f39ab0',
  tabs: ['#f5aebd', '#bfe3a8', '#fde7a0', '#d9d9de', '#ffd36a', '#f7c6a5'],
  pages: {
    intro: { paper: '#fbf6e6', band: '#f5aebd', foot: '#eff6e8', check: 'rgba(110,160,90,0.36)' },
    screen: { paper: '#e4eef6', night: '#2b3f6e', ground: ['#cfe8c0', '#e2f2d6'], small: '#3d4f6a', tree: ['#e88aa2', '#f5b3c4', '#ffe3ea'] },
    laugh: { paper: '#bfe3a8', ray: ['#b3dc9a', '#d0ecbe'], band: '#ffd96a', small: '#2c5a22' },
    photo: { paper: '#fbf0f3', band: '#f5aebd', key: '#b8607a', sky: '#fbd7e1', layers: ['#d9efc9', '#e8f5dc', '#f5fbef'], ground: ['#cfe8bf', '#e0f0d4', '#eff8e8'], trail: 'rgba(110,140,90,0.4)', caption: '#5d6f50' },
    launch: { paper: '#f8f6f2', rainbow: APPLE_RAINBOW },
    wish: { paper: '#ffe7a8', ray: ['#ffe39c', '#fff1cc'], foot: '#f2f8ec' },
    finale: { paper: '#f9cdd8', foot: '#fffaf0' },
  },
  confetti: ['#f39ab0', '#ffd96a', '#a8d8a0', '#ffffff', '#d4b8e8', '#a8d4f0'],
  desk: 'linen',
  flags: ['dot:#f5aebd', '#bfe3a8', 'stripe:#ffd96a', '#fdf7ea', 'dot:#a8d4f0', '#f7c6a5', 'stripe:#d4b8e8'],
  pixel: { sky: ['#2b3f6e', '#22335c', '#38508a'], ground: '#b9dca6', tree: '#e88aa2', fall: 'petal', fallColor: '#f7b6c6' },
};

// 夏：湖蓝布面，太阳和海星，蓝格布，泡泡
const summer = {
  label: '夏',
  cover: { cloth: '#4c93a6', dark: '#1a3137', foil: 'gold', sky: ['#bfe8ff', '#8fd3f5'], ground: '#f6e3b4', dots: 'rgba(255,255,255,0.7)', motif: 'sun', eye: '#284a53', backInk: '#f6fbff', wear: { stickers: 'summer', seal: '#c4623c', check: ['#4c93a6', '#e0a050'], sprig: ['leaf', ['#4f8f7a', '#6aa58f', '#3f7a68'], '#f0b45a'] } },
  fall: 'bubble', motif: 'shell', motifColor: '#f08a5d',
  tabs: ['#ffd36a', '#4fc1c9', '#f08a5d', '#d9d9de', '#ffe09a', '#ff9f8a'],
  pages: {
    intro: { paper: '#fff6e0', band: '#ffd36a', foot: '#eaf6fa', check: 'rgba(63,156,194,0.38)' },
    screen: { paper: '#dff0f7', night: '#173a66', ground: ['#e9d5a1', '#f3e4bd'], small: '#2f5470', tree: ['#2f8a5a', '#45a86c', '#9be0a8'] },
    laugh: { paper: '#ffd9a8', ray: ['#ffcf98', '#ffe2bd'], band: '#4fc1c9', small: '#7a3e12' },
    photo: { paper: '#e8f7fc', band: '#3f9cc2', key: '#2f7a9c', sky: '#9fdcf2', layers: ['#7fcbe6', '#b5e3f2', '#f6e8c4'], ground: ['#f2dfae', '#f7e9c6', '#fcf4e0'], trail: 'rgba(170,140,90,0.4)', caption: '#2f6680' },
    launch: { paper: '#f4f8fa', rainbow: APPLE_RAINBOW },
    wish: { paper: '#ffe09a', ray: ['#ffdb8a', '#ffeebb'], foot: '#eaf6fa' },
    finale: { paper: '#ffd0b8', foot: '#f4fbfd' },
  },
  confetti: ['#3f9cc2', '#ffd36a', '#ff7a6a', '#ffffff', '#4fc1c9', '#ffa860'],
  desk: 'aqua',
  flags: ['dot:#3f9cc2', '#ffd36a', 'stripe:#4fc1c9', '#fdf7ea', 'dot:#ff7a6a', '#ffa860', 'stripe:#3f9cc2'],
  pixel: { sky: ['#173a66', '#102c50', '#22508a'], ground: '#e9d5a1', tree: '#2f8a5a', fall: 'firefly', fallColor: '#ffe27a' },
};

// 秋：陶土色布面，枫叶，深木桌，落叶
const autumn = {
  label: '秋',
  cover: { cloth: '#b0694a', dark: '#392319', foil: 'gold', sky: ['#fde8cc', '#f5cf9f'], ground: '#f0d9b0', dots: 'rgba(255,250,240,0.8)', motif: 'leaf', eye: '#553425', backInk: '#fff1de', wear: { stickers: 'autumn', seal: '#8a3a20', check: ['#b5562e', '#8a7a3a'], sprig: ['leaf', ['#b0693a', '#c98a4a', '#94592f'], '#a8321f'] } },
  fall: 'leaf', motif: 'leaf', motifColor: '#d9662f',
  tabs: ['#e8955a', '#c9b45a', '#a9c48a', '#d9d9de', '#f2c14e', '#d9662f'],
  pages: {
    intro: { paper: '#fbefdc', band: '#d9733a', foot: '#f6ecda', check: 'rgba(160,80,30,0.34)' },
    screen: { paper: '#ece4f0', night: '#2b2346', ground: ['#c98a4b', '#dca36a'], small: '#4d4060', tree: ['#d9662f', '#f09a4a', '#ffd08a'] },
    laugh: { paper: '#f6c46a', ray: ['#f2bb58', '#f8d590'], band: '#a9c48a', small: '#6a3a10' },
    photo: { paper: '#fbf0e0', band: '#c2672f', ink: '#fff6e4', soft: '#fbe0c4', red: '#ffe08a', key: '#a0522d', sky: '#f5d4a8', layers: ['#e9b884', '#f2cfa0', '#f9e6c8'], ground: ['#e8c58f', '#f0d6a8', '#f8e8c8'], trail: 'rgba(140,90,50,0.38)', caption: '#7a5436' },
    launch: { paper: '#f8f4ee', rainbow: APPLE_RAINBOW },
    wish: { paper: '#f7d08a', ray: ['#f4c878', '#f9dea8'], foot: '#f8efe0' },
    finale: { paper: '#f0b89a', foot: '#fff5e6' },
  },
  confetti: ['#d9662f', '#f2c14e', '#8a9a4a', '#ffffff', '#9a3a20', '#f09a4a'],
  desk: 'walnut',
  flags: ['dot:#d9662f', '#f2c14e', 'stripe:#8a9a4a', '#fdf7ea', 'dot:#9a3a20', '#f09a4a', 'gingham'],
  pixel: { sky: ['#2b2346', '#211a38', '#3a2f5c'], ground: '#c98a4b', tree: '#d9662f', fall: 'leaf', fallColor: '#f09a4a' },
};

// 旅行：靛蓝布面配纸飞机，深蓝切割垫像一张航图，车票和邮票
const travel = {
  label: '旅行',
  cover: { cloth: '#3f5a86', dark: '#1b2537', foil: 'gold', sky: ['#e9f4f8', '#c4e0ec'], ground: '#f4ead8', dots: 'rgba(255,255,255,0.95)', motif: 'plane', eye: '#283852', backInk: '#f6efe0', wear: { stickers: 'travel', seal: '#b5482e', check: ['#3f5a86', '#c9853c'], sprig: ['leaf', ['#5d8073', '#76998a', '#4b6d61'], '#d9a441'] } },
  fall: 'star', motif: 'plane', motifColor: '#e07a4a',
  tabs: ['#e07a4a', '#7fc6c0', '#f2c14e', '#d9d9de', '#f6d58e', '#d9533a'],
  pages: {
    intro: { paper: '#f6ecd9', band: '#e07a4a', foot: '#eaf1f4', check: 'rgba(47,93,124,0.34)' },
    screen: { paper: '#e3ecf2', night: '#1f3550', ground: ['#d9e4ea', '#eef3f6'], small: '#3a5068', tree: ['#3c7a64', '#4f9078', '#cfe6dc'] },
    laugh: { paper: '#7fc6c0', ray: ['#76bfb8', '#9bd6cf'], band: '#f2c14e', small: '#1d4f4a' },
    photo: { paper: '#f2ede2', band: '#2f5d7c', ink: '#fdf8ea', soft: '#cfe0ea', red: '#ffd36a', key: '#2f5d7c', sky: '#bcd9e6', layers: ['#d5e6ee', '#e8f1f5', '#f7f2e6'], ground: ['#efe2c6', '#f5ecd7', '#faf5ea'], trail: 'rgba(47,93,124,0.34)', caption: '#4a5f70', route: true },
    launch: { paper: '#f6f3ec', rainbow: APPLE_RAINBOW },
    wish: { paper: '#f6d58e', ray: ['#f3cd7c', '#f9e3b0'], foot: '#eef3f6' },
    finale: { paper: '#f2c8b0', foot: '#fbf6ec' },
  },
  confetti: ['#e07a4a', '#f2c14e', '#2f5d7c', '#ffffff', '#7fc6c0', '#d9533a'],
  desk: 'map',
  flags: ['dot:#2f5d7c', '#f2c14e', 'stripe:#e07a4a', '#fdf7ea', 'dot:#7fc6c0', '#d9533a', 'stripe:#2f5d7c'],
  pixel: { sky: ['#1f3550', '#172a40', '#2a4668'], ground: '#d9e4ea', tree: '#3c7a64', fall: 'star', fallColor: '#fff3c4' },
};

// 新年：朱红布面配暖金，灯笼红与暖金彩条，深木桌，金星飘落
const newyear = {
  label: '新年',
  cover: { cloth: '#c4473a', dark: '#3e1814', foil: 'gold', sky: ['#2e1624', '#5c2030'], ground: '#f8ebd6', dots: 'rgba(255,232,168,0.9)', motif: 'spark', eye: '#5d241e', backInk: '#fff1d6', wear: { stickers: 'newyear', seal: '#7d1a14', check: ['#b8342b', '#c98f2e'], sprig: ['leaf', ['#b98a2e', '#d1a544', '#a07425'], '#c42b2b'] } },
  fall: 'star', motif: 'spark', motifColor: '#e5a93c',
  tabs: ['#c42b2b', '#e5a93c', '#f4a37a', '#d9533a', '#ffd36a', '#fdf2dc'],
  pages: {
    intro: { paper: '#fdf3e2', band: '#c42b2b', foot: '#fcf0dc', check: 'rgba(229,169,60,0.36)', ink: '#fff6e4' },
    screen: { paper: '#f5e7dc', night: '#3a1420', ground: ['#f7e8d4', '#fff6ea'], small: '#5c332d', tree: ['#c42b2b', '#df5a44', '#ffd36a'] },
    laugh: { paper: '#f9d48c', ray: ['#f5ca78', '#fbe0a8'], band: '#c42b2b', small: '#6b2416', ink: '#fff6e4', soft: '#f6d6c6', red: '#ffd36a' },
    photo: { paper: '#fbf0e2', band: '#a82222', ink: '#fff6e4', soft: '#f6d6c6', red: '#ffd36a', key: '#a82222', sky: '#f2c6a6', layers: ['#f5d4b6', '#fae4ce', '#fff5e8'], ground: ['#f6e3cb', '#faf0e0', '#fff9f0'], trail: 'rgba(180,80,50,0.38)', caption: '#6a3828' },
    launch: { paper: '#fbf6ee', rainbow: APPLE_RAINBOW },
    wish: { paper: '#fae0a8', ray: ['#f6d492', '#fcebc4'], foot: '#fcf2e2' },
    finale: { paper: '#f3b8ae', foot: '#fff6e4' },
  },
  confetti: ['#c42b2b', '#e5a93c', '#ffd36a', '#ffffff', '#f4a37a', '#8c1d24'],
  desk: 'walnut',
  flags: ['dot:#c42b2b', '#e5a93c', 'stripe:#c42b2b', '#fff5e0', 'dot:#e5a93c', '#d9533a', 'gingham'],
  pixel: { sky: ['#2e1422', '#1e0c16', '#461e32'], ground: '#f5e6d0', tree: '#c42b2b', fall: 'star', fallColor: '#ffe07a', lights: true },
};

export const THEMES = { winter, christmas, newyear, spring, summer, autumn, travel };
export default THEMES;
