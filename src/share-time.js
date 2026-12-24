// 定时拆封的时间：ISO 字符串或毫秒数，看不懂就当没有
export function openTime(seal) { const t = seal && seal.openAt ? new Date(seal.openAt).getTime() : NaN; return Number.isFinite(t) ? t : 0; }
