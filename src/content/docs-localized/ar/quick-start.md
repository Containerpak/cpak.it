---
title: البدء السريع
description: ثبّت وأطلق وحدّث وأزل أول تطبيق cpak لك.
tags: [basics, cli]
section: start
order: 20
---

# البدء السريع

يُعنوَن حزمة cpak بمستودع Git الخاص بها. يحتوي المستودع على عقد الحزمة، بينما يشير بيانها إلى صورة OCI التي تحتوي التطبيق.

## افحص بيئة التشغيل

```bash
cpak doctor
```

عالج الإخفاقات المطلوبة قبل المتابعة. وتصف التحذيرات ميزات الجهاز اختيارية لا يستطيع cpak تطبيقها على النظام الحالي.

## ثبّت تطبيقًا

ثبّت حزمة مباشرة من أصلها:

```bash
cpak install github.com/bottlesdevs/bottles
```

يحلّ cpak مرجع المستودع، ويتحقق من `cpak.json`، وينزّل طبقات الصور المفقودة حسب البصمة، ويثبّت التبعيات المعلنة، ولا يودع سجل الحزمة إلا بعد أن تصبح البيانات المجهّزة جاهزة.

يمكن للحزم أن تتبع فرعًا أو إصدارًا، أو أن تبقى مثبّتة على إيداع:

```bash
cpak install --branch main github.com/bottlesdevs/bottles
cpak install --release v1.0.0 github.com/example/app
cpak install --commit 0123456789abcdef github.com/example/app
```

## شغّله

يقبل الأمر أصل الحزمة وملفًا تنفيذيًا مُصدّرًا اختياريًا:

```bash
cpak run github.com/bottlesdevs/bottles bottles
```

تُمرَّر الوسائط بعد الملف التنفيذي إلى التطبيق كمتجه وسائط:

```bash
cpak run github.com/example/editor editor ./notes.txt
```

أنشئ اسمًا مستعارًا لأمر محلي أقصر:

```bash
cpak alias set bottles github.com/bottlesdevs/bottles
cpak run bottles bottles
```

## افحص التثبيت

```bash
cpak list
cpak list --json
cpak logs github.com/bottlesdevs/bottles
```

يفتح `cpak shell` واجهة أوامر تفاعلية داخل الحزمة المثبّتة. وتتلقى طبقات الحزمة نفسها والتركيبات المُهيّأة، ما يجعلها مفيدة للتشخيص.

## حدّث بأمان

```bash
cpak update github.com/bottlesdevs/bottles
cpak update
```

إذا طلب تحديث أذونات جديدة، يعرض الأمر التفاعلي الإضافات قبل تطبيقه. ويمكن للأتمتة رفض مثل هذه التغييرات باستخدام `cpak update --non-interactive`.

استعد الإصدار المثبّت السابق عندما يلزم التراجع عن تحديث:

```bash
cpak rollback github.com/bottlesdevs/bottles
```

## أزله

```bash
cpak remove github.com/bottlesdevs/bottles
```

يعثر الأمر على الفرع أو الإصدار أو الإيداع المثبّت الوحيد ويوقف حاوياته قبل الإزالة. وإذا كان أكثر من نسخة مثبّتة، فحدّد واحدة بـ `--branch` أو `--release` أو `--commit`.

تحتفظ الإزالة العادية بالدليل الرئيسي الخاص للتطبيق ومنح الملفات الدائمة. استخدم `cpak remove --purge github.com/bottlesdevs/bottles` عندما ينبغي حذف تلك أيضًا. ولا تُحذف أبدًا ملفات الجهاز المكشوفة عبر أذونات نظام الملفات. ويبقى جمع القمامة متاحًا للتخزين المشترك غير المستخدم وذاكرة التنزيل المؤقتة:

```bash
cpak gc --apply
```

تابع مع [مفاهيم cpak](/docs/concepts) لفهم كيف تترابط الأصول والصور والحالة والأذونات.
