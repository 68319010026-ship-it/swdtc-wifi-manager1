# SWDTC Wi-Fi Manager — Complete Files

## โครงสร้างไฟล์ทั้งหมด
- `backend/package.json` — รายการแพ็กเกจ Express, mysql2, jwt, bcryptjs, cors, dotenv
- `backend/.env.example` — ตัวอย่าง Environment Variables สำหรับ Render และ TiDB Cloud
- `backend/src/server.js` — โค้ด API หลัก (Auth, Users CRUD, Vouchers, Settings, Health)
- `database/schema.sql` — สคริปต์สร้างฐานข้อมูลและตารางสำหรับ TiDB Cloud
- `frontend/config.js` — ตั้งค่า URL ของ Render Backend
- `frontend/login.html` — หน้าเข้าสู่ระบบผู้ดูแล
- `frontend/index.html` — หน้าแดชบอร์ดจัดการบัญชีผู้ใช้ Wi-Fi
- `frontend/style.css` — สไตล์ธีม Aurora Glass
- `frontend/i18n.js` — ระบบ 3 ภาษา (ไทย / English / 中文)
- `frontend/app.js` — ตรรกะหน้าแดชบอร์ด
