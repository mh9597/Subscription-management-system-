const { round2 } = require('./currency');

const DISCOUNT_TIERS = [
  { tier: 'gold', percentage: 15, minPayments: 20, minTotalPaid: 100000 },
  { tier: 'silver', percentage: 10, minPayments: 10, minTotalPaid: 30000 },
  { tier: 'bronze', percentage: 5, minPayments: 3, minTotalPaid: 10000 },
];

const getEligibilityFromHistory = ({ totalPaid = 0, paymentsCount = 0 } = {}) => {
  const paid = Number(totalPaid) || 0;
  const count = Number(paymentsCount) || 0;

  const matched = DISCOUNT_TIERS.find(
    (tier) => count >= tier.minPayments || paid >= tier.minTotalPaid
  );

  if (!matched) {
    return {
      eligible: false,
      tier: 'none',
      percentage: 0,
      summary: 'No payment-history discount yet.',
      history: { totalPaid: round2(paid), paymentsCount: count },
    };
  }

  return {
    eligible: true,
    tier: matched.tier,
    percentage: matched.percentage,
    summary: `Eligible for ${matched.percentage}% (${matched.tier}) discount based on payment history.`,
    history: { totalPaid: round2(paid), paymentsCount: count },
  };
};

module.exports = { DISCOUNT_TIERS, getEligibilityFromHistory };
