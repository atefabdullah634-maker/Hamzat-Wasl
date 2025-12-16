# استخدام النموذج المخصص - Avatar.glb

## ✅ الخطوات المطلوبة:

### 1️⃣ تأكد من المجلد

**المسار الصحيح:**
```
c:\xampp\htdocs\Hamzat-Wasl\frontend\models\avatar.glb
```

إذا المجلد `models` مش موجود، اعمله:
```powershell
mkdir "c:\xampp\htdocs\Hamzat-Wasl\frontend\models"
```

### 2️⃣ ضع الملف

انسخ ملف `avatar.glb` إلى المجلد `models`

### 3️⃣ افتح الصفحة الجديدة

```
http://localhost/Hamzat-Wasl/frontend/communication-3d.html
```

---

## 🎮 كيف يعمل النموذج

### إذا كان النموذج يحتوي على Animations:

الكود سيحملها تلقائياً! افتح Console (F12) وشوف:
```
Available animations: ["wave", "sit", "welcome", ...]
```

### ربط الإشارات بالـ Animations:

افتح `js/app.js` وعدل في function `playPhrase`:

```javascript
window.playPhrase = function(phrase) {
    if (avatarController) {
        // مثال: ربط الجملة باسم الـ animation
        let animName = 'wave'; // Default
        
        if (phrase.title_ar.includes('أهلا')) {
            animName = 'welcome'; // اسم الـ animation في النموذج
        } else if (phrase.title_ar.includes('تفضل')) {
            animName = 'sit';
        }
        // ... إلخ
        
        avatarController.playAnimation(animName, phrase.title_ar);
    }
};
```

---

## 📐 ضبط حجم ووضع النموذج

إذا النموذج ظهر **كبير جداً** أو **صغير جداً**:

افتح `js/avatar-3d.js` واضبط السطر:
```javascript
const scale = 2 / maxDim; // غير الرقم 2 حسب الحاجة
```

إذا النموذج **مش في المنتصف**:
```javascript
this.avatar.position.set(0, -1, 0); // اضبط y
```

إذا عايز **تدويره**:
```javascript
this.avatar.rotation.y = Math.PI; // دوران 180 درجة
```

---

## 🎬 أسماء الـ Animations المقترحة

إذا كنت بتصمم النموذج في Blender أو أي برنامج، استخدم الأسماء دي:

- `welcome` - أهلاً بك
- `sit` - تفضل بالجلوس
- `wait` - انتظر
- `thank` - شكراً
- `yes` - نعم
- `no` - لا
- `give` - هات
- `point` - التوقيع هنا
- `money` - ادفع
- `receive` - استلم

---

## 🐛 حل المشاكل

### المشكلة: "فشل تحميل النموذج"

**الحلول:**
1. تأكد من وجود الملف: `frontend/models/avatar.glb`
2. تأكد من اسم الملف صحيح (حروف صغيرة)
3. افتح الصفحة من `localhost` مش من File
4. تأكد من صيغة الملف `.glb` (مش `.gltf`)

### المشكلة: النموذج أسود أو مظلم

**الحل:** المشكلة في الـ Materials:
- تأكد إن النموذج عنده materials
- في Blender، تأكد إن استخدمت Principled BSDF
- صدّر بـ "Export GLTF 2.0" مع Materials

### المشكلة: الـ Animations مش بتشتغل

**الحل:**
- افتح Console وشوف الـ animations المتاحة
- تأكد إن أسماء الـ animations في الكود تطابق أسماء animations في النموذج
- في Blender، تأكد إن عملت Bake للـ animations قبل التصدير

---

## 📝 ملاحظات مهمة

1. ملف `.glb` هو أفضل من `.gltf` (كل شيء في ملف واحد)
2. حجم الملف يفضل ما يكونش أكبر من 5MB
3. إذا النموذج معقد جداً، هيأثر على الأداء
4. Three.js بيدعم animations من Blender بشكل كامل

---

**جاهز للاستخدام! 🎉**

افتح: `http://localhost/Hamzat-Wasl/frontend/communication-3d.html`
