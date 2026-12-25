// 几套桌面。主题里写用哪一套（themes/index.js 的 desk），?desk=oak / walnut / linen / aqua / map / pine / snow / butter / lace（纹饰桌布）/ memory（回忆桌面）可以临时换
export const DESKS = {
  snow: { kind: 'gingham', a: '#e9f0f4', b: '#d3e1ea', c: '#b5cddc', far: '#b9cedb', ink: '#26313a', mute: '#4d5f6d', red: '#c7331f', shadow: '#2c4560' },
  pine: { kind: 'mat', a: '#54836f', line: 'rgba(238,248,232,0.34)', fine: 'rgba(238,248,232,0.13)', far: '#48735f', ink: '#fdf8ea', mute: '#eaf3ea', red: '#ffd58a', shadow: '#12291f' },
  oak: { kind: 'wood', a: '#dcc5a2', far: '#c9ae88', ink: '#3b2b1d', mute: '#6f5b45', red: '#b8301f', shadow: '#5e3d22' },
  walnut: { kind: 'wood', a: '#b48862', far: '#9a7050', ink: '#2b1d12', mute: '#5a4330', red: '#b8301f', shadow: '#3b2414' },
  linen: { kind: 'gingham', a: '#f3f7ee', b: '#e2eedb', c: '#c8dfbd', far: '#d6e6cc', ink: '#2a3324', mute: '#56654c', red: '#c7331f', shadow: '#3e5a30' },
  aqua: { kind: 'gingham', a: '#eef8fb', b: '#cfeaf3', c: '#9fd3e6', far: '#b8e0ec', ink: '#16323c', mute: '#3f6470', red: '#e0503a', shadow: '#1f4c5c' },
  map: { kind: 'mat', a: '#3d5f7a', line: 'rgba(238,244,248,0.34)', fine: 'rgba(238,244,248,0.13)', far: '#36566f', ink: '#fdf8ea', mute: '#e4edf3', red: '#ffd58a', shadow: '#10202c' },
  study: { kind: 'study', a: '#f3ece8', far: '#a9c4e4', ink: '#2c2a3a', mute: '#5a5870', red: '#b8301f', shadow: '#3a4468' },
  butter: { kind: 'gingham', a: '#fdf6e2', b: '#f8e8bd', c: '#f0d58f', far: '#f0dca8', ink: '#2f281c', mute: '#6b5c3c', red: '#c7331f', shadow: '#6a4a1e' },
};
// 定样：木桌上铺一块纹饰桌布（花边、刺绣边框、菱格里印主题图案）；木桌上散着拍立得、车票、便签（照片和字从内容里取）
DESKS.lace = { ...DESKS.oak, cloth: true };
DESKS.memory = { ...DESKS.oak, memory: true };
