import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { PRESETS } from '../../content/presets.js';
import { clone } from '../../content/names.js';
import { applyOverrides, TEXT_FIELDS } from '../../content/apply.js';
import { nextSpringFestival, SPRING_FESTIVAL } from '../../content/lunar.js';
import { SFX } from '../../src/onefile.js';
import { spreadText } from '../../src/spread-text.js';
import THEMES from '../../themes/index.js';

const at = (o, p) => p.split('.').reduce((a, k) => a?.[k], o), len = (s) => [...s].length;
for (const [id, load] of Object.entries(PRESETS)) test(`底板 ${id}：该有的都有，字数放得下`, async () => {
  const B = (await load()).default, en = B.lang === 'en', P = B.pages;
  for (const [, path] of TEXT_FIELDS) assert.equal(typeof at(B, path), 'string', path);
  assert.ok(THEMES[B.theme], '主题'); assert.equal(B.spreads.length, 9); for (const s of B.spreads) assert.ok(s.title && s.hint);
  assert.equal(P.screen.chat.length, 4); assert.equal(P.screen.bubbles.length, 3); assert.equal(P.photo.specs.length, 6); assert.equal(P.launch.slides.length, 7);
  assert.equal(P.launch.slides.filter(([t]) => /^Only/.test(t)).length, 1, '有一张 Only 的幻灯片会转圈');
  for (const k of ['beat', 'stamp']) en ? assert.match(P.screen[k], /^\S{1,5} \S{1,5}$/, k) : assert.equal(len(P.screen[k]), 4, k);
  for (const [t] of P.screen.chat) assert.ok(len(t) <= (en ? 14 : 8), t);
  for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8]) assert.ok(B.clawd[k]?.length, 'clawd ' + k);
  if (P.intro.phone) assert.match(P.intro.phone.date, /^(\d{4}-)?\d{1,2}-\d{1,2}$/);
  for (const a of [B.assets.photo, B.assets.presenter, ...Object.values(B.assets.wisher)]) assert.ok(existsSync(new URL('../../' + a, import.meta.url)), a);
  for (let s = 0; s < 9; s++) assert.ok(spreadText(B, s).length, '第 ' + s + ' 页有字可读');
  const names = readFileSync(new URL(`../../content/${id}.js`, import.meta.url), 'utf8'); assert.ok(!/1[3-9]\d{9}/.test(names), '不能有手机号');
});
test('改名字，整本书一起换', async () => {
  const B = applyOverrides(clone((await PRESETS.christmas()).default), { coverName: '给糖糖', fromName: '大雄' }), s = JSON.stringify(B);
  assert.ok(!s.includes('阿桃'), s.match(/.{12}阿桃.{12}/)?.[0]); assert.equal(B.cover.name, '给糖糖'); assert.equal(B.people.from, '大雄'); assert.equal(B.bookName, '大雄做给糖糖的小书');
  const G = applyOverrides(clone((await PRESETS.graduation()).default), { coverName: '给糖糖', fromName: '大雄' }), g = JSON.stringify(G); assert.ok(!g.includes('阿远') && !g.includes('老唐')); assert.equal(G.bookName, '大雄做给糖糖的小书');
  const C = applyOverrides(clone((await PRESETS.christmas()).default), { coverName: '给糖糖' }); assert.equal(C.people.from, '', '没填寄信的人，就不能留着示例里的名字');
});
test('链接里乱七八糟的东西不会弄坏书', async () => {
  const base = (await PRESETS.anniversary()).default, before = JSON.stringify(base);
  const B = applyOverrides(clone(base), { coverName: 42, introTitle: { a: 1 }, launchSlides: 'x', placedStickers: [null, { src: 'javascript:alert(1)' }, { src: '../../etc' }, { src: 'laser:star', spread: 2, x: 1, z: 1 }], photoDataUrl: 'javascript:1', decor: 5, seal: { openAt: 'nope' }, year: 'abc' });
  assert.equal(B.cover.name, base.cover.name); assert.equal(B.pages.launch.slides.length, 7); assert.deepEqual(B.placedStickers.map((x) => x.src), ['laser:star']); assert.equal(B.assets.photo, base.assets.photo);
  assert.equal(JSON.stringify(base), before, '原书不能被改'); assert.equal(applyOverrides(clone(base), null).bookName, base.bookName);
});
test('曲子每一拍都对得上', () => {
  const src = readFileSync(new URL('../../src/play.js', import.meta.url), 'utf8'), a = src.indexOf('TUNES = {'), b = src.indexOf('\n};', a), T = new Function('return ' + src.slice(a + 8, b + 2))();
  for (const [k, t] of Object.entries(T)) { const beats = t.melody.reduce((n, [, d]) => n + d, 0), last = Math.max(...t.chords.map(([s]) => s)); assert.ok(last < beats, `${k}：和弦比旋律长`); for (const n of [...t.melody.map(([x]) => x), ...t.chords.flatMap(([, x]) => x)]) if (n) assert.match(n, /^[A-G]#?\d$/, k); }
  assert.equal(T.auldlangsyne.melody.reduce((n, [, d]) => n + d, 0), 65); assert.equal(T.silentnight.melody.reduce((n, [, d]) => n + d, 0), 69);
});
test('春节表是连着的，用到的是下一个', () => { SPRING_FESTIVAL.forEach((d, i) => assert.equal(+d.slice(0, 4), 2026 + i)); assert.equal(nextSpringFestival(Date.parse('2026-12-24')), '2027-02-06'); assert.equal(nextSpringFestival(Date.parse('2027-02-10')), '2027-02-06'); assert.equal(nextSpringFestival(Date.parse('2027-03-10')), '2028-01-26'); });
test('录音清单和文件夹一致', () => assert.deepEqual(readdirSync(new URL('../../assets/sfx/', import.meta.url)).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort(), [...SFX].sort()));
