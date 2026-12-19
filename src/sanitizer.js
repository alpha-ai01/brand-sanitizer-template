import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRulesPath = path.join(__dirname, '../config/replace-rules.json');

export function loadRules(rulesPath = defaultRulesPath) {
  const raw = JSON.parse(fs.readFileSync(rulesPath, 'utf-8'));
  return (raw.rules || []).map((r) => ({
    regex: new RegExp(r.pattern, r.flags || 'gi'),
    replacement: r.replacement ?? ''
  }));
}

export function sanitizeValue(input, rules = loadRules()) {
  if (typeof input === 'string') {
    return rules.reduce((acc, r) => acc.replace(r.regex, r.replacement), input);
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeValue(item, rules));
  }
  if (input && typeof input === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(input)) {
      out[k] = sanitizeValue(v, rules);
    }
    return out;
  }
  return input;
}
