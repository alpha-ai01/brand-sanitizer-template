import fs from 'node:fs';
import path from 'node:path';
import { loadRules, sanitizeValue } from './sanitizer.js';

// กรองเฉพาะข้อความนอก HTML tags เพื่อไม่ให้ URL หรือ attributes พัง
export function sanitizeHtml(html, rules = loadRules()) {
  return html
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith('<') && part.endsWith('>')) return part;
      return sanitizeValue(part, rules);
    })
    .join('');
}

// รันผ่าน CLI: node src/html-filter.js <input.html> [output.html]
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const [inputFile, outputFile] = process.argv.slice(2);
  if (!inputFile) {
    console.log('Usage: node src/html-filter.js <input.html> [output.html]');
    process.exit(1);
  }
  const html = fs.readFileSync(inputFile, 'utf-8');
  const cleaned = sanitizeHtml(html);
  fs.writeFileSync(outputFile || inputFile, cleaned, 'utf-8');
  console.log(`Sanitized -> ${outputFile || inputFile}`);
}
