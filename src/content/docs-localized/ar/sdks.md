---
title: حزم SDK وأدوات التطوير
description: تحزيم سلاسل أدوات لغات البرمجة بصفتها إضافات اختيارية للمحرّرات.
tags: [sdk, addons, development]
section: packages
order: 60
---

# حزم SDK وأدوات التطوير

ينمذج cpak حزم SDK على هيئة حزم إضافات (addons)؛ إذ يصرّح المحرّر عن أصول SDK التي يدعمها، ثم يفعّل كل مستخدم سلاسل الأدوات التي يحتاج إليها في ذلك المحرّر فحسب.

## تفعيل حزمة SDK رسمية

ثبّت حزمتي المحرّر وSDK، ثم فعّل الإضافة:

```bash
cpak install github.com/containerpak/vscode
cpak install github.com/containerpak/sdk-go
cpak addon enable github.com/containerpak/vscode github.com/containerpak/sdk-go
```

تشمل حزم SDK الرسمية الحالية كلًّا من Go وNode LTS، وتصدّر مسارات أوامرها المعتادة، بما في ذلك روابط التوافق التي تعتمد عليها الأدوات التي تتوقع وجود الملفات التنفيذية في `/usr/bin` أو `/usr/local/bin`.

```bash
cpak install github.com/containerpak/sdk-node-lts
cpak addon enable github.com/containerpak/vscode github.com/containerpak/sdk-node-lts
```

شغّل VS Code عبر cpak بعد تعديل الإضافات المختارة؛ وستتمكن الطرفية المدمجة فيه وملحقاته من رؤية الملفات التنفيذية لحزم SDK المفعَّلة داخل بيئة الحزمة نفسها.

## إنشاء حزمة SDK

حزمة SDK هي حزمة بيان من الإصدار الثالث (manifest v3). وتحتوي صورتها على سلسلة الأدوات، بينما تبقى حالة المحرّر لدى التطبيق الأب. صرّح عن كل أمر قد تستدعيه الأدوات الأخرى:

```json
{
  "$schema": "https://raw.githubusercontent.com/Containerpak/cpak/v2/schema/manifest-v3.json",
  "manifest_version": "3.0",
  "name": "Example SDK",
  "description": "Example language tools for cpak development environments.",
  "version": "1.0.0",
  "image": "ghcr.io/example/sdk-example@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "binaries": ["/usr/local/bin/example", "/usr/local/bin/examplefmt"],
  "desktop_entries": [],
  "dependencies": [],
  "addons": [],
  "addon_provider": {
    "id": "example",
    "slot": "sdk.example",
    "mode": "exclusive",
    "exports": {
      "path": ["/usr/local/bin"]
    }
  },
  "idle_time": 0,
  "override": {
    "filesystem": [{ "path": "home", "access": "read-write" }],
    "network": true
  }
}
```

يتيح منفذ المزوّد (provider slot) للمحرّر اكتشاف حزمة SDK المثبّتة دون تثبيت مسارات نظام ملفاتها بشكل ثابت في الشيفرة. استخدم الوضع `exclusive` للإصدارات البديلة من سلسلة الأدوات الواحدة، والوضع `multiple` عندما يُراد للمزوّدين العمل جنبًا إلى جنب. وصدّر مسارات الملفات التنفيذية والمكتبات وملفات الترويسة وpkg-config وCMake غير القياسية بدلًا من نسخ روابط توافق إلى الحزمة الأب.

تبقى مجموعة أذونات الحزمة الأب هي المرجع الحاسم بعد تركيب حزمة SDK، أمّا بيان حزمة SDK فيصف سلوكها عند التشغيل المستقل وسطح التحقق الخاص بها.

## اختبار حزمة SDK

تحقق أولًا من الحزمة بمفردها:

```bash
cpak test cpak.json --binary /usr/local/bin/example -- --version
```

ثم اختبرها بصفتها إضافة مفعَّلة داخل كل محرّر مدعوم. افتح صدفة تسجيل دخول (login shell) وصدفة غير مسجِّلة للدخول، لأن المحرّرات ومهام البناء لا تهيّئ دائمًا البيئة نفسها.

وبالنسبة إلى حزمة SDK الخاصة بلغة برمجة، صرّف مشروعًا مصغّرًا وشغّله، وتحقق من عمليات الاستيراد والمصرّفات والعمليات الفرعية ومسارات المخرجات إلى جانب أمر عرض الإصدار.

## تحديثات الإصدارات

حدّث الصورة وإصدار البيان والتوثيق وفحوص التكامل المستمر (CI) معًا، وانشر كل معمارية معلَن عن دعمها. وأبقِ الوسم غير القابل للتغيير أو البصمة متاحَين لفترة كافية تتيح لملفات القفل وسجلات التراجع الوصول إلى المحتوى المختبَر.
