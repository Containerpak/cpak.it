---
title: خدمات التطبيقات المستمرة
description: شغّل أمرًا معلنًا للتطبيق في الخلفية، واستعده بعد تسجيل الدخول أو الإقلاع، وافحص صحته.
tags: [services, automation, observability, boot]
section: operations
order: 20
---

# خدمات التطبيقات المستمرة

خدمة cpak أمر تطبيق مسمى يديره النظام خارج الطرفية التفاعلية. تسجل cpak الحالة المطلوبة، وتبدأ الحزمة عبر بيئة العزل المعتادة، وتطبق سياسة إعادة تشغيل، وتستعيد الخدمات المفعّلة بعد تسجيل الدخول أو الإقلاع.

لا يتطلب مدير الخدمات systemd أو D-Bus. وتثبت cpak أفضل موائم إقلاع متاح على مستوى المستخدم بالترتيب التالي:

1. وحدة systemd للمستخدم مع تفعيل الاستمرار عندما يدعمها الجهاز؛
2. إدخال في crontab المستخدم باستخدام `@reboot`؛
3. وحدة systemd للمستخدم تبدأ بعد تسجيل الدخول؛
4. إدخال XDG autostart.

شغّل `cpak service setup` لتثبيت الموائم المحدد أو فحصه. ويبلغك الأمر عندما لا يستطيع الجهاز استعادة الخدمات إلا بعد تسجيل دخول تفاعلي.

## تعريف أمر للتطبيق

يمكن لمؤلفي الحزم منح أمر اسمًا ثابتًا في `cpak.json`:

```json
"binaries": ["/usr/bin/example"],
"services": {
  "server": {
    "binary": "/usr/bin/example",
    "arguments": ["serve", "--port", "3000"]
  }
}
```

يجب أن يظهر الملف التنفيذي للخدمة أيضًا في `binaries`. وتُمرر الوسائط كقيم منفصلة دون تحليل الصدفة.

شغّل الأمر المعرّف مباشرةً إذا لم يكن بحاجة إلى الاستمرار:

```bash
cpak run --service server github.com/example/app
```

## تفعيل خدمة

يسجل `cpak service enable` الخدمة ويبدأها فورًا:

```bash
cpak service enable app-prod github.com/example/app \
  --service server \
  --restart on-failure \
  --health "/usr/bin/example health"
```

الوسيط الأول هو اسم الخدمة المحلية، والثاني هو أصل الحزمة. استخدم `--service` لأمر يعلنه البيان، أو قدّم ملفًا تنفيذيًا مُصدّرًا ووسائطه بعد الأصل:

```bash
cpak service enable app-prod github.com/example/app \
  /usr/bin/example serve --port 3000
```

سياسات إعادة التشغيل هي `never` و`on-failure` و`always`. والقيمة الافتراضية هي `on-failure`. وتقبل فحوص الصحة إعدادات التأخير والفاصل الزمني وعدد المحاولات والمهلة عبر خيارات `--health-*` المناظرة.

تشير التبعيات إلى أسماء خدمات محلية أخرى، ويمكن تكرارها:

```bash
cpak service enable web github.com/example/web \
  --service server \
  --depends-on database \
  --depends-on cache
```

## البيئة والأسرار

مرّر قيم البيئة والملفات القابلة للتكرار عند تفعيل خدمة:

```bash
cpak service enable app-prod github.com/example/app \
  --service server \
  --env APP_ENV=production \
  --env-file /etc/example/app.env \
  --secret API_TOKEN=/etc/example/api-token
```

تحتوي ملفات البيئة على أسطر بصيغة `NAME=value`. ويُتجاهل السطر الفارغ وكل سطر يبدأ بـ `#`. وتتجاوز قيمة `--env` المباشرة الاسم نفسه إذا ورد في ملف البيئة. ويجب أن تكون الملفات مطلقة ومنتظمة وألا يتجاوز حجمها 1 MiB، كما أن الأسماء التي تبدأ بـ `CPAK_` محجوزة.

يجب أن يكون مصدر السر ملفًا مطلقًا ومنتظمًا يملكه المستخدم الحالي، وألا يكون رابطًا رمزيًا، وأن يمنع أذونات المجموعة والآخرين. وتُركّبه cpak للقراءة فقط في `/run/secrets/NAME`. ولا تُنسخ محتويات الأسرار مطلقًا إلى سجلات الخدمة ولا تطبعها أوامر الخدمة.

تتوفر خيارات `--env` و`--env-file` و`--secret` نفسها في `cpak run`.

## التحكم في الخدمة

```bash
cpak service list
cpak service status app-prod
cpak service logs app-prod
cpak service logs --lines 200 app-prod
cpak service restart app-prod
cpak service stop app-prod
cpak service start app-prod
cpak service disable app-prod
cpak service remove app-prod
```

يُبقي `disable` تعريف الخدمة ويمسح حالتها المطلوبة للتشغيل. أما `remove` فيحذف تعريف الخدمة. ولا يزيل أي من الأمرين الحزمة المثبتة أو بيانات تطبيقها.

## فحص حالة بيئة التشغيل كاملة

تجمع أوامر رصد بيئة التشغيل حالة الخدمة والحاوية والعملية ونتيجة فحص الصحة ووقت البدء والمنافذ التي تستمع إليها:

```bash
cpak ps
cpak ps --json
cpak status github.com/example/app --instance app-prod
cpak inspect github.com/example/app --instance app-prod
cpak health github.com/example/app --instance app-prod
```

يقبل `cpak status` و`cpak health` الخيار `--json`. أما `cpak inspect` فيعيد JSON دائمًا. وتؤدي نتيجة فحص الصحة الفاشلة إلى خروج `cpak health` بحالة فشل، لذا يمكن استخدامه مباشرةً مع مشرف أو برنامج نصي للنشر.

يعرض `cpak ps` المنافذ المستمعة بصيغة `host:PORT`. وهو يرصد الحالة الحالية ولا يغيّر شبكات الحزمة. وتظل الخدمة بحاجة إلى إذن الشبكة المعلن في حزمتها.
