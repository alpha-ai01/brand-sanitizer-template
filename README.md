# brand-sanitizer-template

เทมเพลตขนาดเล็ก (Zero-dependency) สำหรับสแกนและแทนที่ชื่อบุคคลที่ 3 / ชื่อแบรนด์อื่น / ชื่อไฟแนนซ์ ทั้งใน **ข้อความแชท AI**, **API (JSON)** และ **ไฟล์ HTML**

## โครงสร้าง
- \`config/replace-rules.json\` — ไฟล์กฎกลาง (แก้ไขที่นี่ที่เดียว)
- \`src/sanitizer.js\` — ฟังก์ชัน \`sanitizeValue()\` รองรับ String และ Nested JSON
- \`src/middleware.js\` — Express Middleware กรอง \`res.json()\` อัตโนมัติ
- \`src/html-filter.js\` — กรองเฉพาะ Text Nodes ใน HTML (ไม่แตะ \`href\` / \`src\`)
- \`tests/sanitizer.test.js\` — Unit test

## การใช้งาน
\`\`\`bash
npm test
node src/html-filter.js index.html dist/index.html
\`\`\`
