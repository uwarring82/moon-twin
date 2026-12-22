export function earthURL(date) {
  const ms=date instanceof Date?+date:NaN;
  return Number.isFinite(ms)&&ms>=Date.UTC(2000,0,1)&&ms<Date.UTC(2031,0,1)
    ? 'https://uwarring82.github.io/earth-twin/#sun/'+date.toISOString().slice(0,16)+'Z' : null;
}
