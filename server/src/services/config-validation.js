const pricingQuestionKeys = new Set(['roof_area', 'material', 'pitch', 'layers', 'stories']);
const optionPricingKeys = ['rate_per_sqft', 'multiplier', 'tear_off_per_sqft'];

export function validateConfigUpdate(config) {
  if (!Array.isArray(config?.questions) || !config.business || !config.modifiers) return 'Configuration is incomplete.';
  for (const key of pricingQuestionKeys) {
    const question = config.questions.find(item => item.key === key);
    if (!question?.active) return 'Pricing questions must remain active so estimates stay accurate.';
  }
  for (const question of config.questions) {
    for (const option of question.options || []) {
      for (const key of optionPricingKeys) {
        if (key in option && (!Number.isFinite(Number(option[key])) || Number(option[key]) < 0)) return 'Rates and multipliers must be valid non-negative numbers.';
      }
    }
  }
  for (const key of ['waste_factor', 'permit_flat_fee', 'range_spread_pct']) {
    if (!Number.isFinite(Number(config.modifiers[key])) || Number(config.modifiers[key]) < 0) return 'Global pricing modifiers must be valid non-negative numbers.';
  }
  return null;
}
