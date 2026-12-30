---
title: بناء صور OCI
description: إنتاج صور صغيرة متعددة المعماريات مع بناءات CI مخزّنة مؤقتًا، ومجاميع تحقق، وقوائم SBOM، وشهادات الإثبات.
tags: [images, ci, oci]
section: packages
order: 40
---

# بناء صور OCI

يستهلك cpak صور OCI القياسية. ضمّن التطبيق ومكتبات بيئة تشغيله، وملفات سطح المكتب المُعلَنة، والأصول المطلوبة. وتبقى بيئة التشغيل الخاصة بـ cpak على الجهاز.

## استخدام مراحل متعددة

جمّع البرنامج أو فك ضغطه في مرحلة البناء، ثم انسخ ناتج التشغيل إلى مرحلة نهائية نظيفة:

```dockerfile
FROM golang:1.26-bookworm AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -o /out/example ./cmd/example

FROM debian:13-slim
COPY --from=build /out/example /usr/bin/example
ENTRYPOINT ["/usr/bin/example"]
```

تبقى أدوات البناء وذاكرات التخزين المؤقت لمدير الحزم خارج الصورة النهائية. وهذا مهم حتى عند مشاركة الطبقات، لأن كل بايت فريد لا يزال يحتاج إلى تنزيل وتخزين مرة واحدة.

## النشر عبر GitHub Actions

تُبنى حزم Containerpak الرسمية صورها في GitHub Actions. يقوم سير العمل النموذجي بنشر `amd64` و`arm64`، ويستخدم ذاكرة GitHub Actions المؤقتة، ويرفق الإثبات وقائمة SBOM:

```yaml
name: Publish

on:
  push:
    branches: [main]
    paths:
      - Containerfile
      - cpak.json
      - .github/workflows/publish.yml

permissions:
  contents: read
  packages: write
  attestations: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-qemu-action@v3
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.repository_owner }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: .
          file: Containerfile
          platforms: linux/amd64,linux/arm64
          push: true
          pull: true
          tags: ghcr.io/example/example:main
          cache-from: type=gha
          cache-to: type=gha,mode=max
          provenance: mode=max
          sbom: true
```

أضِف فحوصات خاصة بالتطبيق بعد البناء. تحقّق من كل معمارية يعلن سير العمل نشرها.

أبقِ `pull: true` عندما تتبع الصورة النهائية وسم منصة. فهذا يجعل البناء يحسم بصمة المنصة الحالية حتى لو كانت ذاكرة GitHub Actions المؤقتة تحتوي على أساس أقدم.

## الصور الأساسية

اختر أساسًا مُصانًا يوفّر ABI وحزم بيئة التشغيل التي يتوقعها تطبيقك. توفّر مستودعا `images` و`wine` في Containerpak بيئات قابلة لإعادة الاستخدام للحزم الرسمية ذات الاحتياجات المشتركة. وتبقى حمولات التطبيقات في صور حزمها.

اجعل إصدار التوزيع صريحًا. فوسم التوزيع المتحرك قد يستبدل المكتبات دون مراجعة مقابلة للحزمة.

