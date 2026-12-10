# بحريّة — Bahreya

موقع مطعم وكافيه عربي (RTL) بتصميم داكن فاخر، اتعمل كنموذج أعمال (portfolio demo).
Arabic RTL restaurant & cafe website — dark luxury look, mobile-first, plain HTML/CSS/JS with no backend.

**Live:** https://ahmed-aly-ai.github.io/bahreya/

## الصفحات

- `index.html` — الرئيسية: هيرو بصورة كبيرة، منيو بالصور في ٤ أقسام بالأسعار بالجنيه، معرض صور، فورم حجز ترابيزة بيبعت رسالة واتساب جاهزة، واللوكيشن والمواعيد مع خريطة.
- `login.html` — تسجيل دخول / إنشاء حساب (نموذج تجريبي، البيانات محلية في المتصفح).
- `account.html` — صفحة حجوزات المستخدم.

## بيانات الدخول التجريبية

| الحقل | القيمة |
| --- | --- |
| الإيميل | `ahmed@demo.com` |
| الباسورد | `ahmad` |

> **نموذج تجريبي:** مفيش سيرفر ولا قاعدة بيانات. الحسابات والحجوزات بتتخزن في `localStorage` على المتصفح بس، والحجز الفعلي بيتبعت للمطعم على واتساب كرسالة جاهزة.

## التقنية

- HTML + CSS + JavaScript خالص، بدون أي framework وبدون API مدفوع.
- خطوط Google Fonts: Amiri (عناوين) و IBM Plex Sans Arabic (نصوص).
- الصور مولّدة خصيصًا للمشروع.
- الخريطة: OpenStreetMap embed.

## تشغيل محلي

افتح `index.html` في المتصفح مباشرة، أو شغّل سيرفر بسيط:

```bash
python3 -m http.server 8000
```
