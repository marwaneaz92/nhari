# نحرنا — مدير المهام اليومية

HTML + CSS + JavaScript خالص (بدون إطار عمل أو خادم). البيانات تُحفظ في localStorage.

## 1) تجربة نسخة الويب
افتح `www/index.html` في المتصفح مباشرة، أو: `npx serve www`.
في المتصفح تظهر التذكيرات كتنبيه داخل التطبيق (والتطبيق مفتوح فقط). **هذه ليست إشعارات أندرويد الأصلية.**

## 2) التحويل إلى APK (Capacitor)
```
npm install
npx cap add android
npx cap sync android
npx cap open android      # يفتح Android Studio ثم Build > Build APK
```
## 3) الإشعارات الأصلية
- `www/script.js` يستخدم `Capacitor.Plugins.LocalNotifications`: جدولة في الوقت المضبوط، تكرار يومي/أسبوعي/أيام مخصصة، أزرار غفوة 5/10/15 دقيقة داخل الإشعار، وتعمل والتطبيق مغلق.
- اقبل إذن الإشعارات عند أول تشغيل (أندرويد 13+). على أندرويد 12+ فعّل «المنبهات والتذكيرات» للتطبيق من إعدادات النظام لضمان الدقة.
- بعض الهواتف (Xiaomi/Huawei/Oppo) تتطلب استثناء التطبيق من «توفير البطارية».
- **النغمات:** ضع الملفات `bell.wav` و`chime.wav` و`alarm.wav` في `android/app/src/main/res/raw/` قبل البناء. قنوات الإشعار لا يمكن تغيير صوتها بعد إنشائها؛ لتعديل نغمة موجودة امسح بيانات التطبيق أو أعد تثبيته.
- أيقونة الإشعار: ضع `ic_stat_icon_config_sample` في `res/drawable` أو غيّر الاسم في `capacitor.config.json`.
- بعد أي تغيير في `www/` نفّذ `npx cap sync android`.
