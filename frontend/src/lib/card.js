const CARD_BRANDS = Object.freeze({
  VISA: "visa",
  MASTERCARD: "mastercard",
  RUPAY: "rupay",
  UNKNOWN: "card",
});

const normalize = (value) => String(value || "").trim().toLowerCase();

export function normalizeCardBrand(value) {
  const source = normalize(value).replace(/\s+/g, "");
  if (!source) return CARD_BRANDS.UNKNOWN;
  if (source.includes("visa")) return CARD_BRANDS.VISA;
  if (source.includes("master")) return CARD_BRANDS.MASTERCARD;
  if (source.includes("rupay") || source.includes("ru-pay")) return CARD_BRANDS.RUPAY;
  return CARD_BRANDS.UNKNOWN;
}

export function detectCardBrand(cardNumber) {
  const digits = String(cardNumber || "").replace(/\D/g, "");
  if (!digits) return CARD_BRANDS.UNKNOWN;
  if (/^4/.test(digits)) return CARD_BRANDS.VISA;
  if (/^(5[1-5]|2[2-7])/.test(digits)) return CARD_BRANDS.MASTERCARD;
  if (/^(60|6521|6522|508|81|82)/.test(digits)) return CARD_BRANDS.RUPAY;
  return CARD_BRANDS.UNKNOWN;
}

export function getCardBrandLabel(brand) {
  const normalized = normalizeCardBrand(brand);
  if (normalized === CARD_BRANDS.VISA) return "VISA";
  if (normalized === CARD_BRANDS.MASTERCARD) return "MASTERCARD";
  if (normalized === CARD_BRANDS.RUPAY) return "RUPAY";
  return "CARD";
}

