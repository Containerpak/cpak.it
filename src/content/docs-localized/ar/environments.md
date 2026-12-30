---
title: البيئات الدائمة
description: إنشاء بيئات Linux قابلة للتعديل من حزم التوزيعات، والاحتفاظ بحالتها، وإدارة أذوناتها وعملياتها.
tags: [environment, distributions, shell, permissions]
section: operations
order: 15
---

# البيئات الدائمة

تحوّل بيئة cpak حزمة مثبَّتة إلى مساحة عمل مسمّاة قابلة للتعديل. وتستخدم حزم التوزيعات هذه الواجهة لتوفير Fedora وUbuntu وDebian وArch Linux وopenSUSE وأنظمة سطر أوامر كاملة أخرى دون استبدال بيئة تشغيل cpak.

تظل الحزمة تحدّد القاعدة غير القابلة للتغيير ومصدر التحديث ومجموعة الأذونات القصوى. وتضيف البيئة طبقتها الدائمة القابلة للكتابة ومجلدها المنزلي الخاص. وتبقى الحزم المثبَّتة والإعدادات والملفات بعد توقف البيئة أو إعادة تشغيل الجهاز.

## إنشاء بيئة والدخول إليها

ثبّت حزمة التوزيعة أولًا. فالبيئة مرتبطة بهوية تلك الحزمة المثبَّتة:

```bash
cpak install github.com/containerpak/archlinux
cpak environment create --name arch --origin github.com/containerpak/archlinux
cpak environment shell --environment arch
```

يقبل `--environment` الاسم أو المعرّف الذي يعرضه `cpak environment list`. والأسماء غير حساسة لحالة الأحرف ويجب أن تكون فريدة.

يشغّل إجراء الصدفة `sh -i` افتراضيًا. واختر أمرًا آخر ومرّر وسائطه بعد وسائط الإجراء:

```bash
cpak environment shell --environment arch --command /bin/bash -- -l
```

لا يمكن تشغيل بيئة من شيفرة داخل حزمة أخرى. فهي مساحة عمل لمستخدم الجهاز، وليست وسيلة لحزمة أن تحصل على صلاحية حزمة أخرى.

## الحالة الدائمة والتحديثات

يؤدي إيقاف البيئة إلى إنهاء حاويتها النشطة مع الاحتفاظ بالطبقة القابلة للكتابة والمجلد المنزلي الخاص وقاعدة بيانات مدير الحزم والبيانات الوصفية للبيئة:

```bash
cpak environment stop --environment arch
```

وعند الدخول إليها مجددًا تُستخدم الحالة نفسها. ويؤدي تحديث حزمة التوزيعة المثبَّتة إلى نقل البيئة إلى نسخة الحزمة الجديدة مع الاحتفاظ بطبقتها القابلة للكتابة:

```bash
cpak update github.com/containerpak/archlinux
cpak environment shell --environment arch
```

ولا تحذف البيئة إلا عندما لا تعود هناك حاجة إلى حزمها المثبَّتة وبياناتها:

```bash
cpak environment delete --environment arch
```

يوقف الحذف حاويتها ويزيل البيانات الوصفية للبيئة والطبقة القابلة للكتابة وبيانات التطبيق الخاصة. لكنه لا يزيل تثبيت حزمة التوزيعة نفسها.

## فحص البيئات

```bash
cpak environment list
cpak environment inspect --environment arch
cpak environment inspect --environment arch --json
```

يعرض `list` الاسم وأصل الحزمة والنسخة ومعرّف البيئة الثابت. ويطبع `inspect` السجل المختار. واستخدم `--json` للأتمتة.

## سياسة الأذونات

تبدأ البيئة بالسياسة الفعلية لحزمتها المثبَّتة. ويمكن لسياستها المحلية إزالة أذونات، لكنها لا تستطيع إضافة أي شيء يتجاوز ذلك الحدّ.

اطبع سياسة البيئة الحالية وحدّ الحزمة كلًا على حدة:

```bash
cpak environment policy --environment arch
cpak environment permissions --environment arch
```

لتضييق البيئة، احفظ كائن تجاوز كاملًا وطبّقه:

```json
{
  "network": false,
  "hostNetwork": false,
  "filesystem": [],
  "env": []
}
```

```bash
cpak environment policy --environment arch --policy policy.json
```

استخدم `--policy -` لقراءة كائن JSON من الإدخال القياسي. ويؤدي تطبيق سياسة إلى إيقاف البيئة النشطة حتى تبدأ الصدفة التالية بالحدود الجديدة. وتُرفض أي سياسة توسّع أذونات الحزمة المثبَّتة.

## العمليات والإشارات

يقتصر فحص العمليات على البيئة الجارية المختارة:

```bash
cpak environment processes --environment arch
cpak environment processes --environment arch --json
cpak environment signals
cpak environment signal --environment arch --pid 1234 --signal TERM
```

يجب أن ينتمي معرّف PID إلى تلك البيئة. وتُعرض أسماء الإشارات المدعومة عبر `cpak environment signals`؛ وتُرفض الإشارات الرقمية العشوائية أو غير المعروفة.

## تصدير التطبيقات إلى سطح مكتب الجهاز

يمكن للبيئة أن تنشر أحد تطبيقاتها في قائمة تطبيقات الجهاز. أنشئ ملف JSON يحتوي
على الاسم الظاهر والأمر الذي يُشغَّل داخل البيئة:

```json
{
  "name": "Example",
  "description": "Example application",
  "command": "/usr/bin/example"
}
```

استخدم المسار المطلق لملف `.desktop` داخل البيئة معرّفًا للتطبيق:

```bash
cpak environment export-application --environment arch \
  --application /usr/share/applications/example.desktop \
  --application-data application.json
cpak environment application-exports --environment arch
```

يُرجع `application-exports` بيانات بصيغة JSON. ويقبل الحقل الاختياري `icon_png`
صورة PNG مرمَّزة بـ base64. وأزل المُشغِّل المصدَّر دون تغيير البيئة:

```bash
cpak environment unexport-application --environment arch \
  --application /usr/share/applications/example.desktop
```

## تعليمات خاصة بالحزمة

اقرأ صفحة الحزمة في [متجر cpak](/store/Distributions) قبل إنشاء بيئة. ويمكن لمشرفي التوزيعات نشر ملف `STORE-README.md` بجانب `cpak.json` يتضمن مدير الحزم الدقيق وأمر التحديث الأول وملاحظات تسجيل الدخول وحدود المعمارية لذلك الإصدار.
