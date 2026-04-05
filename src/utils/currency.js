const INR_PER_USD = Number(process.env.USD_TO_INR || 83);

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (value) => Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;

const convertToINR = (amount, sourceCurrency = 'USD') => {
  const normalized = String(sourceCurrency || 'USD').toUpperCase();
  const base = toNumber(amount);
  if (normalized === 'INR') return round2(base);
  return round2(base * INR_PER_USD);
};

module.exports = {
  INR_PER_USD,
  convertToINR,
  round2,
};
