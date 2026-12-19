import { loadRules, sanitizeValue } from './sanitizer.js';

export function createSanitizerMiddleware(rulesPath) {
  const rules = loadRules(rulesPath);
  return (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body) => originalJson(sanitizeValue(body, rules));
    next();
  };
}
