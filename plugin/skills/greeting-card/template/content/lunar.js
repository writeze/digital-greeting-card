// 春节是几月几号：农历换算很麻烦，直接列出来。用完了在后面接着加
export const SPRING_FESTIVAL = ['2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08', '2036-01-28', '2037-02-15', '2038-02-04', '2039-01-24', '2040-02-12'];
// 下一个春节。过完正月十五之前还算今年的
export function nextSpringFestival(now = Date.now()) { return SPRING_FESTIVAL.find((d) => new Date(d + 'T00:00:00').getTime() + 15 * 864e5 > now) || SPRING_FESTIVAL[SPRING_FESTIVAL.length - 1]; }
export const zhDate = (d) => { const [, m, k] = /(\d{1,2})-(\d{1,2})$/.exec(d); return `${+m} 月 ${+k} 日`; };
