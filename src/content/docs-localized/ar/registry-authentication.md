---
title: مستودعات GitHub الخاصة وسجلات OCI
description: اربط بيانات اعتماد المصدر والصورة بأصل حزمة واحد دون استيراد تهيئة محرك الحاويات.
tags: [registry, authentication, security]
section: operations
order: 25
---

# مستودعات GitHub الخاصة وسجلات OCI

الوصول إلى مصدر الحزمة وإلى صورة OCI أمران منفصلان. فالمستودع الخاص على GitHub يحتاج طلب مصدر موثّقًا للحصول على `cpak.json`. والصورة الخاصة تحتاج مصادقة السجل. ويربط cpak كلا الشكلين بأصل حزمة واحد محدد تمامًا.

## مستودعات GitHub الخاصة

استخدم جلسة GitHub CLI الحالية عندما ينتمي `cpak.json` إلى مستودع خاص:

```bash
cpak auth login github.com/example/private-app --github
```

يقرأ cpak الرمز المميز المحفوظ لدى `gh auth`. وإذا لم توجد جلسة GitHub وكان الأمر تفاعليًا، يبدأ `gh auth login` في المتصفح بنطاق المستودع ونطاق قراءة الحزم. ولا يُقبل اعتماد المصدر المحفوظ إلا للأصل المحدد تمامًا `github.com/owner/repository`.

عندما يشير ذلك البيان الخاص إلى GHCR، يُربط اعتماد GitHub نفسه أيضًا بمستودع OCI المحدد تمامًا في مرجع الصورة. أما الصورة المستضافة في سجل آخر فتظل تحتاج تسجيل دخول منفصلًا للسجل.

لا يمكن الجمع بين `--github` و`--username` أو `--token` أو `--token-host`.

## سجلات OCI الخاصة

### خزّن اعتماد سجل

تستخدم المصادقة الأساسية اسم مستخدم وكلمة مرور:

```bash
cpak auth login github.com/example/private-app --username account
```

تحذف مصادقة الرمز المميز اسم المستخدم:

```bash
cpak auth login github.com/example/private-app --token
```

بالنسبة لـ GHCR، مرّر اسم مستخدم GitHub عبر `--username` وأدخل رمز وصول شخصيًا ككلمة مرور. راية `--token` مخصصة لرمز حامل (bearer) صادر عن السجل ولا يمكن الجمع بينها وبين اسم مستخدم.

يقرأ أمر تسجيل الدخول بيان الحزمة، ويحلّل مرجع صورتها، ويربط الاعتماد بالقيم الثلاث أدناه جميعًا:

- أصل الحزمة
- خادم السجل
- مسار مستودع OCI

لا يستطيع الاعتماد مصادقة أصل حزمة آخر أو مستودع آخر على السجل نفسه. ويربط عنصر Secret Service أيضًا اسم المستخدم وكل خادم رموز معتمد، لذا لا يمكن لتحرير البيانات الوصفية العامة إعادة توجيه سر موجود.

## تخزين الاعتمادات

يستخدم تسجيل الدخول التفاعلي Secret Service عندما يوفّره سطح المكتب. وعلى الجهاز بلا D-Bus أو مزوّد Secret Service، يخزّن cpak الاعتماد في دليل تهيئته الخاص. يستخدم الدليل الصلاحيات `0700` ويستخدم كل سر مُدار الصلاحيات `0600`. ويسجّل الربط العام المسار المُدار، لا كلمة المرور أو الرمز المميز.

لا يحتاج هذا المسار الاحتياطي إلى خدمة حلقة مفاتيح. ويبقي cpak ربطاته منفصلة عن تهيئة Docker وPodman وBuildah ومساعد اعتمادات الحاويات.

اسرد الربطات أو افحص أصلًا واحدًا:

```bash
cpak auth list
cpak auth status github.com/example/private-app
```

أزل أصلًا وسرّه المخزّن:

```bash
cpak auth logout github.com/example/private-app
```

## الأنظمة بلا واجهة

اقرأ السر من ملف عادي يملكه المستخدم بصلاحيات `0600`:

```bash
install -m 0600 /dev/null token.txt
cpak auth login github.com/example/private-app --token --secret-file token.txt
```

يمكن للملف نفسه أن يوفّر رمز GitHub للوصول إلى المصدر الخاص:

```bash
cpak auth login github.com/example/private-app --github --secret-file token.txt
```

يخزّن cpak مسار الملف المطلق في الربط ويقرأ السر من ذلك الملف لكل طلب سجل. وتحتوي البيانات الوصفية للربط على المسار فقط. أبقِ الملف في ذلك المسار بالمالك والصلاحيات نفسيهما. ويزيل `cpak auth logout` الربط ويترك الملف المملوك للمستخدم كما هو.

يمكن لبيئة تشغيل مؤتمتة حقن `CPAK_REGISTRY_AUTH_FILE`. يجب أن يكون ملف JSON مملوكًا للمستخدم الحالي وبصلاحيات `0600`:

```json
{
  "records": [
    {
      "origin": "github.com/example/private-app",
      "source_host": "github.com",
      "registry": "ghcr.io",
      "repository": "example/private-app",
      "username": "account",
      "password": "TOKEN"
    }
  ]
}
```

احذف `registry` و`repository` و`username` عندما يكون الرمز مخصصًا فقط لمصدر GitHub الخاص. وتستخدم مصادقة الحامل للسجل `access_token` بدلًا من `username` و`password`. ويُرفض أي إدخال يخلط الشكلين.

## خدمات الرموز

يقبل cpak تحديات السجل من نوعي Basic وBearer. وتُرسل الاعتمادات إلى خادم السجل افتراضيًا. والسجل الذي يستخدم خادم رموز منفصلًا يتطلب إدخالًا صريحًا في قائمة السماح:

```bash
cpak auth login github.com/example/private-app \
  --username account \
  --token-host auth.example.com
```

يجب أن تستخدم نقاط نهاية الرموز HTTPS، باستثناء سجلات الاسترجاع المستخدمة للتطوير المحلي. ولا يمكن لعمليات إعادة التوجيه حمل الاعتمادات إلى خادم آخر. وتبقى الرموز التي يُحصل عليها عبر تحدي السجل في الذاكرة حتى انتهاء صلاحيتها القصير.
