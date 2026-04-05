export const INR_EXCHANGE_RATE = 83.2;
export const EUR_EXCHANGE_RATE = 0.92;
export const GBP_EXCHANGE_RATE = 0.79;

const EXCHANGE_RATE_FROM_USD = Object.freeze({
  usd: 1,
  inr: INR_EXCHANGE_RATE,
  eur: EUR_EXCHANGE_RATE,
  gbp: GBP_EXCHANGE_RATE,
});

const CURRENCY_META = Object.freeze({
  usd: { locale: "en-US", currency: "USD" },
  inr: { locale: "en-IN", currency: "INR" },
  eur: { locale: "de-DE", currency: "EUR" },
  gbp: { locale: "en-GB", currency: "GBP" },
});

const normalizeCurrency = (value) => String(value || "usd").trim().toLowerCase();

export function convertUSDToDisplayCurrency(value, displayCurrency = "usd") {
  const normalized = normalizeCurrency(displayCurrency);
  const rate = EXCHANGE_RATE_FROM_USD[normalized] || 1;
  return Number(value || 0) * Number(rate);
}

export function formatByCurrencyCode(value, currencyCode = "usd") {
  const normalized = normalizeCurrency(currencyCode);
  const meta = CURRENCY_META[normalized] || CURRENCY_META.usd;
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency: meta.currency,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function formatDisplayCurrencyFromUSD(value, displayCurrency = "usd") {
  const converted = convertUSDToDisplayCurrency(value, displayCurrency);
  return formatByCurrencyCode(converted, displayCurrency);
}

export function getCurrencyLabel(currencyCode = "usd") {
  const normalized = normalizeCurrency(currencyCode);
  const code = (CURRENCY_META[normalized] || CURRENCY_META.usd).currency;
  return code.toUpperCase();
}

export function formatUSD(value) {
  return formatByCurrencyCode(value, "usd");
}

export function formatINRFromUSD(value, exchangeRate = INR_EXCHANGE_RATE) {
  const inrValue = Number(value || 0) * Number(exchangeRate || INR_EXCHANGE_RATE);
  return formatByCurrencyCode(inrValue, "inr");
}
