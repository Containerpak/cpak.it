---
title: الأتمتة والخدمات
description: استخدم مخرجات JSON والتحديثات غير التفاعلية والتنسيق ودورة حياة الخدمات الصريحة في البرامج النصية.
tags: [automation, services, ci]
section: operations
order: 50
---

# الأتمتة والخدمات

تعيد أوامر cpak حالة خروج تشير إلى الفشل عندما تتعذر العملية المطلوبة. ينبغي للبرامج النصية التحقق أولًا من حالة الخروج، واستخدام مخرجات JSON حيثما يتيحها الأمر.

## الحالة القابلة للقراءة آليًا

```bash
cpak doctor --json
cpak list --json
cpak update --json
cpak gc --json
cpak alias list --json
```

استخدم مخرجات JSON للتحقق من الحالة وللأتمتة. أما الجداول الموجهة للبشر فهي للعرض.

## التحديثات دون إشراف

```bash
cpak update --non-interactive --json
```

يرفض الأمر أي تحديث يطلب أذونات إضافية. ويخرج بخطأ إذا فشل تحديث حزمة واحدة أو أكثر أو رُفض، مع إبقاء نتائج العمليات المستقلة الناجحة ظاهرة في المخرجات.

## تشغيل عدة تطبيقات

يبدأ `cpak orchestrate` عدة تطبيقات مثبّتة، ويمكنه تحديد تبعيات بدء التشغيل:

```bash
cpak orchestrate \
  --depends-on frontend=backend \
  --delay 2 \
  --retries 2 \
  backend frontend
```

أضف `--health` عندما يستطيع كل تطبيق يبدأه الأمر الاستجابة لأمر فحص الصحة. ولا تستخدم `--ignore-errors` إلا إذا كان بدء التطبيقات اللاحقة آمنًا بعد فشل تطبيق سابق.

## دورة حياة الخدمة

يسجل `cpak service enable` أمرًا خاصًا بتطبيق، ويبدأه، ويثبت أفضل آلية إقلاع متاحة:

```bash
cpak service enable api github.com/example/app \
  --service server \
  --restart on-failure \
  --health "/usr/bin/example health"
```

لا يتطلب مدير خدمات cpak وجود systemd أو D-Bus. بل يستخدم خدمات systemd للمستخدم أو cron أو XDG autostart وفقًا لإمكانات الجهاز، ويبلغك عندما لا تتاح الاستعادة إلا بعد تسجيل الدخول. اقرأ [خدمات التطبيقات المستمرة](/docs/services) لمعرفة سلوك الإقلاع والتبعيات وملفات البيئة والأسرار وأوامر دورة الحياة.

استخدم أوامر حالة بيئة التشغيل في البرامج النصية:

```bash
cpak ps --json
cpak status github.com/example/app --instance api --json
cpak inspect github.com/example/app --instance api
cpak health github.com/example/app --instance api --json
```

يعيد `cpak health` حالة خروج تشير إلى الفشل إذا كانت بيئة التشغيل المحددة متوقفة أو غير سليمة أو ما زالت قيد البدء.

## السجلات والمثيلات

تتيح المثيلات المسماة للأتمتة فصل عمليات التشغيل المتكررة للحزمة نفسها:

```bash
cpak run --instance worker-a github.com/example/worker worker
cpak logs --instance worker-a --follow github.com/example/worker
cpak stop --instance worker-a github.com/example/worker
```

احتفظ بحالة خروج الأمر وبالسجلات المحيطة بالتشغيل الفاشل. وتنقل cpak نتيجة العملية الفرعية في الأوامر التي تنتظر التطبيق.

## فحوص الحزم في CI

استخدم `cpak validate` و`cpak lock` و`cpak test` في CI الخاص بالحزمة بعد نشر صورة OCI. وأدرج اختبارًا للصورة المنشورة عبر cpak.

نفّذ بناء صور الإنتاج في CI. تغطي أوامر التطوير المحلية التحقق من الحزمة واختبارها بصريًا. ويوقّع سير عمل النشر كل معمارية مدعومة وينتجها.
