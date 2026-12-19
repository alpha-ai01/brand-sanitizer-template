# วิธีใช้งาน Brand Sanitizer

Brand Sanitizer เป็นโมดูล JavaScript แบบ ES Modules สำหรับแทนที่คำตามกฎในข้อความ, JSON และเนื้อหา HTML โดยไม่ต้องติดตั้ง dependency เพิ่ม เมื่อนำไปใช้กับโปรเจกต์อื่น ให้คัดลอกไฟล์เหล่านี้:

```text
your-project/
├── config/
│   └── replace-rules.json
├── src/
│   ├── html-filter.js
│   ├── middleware.js
│   └── sanitizer.js
└── .env.example
```

คัดลอก `.env.example` เป็น `.env` ในโปรเจกต์ปลายทาง และใส่ค่าเฉพาะที่จำเป็น ห้าม commit `.env` หรือข้อมูล Service Account ลง Git (ไฟล์ `.gitignore` ของโปรเจกต์ปลายทางควรละเว้น `.env` ด้วย) โหลด environment variables ด้วยเครื่องมือของโปรเจกต์ปลายทางก่อนเรียกใช้งาน ค่าพาธกฎเริ่มต้นเป็น `./config/replace-rules.json` ซึ่งอ้างอิงจาก working directory ของโปรเซส

## กรองคำตอบจาก AI Chatbot

เรียก `sanitizeValue()` กับคำตอบก่อนส่งกลับให้ลูกค้าได้โดยตรง รองรับ string, array และ object/JSON แบบซ้อน เช่น คำตอบจาก Gemini หรือผลที่ประกอบขึ้นจาก RAG:

```js
import { sanitizeValue } from './src/sanitizer.js';

const chatbotAnswer = await generateAnswerWithGeminiOrRag(userMessage);
const safeAnswer = sanitizeValue(chatbotAnswer);

return sendToCustomer(safeAnswer);
```

โดยค่าเริ่มต้น ฟังก์ชันโหลดกฎจาก `config/replace-rules.json` หากต้องการระบุพาธหรือโหลดกฎครั้งเดียวเพื่อนำกลับมาใช้:

```js
import { loadRules, sanitizeValue } from './src/sanitizer.js';

const rules = loadRules(process.env.SANITIZER_RULES_PATH);
const safeAnswer = sanitizeValue(chatbotAnswer, rules);
```

`sanitizeValue()` ใช้กฎแทนที่จากไฟล์ JSON เท่านั้น การตั้งค่า Gemini ใน `.env.example` เป็นค่าตัวอย่างสำหรับระบบ AI Guardrail ของแอปที่นำไปใช้ ไม่ได้ทำให้โมดูลนี้เรียก Gemini หรือดึงกฎจาก Firestore โดยอัตโนมัติ

## กรอง `res.json()` ด้วย Express Middleware

ติดตั้ง Express ในแอปปลายทาง แล้วติดตั้ง middleware ก่อน routes ที่ต้องการให้กรอง response:

```js
import express from 'express';
import { createSanitizerMiddleware } from './src/middleware.js';

const app = express();
app.use(createSanitizerMiddleware(process.env.SANITIZER_RULES_PATH));

app.get('/answer', async (req, res) => {
  const answer = await generateAnswer(req.query.prompt);
  res.json({ answer });
});
```

Middleware จะกรองค่า string ภายใน body ที่ส่งผ่าน `res.json()` รวมถึง object/array ที่ซ้อนกัน ส่วน response ที่ส่งด้วยวิธีอื่น เช่น `res.send()` ไม่ได้ถูกกรองโดย middleware นี้

## กรองข้อความใน HTML

ใช้ `sanitizeHtml()` ในโค้ดเพื่อรับ HTML แล้วคืนเนื้อหาที่ผ่านการแทนที่ หรือใช้ CLI เพื่อเขียนผลไปยังไฟล์ปลายทาง:

```js
import { sanitizeHtml } from './src/html-filter.js';

const cleanedHtml = sanitizeHtml(html);
```

```bash
node src/html-filter.js input.html output.html
```

ตัวกรองคงส่วน tag ไว้และแทนที่ข้อความระหว่าง tag จึงไม่แก้ค่าใน attributes เช่น `href` และ `src` หรือ URL ที่อยู่ใน attributes การแยก tag ใช้รูปแบบอย่างง่าย ไม่ใช่ HTML parser เต็มรูปแบบ; หากต้องจัดการ HTML ที่มี markup ซับซ้อน ควรตรวจผลลัพธ์กับรูปแบบข้อมูลจริง

## Environment variables

| ตัวแปร | ค่าเริ่มต้น/ตัวอย่าง | ที่มาของค่าและการใช้งาน |
| --- | --- | --- |
| `SANITIZER_RULES_PATH` | `./config/replace-rules.json` | พาธไปยังไฟล์กฎกลางสำหรับแทนที่คำ; ค่าเริ่มต้นใช้ไฟล์ที่คัดลอกมาพร้อม `config/` |
| `SANITIZER_MODE` | `strict` | ผู้ดูแล/ผู้พัฒนาแอปกำหนดตามนโยบายการกรอง เช่น `strict` หรือ `ads_safe`; เป็นค่าตั้งต้นให้แอปปลายทางนำไปใช้ |
| `GEMINI_API_KEY` | เว้นว่าง | ขอจาก Google AI Studio; ใช้เฉพาะเมื่อเปิด AI Guardrail เท่านั้น |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | ผู้พัฒนาเลือก model ID ที่รองรับจาก Gemini models สำหรับ AI Guardrail; ใช้โมเดลตระกูล 3.1 ขึ้นไป |
| `GEMINI_FALLBACK_MODEL` | `gemini-3.1-flash-lite` | ผู้พัฒนาเลือก model ID สำรองที่รองรับจาก Gemini models; ใช้โมเดลตระกูล 3.1 ขึ้นไป |
| `FIREBASE_PROJECT_ID` | เว้นว่าง | Firebase Console > Project Settings; ใช้เมื่อแอปเชื่อมต่อเพื่อดึง `replace-rules` จาก Firestore |
| `FIREBASE_CLIENT_EMAIL` | เว้นว่าง | ฟิลด์ `client_email` จาก Firebase Console > Service Accounts JSON; ข้อมูลรับรองต้องไม่ถูก commit |
| `FIREBASE_PRIVATE_KEY` | เว้นว่าง | ฟิลด์ `private_key` จาก Firebase Console > Service Accounts JSON; เป็น secret ห้าม commit ลง Git |
| `PORT` | `3000` | ผู้พัฒนา/การตั้งค่า deployment กำหนดพอร์ตให้แอป Express ปลายทางเปิด middleware/service |

ตัวอย่างโมเดลนี้ไม่รองรับ `gemini-2.5-flash-lite` สำหรับ AI Guardrail ตามข้อกำหนดของโปรเจกต์ ค่า Firebase และ Gemini ข้างต้นเป็นเพียงการตั้งค่าที่แอปปลายทางอาจใช้; โค้ด sanitizer ในรีโปนี้ยังโหลดกฎจากไฟล์ JSON ในเครื่อง และไม่ได้เชื่อมต่อ Firebase หรือ Gemini เอง
