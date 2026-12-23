/** 1050000 becomes $1.05M, 300000 becomes $300K. Without a dollar sign the number stays as it is. */
export const show = (v: number, unit?: '$') => {
  if (!unit) return v.toLocaleString('en-US');
  if (v >= 1e6) return '$' + Number((v / 1e6).toFixed(2)) + 'M';
  return v ? '$' + Math.round(v / 1000) + 'K' : '$0';
};

/** A line across the values, on a 100 by 100 grid. */
export const trend = (values: number[], ceiling: number) =>
  values.map((v, i) => (i ? 'L' : 'M') + ((i / (values.length - 1)) * 100).toFixed(2) + ' ' + (100 - (v / ceiling) * 100).toFixed(2)).join('');

/** Axis labels: as many as fit, with the year only where it changes. */
export const axis = (labels: string[]) => {
  const every = labels.length > 15 ? 4 : labels.length > 12 ? 2 : 1;
  let year = '';
  return labels.map((l, i) => ({ l, at: (i / (labels.length - 1)) * 100, i })).filter(({ i }) => i % every === 0).map(({ l, at }) => {
    const [month, y] = l.split(' '), text = y === year ? month : l;
    year = y;
    return { text, at };
  });
};
