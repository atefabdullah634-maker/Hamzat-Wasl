# حل مشكلة PHP - طرق بديلة لتشغيل Backend

## ❌ المشكلة
```
php : The term 'php' is not recognized...
```
**السبب:** PHP غير مثبت أو غير موجود في PATH

---

## ✅ الحل 1: استخدام XAMPP (الأسهل)

### الخطوة 1: نقل المشروع لـ htdocs

**انسخ المجلد كله:**
```
من: E:\Hamzat Wasl
إلى: C:\xampp\htdocs\hamzat-wasl
```

### الخطوة 2: تشغيل XAMPP
1. افتح XAMPP Control Panel
2. شغل **Apache**
3. شغل **MySQL**

### الخطوة 3: إنشاء قاعدة البيانات
1. افتح: `http://localhost/phpmyadmin`
2. اضغط "New"
3. اسم قاعدة البيانات: `hamzat_wasl`
4. Collation: `utf8mb4_unicode_ci`
5. اضغط Create

### الخطوة 4: استيراد البيانات
1. اختر قاعدة البيانات `hamzat_wasl`
2. اضغط تاب "Import"
3. اختر الملف: `C:\xampp\htdocs\hamzat-wasl\backend\database\schema.sql`
4. اضغط "Go"

### الخطوة 5: تعديل config.js
افتح: `C:\xampp\htdocs\hamzat-wasl\frontend\js\config.js`

**غير السطر ده:**
```javascript
const API_BASE_URL = 'http://localhost/hamzat-wasl/backend/api';
```

### الخطوة 6: افتح الموقع
```
http://localhost/hamzat-wasl/frontend/index.html
```

**✅ Backend شغال!**

---

## ✅ الحل 2: إضافة PHP للـ PATH

إذا عندك XAMPP بس PHP مش في PATH:

### في PowerShell (كـ Admin):
```powershell
$env:Path += ";C:\xampp\php"
[Environment]::SetEnvironmentVariable("Path", $env:Path, [System.EnvironmentVariableTarget]::User)
```

**أعد فتح PowerShell** وجرب:
```powershell
php -v
```

لو ظهرت النسخة → جرب تاني:
```powershell
cd "E:\Hamzat Wasl\backend"
php -S localhost:8000
```

---

## ✅ الحل 3: استخدام المسار الكامل

بدل `php` استخدم المسار الكامل:

```powershell
C:\xampp\php\php.exe -S localhost:8000
```

أو إذا WAMP:
```powershell
C:\wamp64\bin\php\php8.x.x\php.exe -S localhost:8000
```

---

## ✅ الحل 4: الاستمرار بدون Backend (Demo Mode)

الموقع بيشتغل حالياً بـ Demo Mode، يعني:
- ✅ 20 جملة متاحة
- ✅ البحث يشتغل
- ✅ كل المزايا شغالة
- ⚠️ البيانات محفوظة في الكود (مش قاعدة بيانات)

**لو عايز تكمل بدون Backend:**
الموقع جاهز للاستخدام كما هو! فقط افتح:
```
E:\Hamzat Wasl\frontend\index.html
```

---

## 📝 أيهما أفضل؟

| الخيار | السهولة | المرونة | للتطوير | للإنتاج |
|--------|---------|---------|---------|---------|
| **XAMPP** | ⭐⭐⭐ | ⭐⭐⭐ | ✅ | ✅ |
| **PHP PATH** | ⭐⭐ | ⭐⭐⭐ | ✅ | ✅ |
| **Demo Mode** | ⭐⭐⭐ | ⭐ | ✅ | ❌ |

**للتعلم والتطوير:** XAMPP هو الأفضل
**للتجربة السريعة:** Demo Mode كافي

---

## � كيف أعرف إن Backend شغال؟

**اختبر الرابط ده في المتصفح:**
```
http://localhost/hamzat-wasl/backend/api/categories.php
```
(أو `http://localhost:8000/api/categories.php` إذا استخدمت php -S)

**لو شفت:**
```json
{
  "success": true,
  "data": [...]
}
```
**✅ Backend شغال بنجاح!**

**لو شفت:**
```
Database connection failed
```
**⚠️ قاعدة البيانات مش جاهزة - راجع الخطوات**

---

**أي طريقة عايز تستخدم؟** 🤔
