# Chat App API - Cloudflare Worker Backend

## نظرة عامة
هذا هو الكود الخلفي (Backend) للتطبيق، مبني على **Cloudflare Workers** و**KV Storage**.

## المميزات

### 1. نظام المستخدمين
- تسجيل مستخدم جديد مع بيانات المحفظة
- تسجيل دخول المستخدم
- الحصول على بيانات المستخدم
- تحديث الرصيد

### 2. نظام الدعم
- إرسال رسالة دعم مع بيانات المستخدم تلقائياً
- الرد على رسائل الدعم من قبل المدير
- الحصول على رسائل الدعم للمستخدم

### 3. لوحة تحكم المدير
- تسجيل دخول المدير (اسم خاص + كلمة مرور)
- عرض جميع طلبات الشحن والتبديل
- شحن رصيد المستخدم مباشرة
- إدارة المحادثات مع المستخدمين

## API Endpoints

### المستخدمين
- `POST /api/user/register` - تسجيل مستخدم جديد
- `POST /api/user/login` - تسجيل دخول
- `GET /api/user/profile?id=USER_ID` - الحصول على بيانات المستخدم
- `POST /api/user/update-balance` - تحديث الرصيد

### الدعم
- `POST /api/support/send-message` - إرسال رسالة دعم
- `GET /api/support/get-messages?userId=USER_ID` - الحصول على الرسائل
- `POST /api/support/reply` - الرد على رسالة

### المدير
- `POST /api/admin/login` - تسجيل دخول المدير
- `GET /api/admin/get-requests` - الحصول على جميع الطلبات
- `POST /api/admin/charge-user` - شحن رصيد المستخدم
- `GET /api/admin/get-conversations` - الحصول على المحادثات

## التثبيت والنشر

### المتطلبات
- Node.js 16+
- Wrangler CLI

### التثبيت المحلي
```bash
npm install
npm run dev
```

### النشر على Cloudflare
```bash
npm run deploy
```

## متغيرات البيئة

### Cloudflare KV Namespaces
- `USERS` - تخزين بيانات المستخدمين
- `MESSAGES` - تخزين رسائل الدعم
- `TRANSACTIONS` - تخزين العمليات المالية
- `ADMIN_REQUESTS` - تخزين طلبات المدير

### بيانات المدير
- **اسم المستخدم:** `mgdmgd12119241`
- **كلمة المرور:** `Alpha77$!Control#P@nel2026`

## بنية البيانات

### User Object
```json
{
  "id": "ABC123XYZ",
  "username": "أحمد",
  "gender": "male",
  "balance": 100,
  "walletAddress": "0x123...",
  "networkType": "ethereum",
  "createdAt": "2024-01-29T...",
  "contacts": [],
  "transactions": []
}
```

### Support Message Object
```json
{
  "id": "MSG123",
  "userId": "ABC123XYZ",
  "username": "أحمد",
  "message": "أريد شحن الرصيد",
  "walletAddress": "0x123...",
  "networkType": "ethereum",
  "status": "pending",
  "createdAt": "2024-01-29T...",
  "replies": []
}
```

## الأمان
- التحقق من بيانات المدير
- CORS enabled لجميع الطلبات
- معالجة الأخطاء الشاملة

## الملاحظات
- جميع البيانات مخزنة في Cloudflare KV (بدون قاعدة بيانات خارجية)
- لا توجد تكاليف إضافية للطلبات
- الأداء عالي جداً (CDN عالمي)
