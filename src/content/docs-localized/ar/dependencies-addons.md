---
title: الاعتماديات والإضافات
description: ربط الحزم المطلوبة والإضافات الاختيارية لكل تطبيق.
tags: [dependencies, addons, composition]
section: packages
order: 50
---

# الاعتماديات والإضافات

يمكن لحزمة cpak أن تتطلب حزمة أخرى أو تعرضها كإضافة اختيارية. وفي كلتا
الحالتين يبقى المكوّن في مستودعه وصورة OCI الخاصة به، لكنهما يختلفان في عقد
دورة الحياة وعقد بيئة التشغيل.

## الاعتماديات المطلوبة

تُثبَّت الاعتماديات مع الحزمة الأم. والوضع الافتراضي هو `nested`، الذي يبقي
الاعتمادية في بيئة العزل الخاصة بها ويتيح للحزمة الأم استدعاء الملفات التنفيذية
التي تصدّرها تلك الحزمة فقط.

```json
"dependencies": [
  {
    "origin": "github.com/containerpak/umu"
  }
]
```

تحصل العملية المتداخلة على تقاطع أذونات الحزمة الأم والاعتمادية. ولا يمكنها
الحصول على وصول إلى الجهاز لا تملكه الحزمة الأم.

الاعتمادية التي تحدّد `"mode": "layer"` مطلوبة أيضًا، لكن طبقات نظام ملفاتها
تُركَّب تحت صورة الحزمة الأم بدلًا من ذلك. استخدم هذا الوضع عندما يجب أن ترى
الحزمة الأم ملفات الاعتمادية مباشرةً في بيئة التشغيل الخاصة بها.

يمكن للاعتمادية أن تختار فرعًا أو إصدارًا أو التزامًا. ويحلّ `cpak lock` المخطط
الكامل ويسجّل بصمات صور غير قابلة للتغيير.

### Bottles وUMU

تعلن Bottles عن UMU كاعتمادية متداخلة. ويتطلب تكامل UMU مشغّل UMU، لذا يثبّته
cpak مع Bottles ويعرض أمره المعلن عبر وسيط الحزمة المتداخلة.

لا يتغير شيء بالنسبة إلى مستخدمي Bottles عند إدخال إضافات اختيارية في مواضع
أخرى. ويبقى UMU مطلوبًا، وينطلق في بيئة cpak الخاصة به، ويتبع عقد الأذونات
المشترك مع Bottles.

## الإضافات الاختيارية

تسهم الإضافة بطبقات في حزمة أم مدعومة. وتبقى الحزمة الأم قابلة للاستخدام
بدونها.

```json
"addons": [
  "github.com/containerpak/sdk-go",
  "github.com/containerpak/sdk-node-lts"
]
```

الإضافة التي لا تحتوي على بيانات وصفية للمزوّد تخضع لاختيار صريح بالتفعيل أو التعطيل.
أما إضافة المزوّد فتصبح متاحة بمجرد تثبيتها وإدراج الحزمة الأم لأصلها. ويؤلّف
التشغيل التالي اعتماديات الطبقات المطلوبة والحزمة الأم والمزوّدين النشطين وفق
ترتيب البيان.

يؤدي تعطيل إضافة إلى إزالة طبقاتها من عرض بيئة التشغيل التالي. ولا يعيد كتابة
صورة الحزمة الأم ولا ينسخ ملفات إلى دليل بيانات التطبيق. ويمكن لإضافة مثبَّتة
واحدة أن تخدم عدة حزم أم، مع احتفاظ كل منها باختيارها الخاص.

## خانات المزوّد

يخبر المزوّد cpak بالقدرة التي توفّرها الإضافة. وتجمع الخانة الحزم التي يمكنها
شغل الدور نفسه، بينما يتحكم الوضع في عدد ما يمكن أن يكون نشطًا منها.

```json
"addon_provider": {
  "id": "jdk25",
  "slot": "sdk.java",
  "mode": "exclusive",
  "exports": {
    "path": ["/opt/jdk/bin"],
    "library_path": ["/opt/jdk/lib"],
    "include_path": ["/opt/jdk/include"],
    "pkg_config_path": ["/opt/jdk/lib/pkgconfig"],
    "cmake_prefix_path": ["/opt/jdk"],
    "environment": ["JAVA_HOME=/opt/jdk"]
  }
}
```

