---
title: حزمتك الأولى
description: أنشئ حزمة ببيان من الإصدار v3، وابنِ صورتها، واختبرها في متجر معزول.
tags: [packaging, tutorial]
section: packages
order: 10
---

# حزمتك الأولى

يحتاج مستودع الحزمة إلى صورة OCI وإلى `cpak.json`. ابدأ بتطبيق لسطر الأوامر حتى يمكن التحقق من كل جزء من الحزمة قبل إضافة التكامل مع سطح المكتب.

## إنشاء المستودع

```bash
mkdir hello-cpak
cd hello-cpak
git init
```

أنشئ ملف `Containerfile` ينسخ التطبيق إلى صورة صغيرة لبيئة التشغيل. ويجب أن يوجد كل مسار ثنائي معلن في البيان داخل الصورة النهائية.

```dockerfile
FROM debian:13-slim

RUN printf '#!/bin/sh\nprintf "Hello from cpak\\n"\n' > /usr/bin/hello-cpak \
    && chmod 0755 /usr/bin/hello-cpak

ENTRYPOINT ["/usr/bin/hello-cpak"]
```

ابنِ الصورة وانشرها باستخدام أي سير عمل لسجل OCI.

## توليد البيان

```bash
cpak init \
  --name "Hello cpak" \
  --description "Small package used to verify a cpak setup." \
  -v 1.0.0 \
  --image ghcr.io/your-name/hello-cpak@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef \
  --binary /usr/bin/hello-cpak
```

استبدل البصمة الواردة في المثال بالبصمة المعادة بعد نشر الصورة. يستخدم البيان المولَّد الإصدار `3.0`، ويتضمن عنوان URL الحالي للمخطط، ويترك `override` فارغًا لأن الأمر لا يحتاج إلى أي موارد من الجهاز.

## التحقق قبل التشغيل

```bash
cpak validate cpak.json
cpak lock cpak.json
cpak test cpak.json --binary /usr/bin/hello-cpak
```

يتحقق `cpak validate` من عقد البيان. ويحلّ `cpak lock` الحزمة الجذرية وتبعياتها إلى بصمات صور غير قابلة للتغيير. أما `cpak test` فيستخدم متجر cpak مؤقتًا، ويتحقق من الملفات الثنائية ومدخلات سطح المكتب المعلنة، ثم يشغّل الملف الثنائي المحدد عند طلب ذلك.

يستخدم المسار المؤقت متجرًا معزولاً ويتخطى تصدير عناصر سطح المكتب.

## إضافة تطبيق لسطح المكتب

انسخ ملف `.desktop` الخاص بالتطبيق وأيقونته إلى المسارات القياسية في الصورة النهائية، ثم أعلن ملف سطح المكتب:

```json
"desktop_entries": [
  "/usr/share/applications/com.example.Hello.desktop"
]
```

يجب أن يشير أمر `Exec` في مدخلة سطح المكتب إلى ملف ثنائي متاح في الحزمة. ويصدّر cpak مدخلة على الجهاز تشغّل التطبيق عبر أصله المثبّت وأذوناته الفعلية.

## اختبار مسار المطوّر

ينفذ `cpak dev` تثبيت الحزمة المعزول ويشغّل الملف الثنائي المحدد:

```bash
cpak dev cpak.json --binary /usr/bin/hello-cpak
```

استخدم `--origin` عندما تحتاج التبعيات النسبية إلى أصل الحزمة المستقبلي. واستخدم `--lock` لاختيار ملف قفل صراحةً.

## نشر المستودع

ادفع الصورة أولاً، ثم ادفع مستودع الحزمة. وبعد أن يصبح الوصول إلى `cpak.json` ممكنًا، يمكن لأي شخص تثبيت الحزمة باستخدام أصلها:

```bash
cpak install github.com/your-name/hello-cpak
```

إرسال الحزمة إلى الفهرس اختياري. اتبع إرشادات [النشر إلى المتجر](/docs/publishing) عندما تكون الحزمة جاهزة ليُعثر عليها على cpak.it.
