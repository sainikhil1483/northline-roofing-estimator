export function toPublicConfig(config) {
  const { name, region, currency } = config.business;
  return {
    config_version: config.config_version,
    business: { name, region, currency },
    questions: config.questions
      .filter(question => question.active)
      .map(({ key, label, type, unit, required, min, max, options }) => ({
        key, label, type, unit, required, min, max,
        ...(options ? { options: options.map(({ value, label: optionLabel }) => ({ value, label: optionLabel })) } : {})
      }))
  };
}