تفعّل الخانة `exclusive` مزوّدًا واحدًا. ويكون أول مزوّد متاح هو الافتراضي حتى
يختار المستخدم مزوّدًا آخر. أما الخانة `multiple` فتفعّل كل مزوّد مثبَّت، وهو ما
يناسب المجموعات مثل أدوات توافق Steam. ويجب أن يستخدم المزوّدون في الخانة
الواحدة الوضع نفسه.

مسارات التصدير هي مسارات مطلقة داخل الحزمة المؤلَّفة. ويضيفها cpak في مقدمة
`PATH` و`LD_LIBRARY_PATH` و`LIBRARY_PATH` و`CPATH` و`PKG_CONFIG_PATH`
و`CMAKE_PREFIX_PATH` حسب ما يناسب. وتضبط المُدخلات تحت `environment` أزواج
`NAME=value` صريحة بعد تأليف المسارات.

## إدارة الإضافات

اعرض الإضافات التي تدعمها حزمة مثبَّتة:

```bash
cpak addon list github.com/containerpak/vscode
cpak addon list --json github.com/containerpak/vscode
```

افحص الخانات ومزوّديها المثبَّتين:

```bash
cpak addon slots github.com/containerpak/vscode
cpak addon providers github.com/containerpak/vscode
cpak addon providers github.com/containerpak/vscode sdk.go
```

اختر مزوّدًا واحدًا لخانة حصرية بواسطة معرّف المزوّد أو أصله:

```bash
cpak addon use github.com/containerpak/vscode sdk.go tinygo
```

فعّل إضافة واحدة لتلك الحزمة أو عطّلها:

```bash
cpak addon enable github.com/containerpak/vscode github.com/containerpak/sdk-go
cpak addon disable github.com/containerpak/vscode github.com/containerpak/sdk-go
```

يسجّل بيان الحزمة التوليفات التي يدعمها ناشرها. ومع ذلك يمكن للمستخدم إضافة حزمة
أخرى عن قصد، مع تحمّله مسؤولية تلك التوليفة المحلية:

```bash
cpak addon enable --anyway github.com/example/editor github.com/example/sdk
```

يُبلّغ `addon list` بما إذا كان كل خيار مثبَّتًا ومفعَّلًا. ويؤدي تفعيل إضافة إلى
تثبيتها عند الحاجة. أما تعطيلها فلا يُبقي الحزمة المستقلة إلا عندما تستخدمها حزمة أم أخرى
أخرى. ويمنع cpak أيضًا إزالتها ما دامت مفعَّلة لحزمة أم مثبَّتة.

تحتفظ الإضافات بنسخها ودورة حياة تحديثها الخاصة. وتظهر الإضافة المحدَّثة في المرة
التالية التي تبدأ فيها حزمتها الأم.

## مثال Steam

يدعم Steam أدوات الأداء وبنايات التوافق كإضافات اختيارية:

```json
"addons": [
  "github.com/containerpak/gamemode",
  "github.com/containerpak/gamescope",
  "github.com/containerpak/mangohud",
  "github.com/containerpak/proton-ge",
  "github.com/containerpak/protosoda"
]
```

يمكن للمستخدمين تفعيل الأدوات التي يريدونها فقط:

```bash
cpak addon enable github.com/containerpak/steam github.com/containerpak/mangohud
cpak addon enable github.com/containerpak/steam github.com/containerpak/protosoda
```

تضيف MangoHud وGamescope وGameMode أوامر ومكتبات وبيانات وصفية لبيئة التشغيل إلى
نظام ملفات Steam المؤلَّف. وهي تعمل مع خيارات التشغيل التي يستخدمها Steam بالفعل:

```text
mangohud %command%
gamescope -- %command%
gamemoderun %command%
```

تثبّت GE-Proton وProtoSoda أدلة أدوات التوافق الخاصة بها في نظام الملفات
المؤلَّف. ويكتشفها Steam عبر `STEAM_EXTRA_COMPAT_TOOLS_PATHS`، فتظهر البنايات
المفعَّلة في محدّد التوافق لديه دون أن تُنسخ إلى دليل بيانات Steam.

