function option(config, answers, key) {
  const question = config.questions.find(question => question.key === key);
  return question?.options?.find(item => item.value === answers[key]);
}

export function validateAnswers(config, answers = {}) {
  const errors = {};
  for (const question of config.questions.filter(item => item.active)) {
    const answer = answers[question.key];
    if (question.required && (answer === undefined || answer === null || answer === '')) errors[question.key] = 'This answer is required.';
    if (question.type === 'number' && answer !== undefined && (Number.isNaN(Number(answer)) || Number(answer) < question.min || Number(answer) > question.max)) errors[question.key] = `Enter a number between ${question.min} and ${question.max}.`;
    if (question.type === 'select' && answer !== undefined && !question.options.some(item => item.value === answer)) errors[question.key] = 'Choose one of the available options.';
  }
  return errors;
}

export function calculateEstimate(config, answers) {
  const area = Number(answers.roof_area);
  const material = option(config, answers, 'material');
  const pitch = option(config, answers, 'pitch');
  const layers = option(config, answers, 'layers');
  const stories = option(config, answers, 'stories');
  if (!material || !pitch || !layers || !stories) throw new Error('Pricing questions are incomplete.');
  const { waste_factor, permit_flat_fee, range_spread_pct } = config.modifiers;
  const subtotal = (area * Number(material.rate_per_sqft) * (1 + Number(waste_factor)) + area * Number(layers.tear_off_per_sqft)) * Number(pitch.multiplier) * Number(stories.multiplier);
  const mid = subtotal + Number(permit_flat_fee);
  return { estimate_low: Math.round(mid * (1 - Number(range_spread_pct) / 100)), estimate_high: Math.round(mid * (1 + Number(range_spread_pct) / 100)) };
}
