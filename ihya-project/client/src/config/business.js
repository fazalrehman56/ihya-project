// All money and points assumptions live here. Totals are always calculated,
// never typed in by hand. These are demo assumptions, not real figures.

export const RULES = {
  pointsPerBottle: 10,
  pointsPerVoucher: 100,
  voucherValueRs: 10,
  dailyBottleLimit: 5,
  gramsPerBottle: 20,
  kgPerBag: 5, // used for the "bags of 5 kg" figure on the homepage
  binCapacityBottles: 140, // roughly how many bottles fill one bin
  luckyDrawPrize: 'A Demo Brand gift box',
  timeZone: 'Asia/Karachi',
};

// The four numbers an admin can change in the calculator.
export const DEFAULT_ASSUMPTIONS = {
  brandSponsorRs: 60000,
  universityFeeRs: 25000,
  bottlesPerMonth: 13000,
  petPricePerKg: 80,
};

// Fixed monthly costs (Rs).
export const FIXED_COSTS = {
  appAndTeam: 30000,
  collector: 25000,
  binsAndUpkeep: 10000,
};

// Reward cost per bottle in Rs: 10 points is worth Rs 1 of voucher.
export const rewardRsPerBottle =
  (RULES.pointsPerBottle / RULES.pointsPerVoucher) * RULES.voucherValueRs;

/** Builds the income and cost table and the surplus from the assumptions. */
export function projectMonth(a = DEFAULT_ASSUMPTIONS) {
  const kg = (a.bottlesPerMonth * RULES.gramsPerBottle) / 1000;
  const income = [
    { label: 'Brand sponsorship', rs: a.brandSponsorRs },
    { label: 'University fee', rs: a.universityFeeRs },
    { label: `PET sale (${fmt(kg)} kg)`, rs: kg * a.petPricePerKg },
  ];
  const costs = [
    { label: 'App and team', rs: FIXED_COSTS.appAndTeam },
    { label: 'Collector', rs: FIXED_COSTS.collector },
    { label: 'Student rewards', rs: a.bottlesPerMonth * rewardRsPerBottle },
    { label: 'Bins and upkeep', rs: FIXED_COSTS.binsAndUpkeep },
  ];
  const totalIncome = sum(income);
  const totalCost = sum(costs);
  return {
    income,
    costs,
    totalIncome,
    totalCost,
    fixedCost: FIXED_COSTS.appAndTeam + FIXED_COSTS.collector + FIXED_COSTS.binsAndUpkeep,
    surplus: totalIncome - totalCost,
  };
}

function sum(rows) {
  return Math.round(rows.reduce((t, r) => t + r.rs, 0));
}

function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}