### تمرير الإضافات إلى pressure-vessel

يشغّل Steam الألعاب داخل pressure-vessel من Valve، وهو يستبدل `/usr` ببيئة تشغيل
Steam المختارة. وتربط حزمة Steam جذر cpak المؤلَّف الخاص بها ببيئة التشغيل
المتداخلة تلك:

```sh
export PATH="$CPAK_ROOTFS/usr/bin:$CPAK_ROOTFS/usr/games:$PATH"
export STEAM_EXTRA_COMPAT_TOOLS_PATHS="$CPAK_ROOTFS/usr/share/steam/compatibilitytools.d"
export VK_ADD_LAYER_PATH="$CPAK_ROOTFS/usr/share/vulkan/implicit_layer.d"
export PRESSURE_VESSEL_FILESYSTEMS_RO="$CPAK_ROOTFS/usr"
```

يحدّد `CPAK_ROOTFS` الجذر المؤلَّف النشط. ومعظم التطبيقات لا تحتاج إلى هذا الجسر.
وهو مطلوب عندما تبدأ حزمة أم حاوية أخرى أو بيئة تشغيل أخرى تخفي المسارات التي
توفّرها إضافاتها.

## تحزيم إضافة

الإضافة هي حزمة cpak عادية لها أصل Git وبيان وصورة وسجل إصدارات خاص بها. وتُدرج
الحزمة الأم أصول الإضافات المدعومة في `cpak.json`؛ وتملك الإضافة كل ملف تسهم
به. أضف `addon_provider` عندما ينبغي أن يكتشف cpak الحزمة تلقائيًا أو يعرض
مسارات بيئة تشغيل غير قياسية.

ضع الملفات حيث تتوقع الحزمة الأم اكتشافها بالفعل. فيمكن للأوامر استخدام
`/usr/bin`، وللمكتبات استخدام أدلة مكتبات المنصة، وللمكوّنات الإضافية (plugins)
استخدام مسار خاص بالحزمة الأم. وإذا كان الاكتشاف يحتاج إلى متغير بيئة، فعرّفه في
الحزمة الأم بحيث يُحلّ مقابل `CPAK_ROOTFS` عند الضرورة.

أبقِ مسارات الإضافات منفصلة قدر الإمكان. وتتبع الإضافات النشطة الترتيب الوارد في
بيان الحزمة الأم، وعند توفير حزمتين المسار نفسه تفوز الطبقة اللاحقة في الترتيب.

استخدم عائلة المنصة المُصانة نفسها التي تستخدمها الحزمة الأم، ما دامت تناسب
الحزمة. وتُخزَّن طبقات OCI المتطابقة مرة واحدة بحسب بصمتها، لذا لا تضيف القاعدة
المشتركة نسخة أخرى إلى المخزن المحلي.

تستخدم الإضافة أذونات الجهاز الفعلية للحزمة الأم ما دامت مركَّبة داخلها. أما
الأذونات الواردة في بيان الإضافة فتُطبَّق عند تشغيل الإضافة بمفردها؛ ولا يمكنها
توسيع سياسة الحزمة الأم.

اختبر الحالتين قبل النشر:

```bash
cpak addon enable github.com/example/parent github.com/example/addon
cpak run github.com/example/parent parent-command
cpak addon disable github.com/example/parent github.com/example/addon
cpak run github.com/example/parent parent-command
```

يجب أن يثبت اختبار التفعيل أن الحزمة الأم تكتشف الملفات المساهَم بها. ويجب أن
يثبت اختبار التعطيل أن الحزمة الأم ما زالت تبدأ وأن الإضافة غير موجودة.

## اختيار العلاقة

استخدم اعتمادية متداخلة لأداة مطلوبة ينبغي أن تحتفظ ببيئة العزل الخاصة بها.
واستخدم اعتمادية طبقة للملفات المطلوبة التي يجب أن تظهر داخل نظام ملفات الحزمة
الأم. واستخدم إضافة عندما تعمل الحزمة الأم بدونها ويكون الاختيار بيد المستخدم.