| الصورة                                    | توزيع الأساس | الاستخدام المقصود                                                                                                         | الوصفة                                                                                                            |
| ----------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `ghcr.io/containerpak/foundation:main`    | Ubuntu 26.04 | أساس Ubuntu مثبّت من طبقة واحدة، مع الشهادات وسياسة APT الخاصة بـ cpak                                                   | [`platform/foundation`](https://github.com/Containerpak/images/blob/main/platform/foundation/Containerfile)       |
| `ghcr.io/containerpak/base:main`          | Ubuntu 26.04 | اسم توافق للأساس                                                                                                          | [`platform/base`](https://github.com/Containerpak/images/blob/main/platform/base/Containerfile)                   |
| `ghcr.io/containerpak/locales:main`       | Ubuntu 26.04 | بيانات اللغات المُترجَمة التي يختارها cpak وقت التثبيت؛ وليست أساسًا للتطبيقات                                            | [`platform/locales`](https://github.com/Containerpak/images/blob/main/platform/locales/Containerfile)             |
| `ghcr.io/containerpak/mesa64:main`        | Ubuntu 26.04 | بيئة تشغيل 64 بت لـ OpenGL وVulkan وWayland والخطوط الشائعة                                                              | [`platform/mesa64`](https://github.com/Containerpak/images/blob/main/platform/mesa64/Containerfile)               |
| `ghcr.io/containerpak/mesa-multilib:main` | Ubuntu 26.04 | `mesa64` مع مكتبات رسوميات 32 بت                                                                                          | [`platform/mesa-multilib`](https://github.com/Containerpak/images/blob/main/platform/mesa-multilib/Containerfile) |
| `ghcr.io/containerpak/mesa:main`          | Ubuntu 26.04 | بيئة رسوميات Multilib مع Mesa وأدوات سطر أوامر Vulkan                                                                    | [`platform/mesa`](https://github.com/Containerpak/images/blob/main/platform/mesa/Containerfile)                   |
| `ghcr.io/containerpak/gtk3:main`          | Ubuntu 26.04 | تطبيقات سطح مكتب GTK 3 مع الصوت ورسوميات 64 بت                                                                           | [`platform/gtk3`](https://github.com/Containerpak/images/blob/main/platform/gtk3/Containerfile)                   |
| `ghcr.io/containerpak/webkitgtk:main`     | Ubuntu 26.04 | تطبيقات GTK 3 التي تستخدم WebKitGTK 4.1                                                                                   | [`platform/webkitgtk`](https://github.com/Containerpak/images/blob/main/platform/webkitgtk/Containerfile)         |
| `ghcr.io/containerpak/gtk4:main`          | Ubuntu 26.04 | تطبيقات سطح مكتب GTK 4                                                                                                    | [`platform/gtk4`](https://github.com/Containerpak/images/blob/main/platform/gtk4/Containerfile)                   |
| `ghcr.io/containerpak/adwaita:main`       | Ubuntu 26.04 | تطبيقات GTK 4 التي تستخدم libadwaita                                                                                      | [`platform/adwaita`](https://github.com/Containerpak/images/blob/main/platform/adwaita/Containerfile)             |
| `ghcr.io/containerpak/webkitgtk6:main`    | Ubuntu 26.04 | تطبيقات GTK 4 وlibadwaita التي تستخدم WebKitGTK 6                                                                         | [`platform/webkitgtk6`](https://github.com/Containerpak/images/blob/main/platform/webkitgtk6/Containerfile)       |
| `ghcr.io/containerpak/desktop:main`       | Ubuntu 26.04 | بيئة تشغيل سطح مكتب كاملة للتطبيقات التي تحتاج GTK 3 وGTK 4 وlibadwaita وWebKitGTK 4.1                                    | [`platform/desktop`](https://github.com/Containerpak/images/blob/main/platform/desktop/Containerfile)             |
| `ghcr.io/containerpak/gtk:main`           | Ubuntu 26.04 | اسم توافق للصورة `desktop`؛ ينبغي أن تختار الحزم الجديدة فرعًا مُرقّمًا من GTK                                             | [`platform/gtk`](https://github.com/Containerpak/images/blob/main/platform/gtk/Containerfile)                     |
| `ghcr.io/containerpak/wine:main`          | Ubuntu 26.04 | مكتبات الجهاز لصور التطبيقات التي توفّر Wine أو Proton، بما في ذلك رسوميات 32 بت والصوت والإدخال والوسائط المتعددة        | [`Containerpak/wine`](https://github.com/Containerpak/wine/blob/main/Containerfile)                               |

تتبع صور SDK التقسيم نفسه:

| الصورة                                    | الاستخدام المقصود                                              | الوصفة                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `ghcr.io/containerpak/base-sdk:main`      | بيئة بناء عامة لـ C وC++                                       | [`sdk/base`](https://github.com/Containerpak/images/blob/main/sdk/base/Containerfile)           |
| `ghcr.io/containerpak/mesa64-sdk:main`    | ملفات رؤوس الرسوميات 64 بت وأدوات البناء                      | [`sdk/mesa64`](https://github.com/Containerpak/images/blob/main/sdk/mesa64/Containerfile)       |
| `ghcr.io/containerpak/mesa-sdk:main`      | ملفات رؤوس الرسوميات Multilib والأدوات                         | [`sdk/mesa`](https://github.com/Containerpak/images/blob/main/sdk/mesa/Containerfile)           |
| `ghcr.io/containerpak/gtk3-sdk:main`      | ملفات رؤوس التطوير لـ GTK 3                                    | [`sdk/gtk3`](https://github.com/Containerpak/images/blob/main/sdk/gtk3/Containerfile)           |
| `ghcr.io/containerpak/webkitgtk-sdk:main` | ملفات رؤوس التطوير لـ GTK 3 وWebKitGTK 4.1                      | [`sdk/webkitgtk`](https://github.com/Containerpak/images/blob/main/sdk/webkitgtk/Containerfile) |
| `ghcr.io/containerpak/gtk4-sdk:main`      | ملفات رؤوس التطوير لـ GTK 4 وlibadwaita                        | [`sdk/gtk4`](https://github.com/Containerpak/images/blob/main/sdk/gtk4/Containerfile)           |
| `ghcr.io/containerpak/desktop-sdk:main`   | SDK كامل لـ GTK 3 وGTK 4 وlibadwaita وWebKitGTK 4.1              | [`sdk/desktop`](https://github.com/Containerpak/images/blob/main/sdk/desktop/Containerfile)     |
| `ghcr.io/containerpak/gtk-sdk:main`       | اسم توافق للصورة `desktop-sdk`                                 | [`sdk/gtk`](https://github.com/Containerpak/images/blob/main/sdk/gtk/Containerfile)             |

يتبع الوسم `main` البناء الحالي للمنصة. أما `ubuntu-26.04` فيتبع البناء الحالي لإصدار Ubuntu ذلك. وتحدّد وسوم مثل `ubuntu-26.04.20260814.3` و`sha-<revision>` حالة منصة منشورة واحدة، وهي مناسبة للبناءات القابلة للتكرار.

تُعرّف صور المنصة الرسمية صورة اللغة المطابقة في إعدادات OCI الخاصة بها. يقرأ cpak لغة المستخدم، ويستورد المجلدات المُترجَمة المطلوبة فقط، ويضيف الطبقة المشتركة الناتجة إلى التطبيق. وتحتفظ الحزم بكتالوجات ترجماتها الخاصة، ولا تحتاج إلى تضمين `locales-all`.

يحدد اختيار التوزيع ABI وإصدارات المكتبات المتاحة للتطبيق. اختر أصغر أساس يتطابق أصلًا مع البرنامج، وثبّت صورة التطبيق النهائية بالبصمة عبر cpak، وراجِع تحديثات الأساس في CI قبل نشرها.

ثبّت مكتبات بيئة التشغيل الإضافية ونظّف APT في الطبقة نفسها:

```dockerfile
FROM ghcr.io/containerpak/gtk3:ubuntu-26.04

RUN apt-get update && \
    apt-get install -y libexample1 && \
    cpak-clean-junk
```

تعطّل سياسة APT الخاصة بالمنصة بالفعل الحزم الموصى بها والمقترحة، والاحتفاظ بالحزم المُنزَّلة، والأدلة، وتقارير الحزم، ووثائق البناء. لا تستبدل هذه السياسة، ولا تثبّت `locales-all` في كل صورة تطبيق. احتفظ بكتالوجات ترجمة التطبيق داخل الحزمة؛ إذ يوفّر cpak لغة الجهاز المُترجَمة عبر طبقة اللغات المشتركة.

## تخطيط الطبقات

اجمع محتوى بيئة التشغيل الثابت قبل محتوى التطبيق الذي يتغير كثيرًا. فسجلات OCI وcpak تعنون الطبقات بالبصمة، لذلك يمكن لطبقات الأساس غير المتغيرة أن تُشارَك بين حزم كثيرة وتُحفظ عبر التحديثات.

تجنّب خطوة `RUN` عملاقة واحدة إذا كانت تُبطل محتوى بيئة التشغيل غير المرتبط عند تحديث التطبيق. وتجنّب أيضًا طبقات صغيرة كثيرة لا وجود لها إلا لتكرار أوامر الصدفة فرديًا. قسّم عند الحدود التي يُرجَّح أن تتغير بشكل مستقل.

## تصميم إزالة التكرار على مستويين

لا تفيد صور الأساس المشتركة في اتساق البناء فقط. فـ cpak يخزّن طبقات OCI حسب البصمة، لذا تعيد التطبيقات المبنية على الأساس نفسه غير المتغير استخدام طبقة واحدة مُنزَّلة ومخزّنة. ولا تُفكّ طبقة جديدة إلا عندما تكون بصمتها غائبة.

يبث cpak الطبقة الجديدة مباشرة إلى مخزن محتوى FVS العام. ويقسّم FVS محتويات الملفات إلى كتل تحددها المحتويات، ويعيد استخدام الكتل التي تشير إليها طبقة أخرى. وهذا يلتقط النطاقات المتطابقة حتى لو وضعتها صورتان في ملفات مختلفة أو أنتجتا بصمات OCI مختلفة.

```text
OCI digest match     -> reuse the complete layer
New OCI layer        -> verify and decode as one stream
FVS block match      -> reference the existing content block
Unique block         -> store one new content block
```

يعيد المستوى الأول استخدام الأسس المستقرة وحدود الطبقات المتطابقة. ويجد المستوى الثاني المحتوى المتكرر عبر تخطيطات طبقات مختلفة. ويعملان تلقائيًا أثناء سحب الصورة. وينتج الاستيراد الناجح الاحتفاظ بتمثيل FVS الذي تستخدمه الحزم المثبّتة.

بالنسبة للسجلات وشبكات CDN التي تحافظ على استجابات نطاقات البايتات، يتيح `zstd:chunked` لـ cpak قراءة جدول محتويات الطبقة أولًا، ثم تخطي نطاقات الملفات المضغوطة التي يوجد محتواها الكامل في FVS. يستخدم cpak تدفقًا كاملًا واحدًا لمخزن بارد، ولا يتحول إلى النطاقات إلا عندما يجعل المحتوى المعروف ذلك أرخص. ويبقى السحب العادي بصيغة gzip أو zstd البديل التلقائي. اقرأ [اختيار سجل OCI وتشغيله](/docs/registries) قبل تفعيله في CI.

## الأصول الخارجية

فضّل تنزيل مدخلات البناء في CI والتحقق من مجموع التحقق الذي يوفّره المورّد قبل استخدامها. وإذا كان لا بد من تثبيت أصل على جهاز المستخدم، فصرّح به عبر `runtime_sources` مع عنوان HTTPS الخاص به، وحجمه الدقيق، وSHA-256، ومثبّت من نوع `tar` أو `dpkg` أو `deb-extract` أو `rpm` أو `file`. وهذا هو الحد الصحيح أيضًا عندما يسمح المورّد للمستخدمين بتنزيل التطبيق لكنه لا يسمح لـ Store بإعادة نشر حمولته. راجع [مصادر بيئة التشغيل](/docs/runtime-sources) للاطلاع على عقود الأرشيف والملفات وفحوصات CI.

## التحقق من النتيجة

بعد نشر الصورة:

```bash
cpak validate cpak.json
cpak lock cpak.json
cpak test cpak.json
```

شغّل ملفًا ثنائيًا واحدًا مُعلنًا على الأقل. وتحتاج حزم سطح المكتب أيضًا إلى تشغيل بصري حقيقي عبر cpak على كل مسار عرض مدعوم.
