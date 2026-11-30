# موقع الصفا — React + Supabase (جاهز لـ GitHub و Vercel)

```
alsafa-react/
├── index.html          صفحة البداية
├── package.json        المكتبات وأوامر التشغيل
├── vite.config.js      إعداد Vite
├── supabase.sql        جداول قاعدة البيانات والصلاحيات (شغّله مرة واحدة)
├── .env.example        مثال لمتغيرات الاتصال (انسخه لـ .env)
├── .gitignore
└── src/
    ├── main.jsx        نقطة التشغيل
    ├── App.jsx         المتجر (الأقسام، السلة، المفضلة، المقارنة، الأخبار)
    ├── Admin.jsx       لوحة الإدارة وتسجيل الدخول
    ├── lib.js          الاتصال بـ Supabase والنصوص الإنجليزية
    └── styles.css      التصميم
```

## 1) إعداد Supabase (مرة واحدة)
1. أنشئ مشروع على supabase.com.
2. **Authentication > Sign In / Providers**: فعّل **Anonymous sign-ins** (عشان الزباين يبعتوا طلبات).
3. **Authentication > Users > Add user > Create new user**: اكتب إيميلك وكلمة سر قوية وفعّل **Auto Confirm User**. ده حساب الإدارة.
4. افتح `supabase.sql` وغيّر `YOUR_EMAIL@example.com` لنفس الإيميل ده بالظبط، ثم الصقه كله في **SQL Editor** واضغط Run.
5. **Project Settings > API**: انسخ **Project URL** و **anon public key**.

## 2) تشغيل على جهازك (اختياري)
```
cp .env.example .env     # حط القيمتين اللي نسختهم
npm install
npm run dev
```

## 3) الرفع على GitHub
```
git init
git add .
git commit -m "Alsafa store"
git branch -M main
git remote add origin https://github.com/USERNAME/alsafa.git
git push -u origin main
```
(أو من موقع GitHub: New repository ثم Upload files وارفع محتوى المجلد.) ملف `.env` مش هيترفع لأنه في `.gitignore`.

## 4) النشر على Vercel
1. vercel.com > Add New > Project > اختار المستودع. هيتعرف على Vite لوحده.
2. **Environment Variables**: ضيف `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` بنفس القيمتين.
3. Deploy. وبعدها من **Settings > Domains** ضيف دومينك.

## التحكم في إيميل وباسورد الإدارة
الدخول من `موقعك/#admin` (أو رابط "لوحة الإدارة" في آخر الصفحة). الحساب والصلاحية في مكانين في Supabase:

| عايز | اعمل إيه |
|---|---|
| تغيّر الباسورد | Authentication > Users > اضغط على المستخدم (⋯) > Send password recovery، أو احذفه وأضفه من جديد بباسورد جديد |
| تغيّر الإيميل | غيّره من Authentication > Users، وغيّره كمان في جدول `admins`: `update public.admins set email='الجديد@example.com' where email='القديم@example.com';` |
| تضيف أدمن تاني | أضفه في Users، ثم: `insert into public.admins(email) values ('x@example.com');` |
| تشيل أدمن | `delete from public.admins where email='x@example.com';` |

الإيميل لازم يكون في الاتنين: **Users** (للدخول) و **admins** (للصلاحية). لو دخلت بحساب مش في `admins` مش هتظهر لك اللوحة ومش هتقدر تعدّل حاجة.

## ملاحظات أمان
- الـ `anon key` مصمم يكون ظاهر في الموقع. الحماية الحقيقية في قواعد `supabase.sql`.
- ما تحطش `service_role key` في الكود أو في Vercel أبداً.
- فعّل CAPTCHA من Supabase لو جاتلك طلبات وهمية كتير.
