# 🚀 StageMaroc — دليل الإعداد والتشغيل

## الخطوة 1: إنشاء مشروع Supabase

1. اذهب إلى **https://supabase.com** وأنشئ حساباً مجانياً
2. أنشئ مشروعاً جديداً (اختر منطقة **Europe West** أو **EU** للسرعة)
3. احتفظ بـ **Project URL** و **Anon Key** من Settings > API

---

## الخطوة 2: إعداد قاعدة البيانات

1. في Supabase Dashboard → **SQL Editor**
2. انسخ محتوى ملف `supabase_schema.sql` والصقه وشغله
3. ستظهر الجداول في **Table Editor**

---

## الخطوة 3: إعداد Storage (رفع الملفات)

في Supabase Dashboard → **Storage** → New Bucket:
- اسم: `cvs` — ✗ Public (خاص)
- اسم: `photos` — ✓ Public
- اسم: `logos` — ✓ Public

---

## الخطوة 4: تفعيل Google Login

1. Supabase Dashboard → **Authentication** → **Providers** → **Google**
2. فعّله وأضف **Client ID** و **Client Secret** من Google Cloud Console
3. أضف Redirect URL في Google Console:
   `https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback`

---

## الخطوة 5: ربط المشروع بـ Supabase

افتح ملف `src/supabase.js` وعدّل:

```js
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co'
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE'
```

---

## الخطوة 6: تشغيل المشروع

```bash
cd stagemaroc
npm install
npm run dev
```

افتح المتصفح على: **http://localhost:5173**

---

## الخطوة 7: النشر على Vercel (مجاني)

```bash
npm install -g vercel
vercel
```

أو اربط GitHub repo مع Vercel من vercel.com

---

## هيكل المشروع

```
stagemaroc/
├── src/
│   ├── pages/
│   │   ├── Landing.jsx          ← الصفحة الرئيسية
│   │   ├── Login.jsx            ← صفحة الدخول
│   │   ├── Register.jsx         ← صفحة التسجيل
│   │   ├── Offres.jsx           ← قائمة العروض + فلتر
│   │   ├── OffreDetail.jsx      ← تفاصيل عرض + التقديم
│   │   ├── DashboardEtudiant.jsx ← داشبورد الطالب
│   │   ├── DashboardEntreprise.jsx ← داشبورد الشركة
│   │   └── CompleteProfile.jsx  ← إكمال البروفيل (بعد Google)
│   ├── components/
│   │   └── Navbar.jsx           ← شريط التنقل
│   ├── supabase.js              ← إعداد Supabase ⚠️ عدّل هنا
│   └── App.jsx                  ← الراوتر الرئيسي
├── supabase_schema.sql          ← SQL لإنشاء الجداول
└── SETUP.md                     ← هذا الملف
```
