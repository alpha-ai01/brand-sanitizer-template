# brand-sanitizer-template

เทมเพลต JavaScript แบบ ES Modules สำหรับแทนที่ชื่อแบรนด์ บุคคลที่สาม และคำที่กำหนดในคำตอบ AI, JSON API และเนื้อหา HTML โดยใช้กฎกลางในไฟล์ JSON และไม่ต้องติดตั้ง dependency เพิ่มสำหรับตัว sanitizer

## โครงสร้างไฟล์

```text
config/replace-rules.json  กฎแทนที่คำกลาง
src/sanitizer.js           sanitizeValue() และ loadRules()
src/middleware.js          Express middleware สำหรับ res.json()
src/html-filter.js         ฟังก์ชันและ CLI สำหรับกรองเนื้อหา HTML
tests/sanitizer.test.js    Unit tests
.env.example               ตัวอย่าง environment variables (ไม่มี secret)
USAGE.md                   คู่มือการนำไปใช้กับโปรเจกต์อื่น
```

แก้กฎแทนที่ได้ที่ `config/replace-rules.json` และดูตัวอย่างการใช้งาน, การตั้งค่า environment variables และข้อจำกัดของตัวกรองได้ที่ [USAGE.md](USAGE.md) ดาวน์โหลด/คัดลอกไฟล์ตัวแปรตั้งต้นจาก [.env.example](.env.example) แล้วกำหนดค่าจริงใน environment ของแอป ห้าม commit secret หรือไฟล์ `.env`

## ทดสอบ

```bash
npm test
```

กรองไฟล์ HTML ผ่าน CLI ได้ด้วย:

```bash
node src/html-filter.js input.html output.html
```
