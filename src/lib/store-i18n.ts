import { CATEGORY_DESCRIPTIONS } from "$lib/store";

export type StoreLocale = "en" | "es" | "it" | "ar";

export type StorePermissionInfo = {
  label: string;
  description: string;
  icon: string;
  broad?: boolean;
};

const CATEGORY_NAMES_AR: Record<string, string> = {
  "AI-ML": "الذكاء الاصطناعي والتعلم الآلي",
  Database: "قواعد البيانات",
  "Desktop Environments": "بيئات سطح المكتب",
  Distributions: "التوزيعات",
  Development: "التطوير",
  DevOps: "DevOps",
  Education: "التعليم",
  Games: "الألعاب",
  Graphics: "الرسومات",
  Multimedia: "الوسائط المتعددة",
  Networking: "الشبكات",
  Productivity: "الإنتاجية",
  Science: "العلوم",
  Security: "الأمان",
  System: "النظام",
  Utilities: "الأدوات المساعدة",
  Web: "الويب",
};

const CATEGORY_DESCRIPTIONS_AR: Record<string, string> = {
  "AI-ML": "مساعدون محليون وأدوات نماذج ومساحات عمل للذكاء الاصطناعي.",
  Database: "برامج عميلة لقواعد البيانات وأدوات الاستعلام واستكشاف البيانات.",
  "Desktop Environments":
    "جلسات سطح مكتب كاملة تُثبّت وتُدار كحزم cpak.",
  Distributions: "توزيعات Linux كاملة لبيئات تطوير دائمة.",
  Development: "محرّرات وبيئات تطوير وحزم SDK وأدوات لبناء البرمجيات.",
  DevOps: "أدوات البنية التحتية والعمليات للأنظمة المحلية والبعيدة.",
  Education: "أدوات التعلّم واللغات والرياضيات وبرمجيات الفصول الدراسية.",
  Games: "ألعاب ومشغّلات ومحاكيات وأدوات للألعاب.",
  Graphics: "أدوات إبداعية للصور والعمل ثلاثي الأبعاد والإنتاج الرقمي.",
  Multimedia: "أدوات الصوت والفيديو والتسجيل وتشغيل الوسائط.",
  Networking: "أدوات التواصل والوصول عن بُعد والمزامنة والشبكات.",
  Productivity: "أدوات الكتابة والملاحظات والعمل المكتبي والتنظيم اليومي.",
  Science: "أدوات البحث والفلك والكيمياء وتحليل البيانات.",
  Security: "برامج إدارة كلمات المرور والأدوات التي تحمي بياناتك.",
  System: "أدوات العتاد والمحاكاة الافتراضية ومرافق نظام سطح المكتب.",
  Utilities: "أدوات مفيدة تؤدي مهمة واحدة بإتقان.",
  Web: "متصفّحات وتطبيقات مبنية حول الويب.",
};

const PERMISSION_AR: Record<string, { label: string; description: string }> = {
  displayX11: {
    label: "شاشة X11 معزولة",
    description: "يعرض نوافذ التطبيق عبر شاشة توافق X11 خاصة.",
  },
  socketX11: {
    label: "شاشة X11",
    description: "يعرض نوافذ التطبيق عبر X11.",
  },
  socketWayland: {
    label: "شاشة Wayland",
    description: "يعرض نوافذ التطبيق عبر Wayland.",
  },
  socketPulseAudio: {
    label: "الصوت",
    description: "يشغّل ويسجّل الصوت عبر خدمة صوت سطح المكتب.",
  },
  socketSessionBus: {
    label: "خدمات سطح المكتب",
    description: "يتواصل مع الخدمات في جلسة سطح المكتب الحالية.",
  },
  socketSystemBus: {
    label: "خدمات النظام",
    description: "يتواصل مع الخدمات المتاحة للنظام كله.",
  },
  socketSshAgent: {
    label: "وكيل SSH",
    description: "يستخدم بيانات اعتماد SSH التي تديرها الجلسة الحالية.",
  },
  socketCups: {
    label: "الطباعة",
    description: "يرسل المستندات إلى الطابعات المهيأة على الجهاز.",
  },
  socketGpgAgent: {
    label: "وكيل GPG",
    description: "يستخدم مفاتيح GPG التي تديرها الجلسة الحالية.",
  },
  socketAtSpiBus: {
    label: "إمكانية الوصول",
    description: "يعمل مع خدمات إمكانية الوصول في سطح المكتب.",
  },
  socketBluetooth: {
    label: "Bluetooth",
    description: "يتواصل مع خدمة Bluetooth في الجهاز.",
  },
  bluetooth: {
    label: "Bluetooth",
    description: "يتواصل مع BlueZ فقط عبر وسيط خاص.",
  },
  deviceDri: {
    label: "أجهزة الرسومات",
    description: "يستخدم رسومات معجّلة بالعتاد.",
  },
  deviceKvm: {
    label: "المحاكاة الافتراضية",
    description: "يستخدم المحاكاة الافتراضية بالعتاد عبر KVM.",
  },
  deviceShm: {
    label: "الذاكرة المشتركة",
    description: "يستخدم جهاز الذاكرة المشتركة في الجهاز.",
  },
  deviceAlsa: {
    label: "أجهزة ALSA",
    description: "يصل إلى أجهزة الصوت مباشرة.",
  },
  deviceVideo: {
    label: "أجهزة الفيديو",
    description: "يصل إلى الكاميرات وأجهزة التقاط الفيديو.",
  },
  deviceFuse: {
    label: "FUSE",
    description: "ينشئ أنظمة ملفات في فضاء المستخدم.",
  },
  deviceTun: {
    label: "TUN/TAP",
    description: "ينشئ واجهات شبكة افتراضية.",
  },
  deviceUsb: {
    label: "أجهزة USB",
    description: "يصل إلى أجهزة USB المتصلة بالجهاز.",
  },
  deviceSerial: {
    label: "المنافذ التسلسلية",
    description: "يتواصل مع اللوحات والأجهزة عبر منفذ تسلسلي.",
  },
  deviceAll: {
    label: "أجهزة النظام",
    description: "يصل إلى أجهزة النظام التي تتطلبها ميزات العتاد والألعاب.",
  },
  notification: {
    label: "الإشعارات",
    description: "يعرض إشعارات سطح المكتب.",
  },
  openURI: {
    label: "فتح الروابط",
    description: "يفتح روابط الويب والتطبيقات على الجهاز.",
  },
  filePicker: {
    label: "الملفات المختارة",
    description:
      "يفتح منتقي الملفات الأصلي ويمنح فقط العناصر التي اختارها المستخدم.",
  },
  filesystem: {
    label: "الملفات",
    description: "يقرأ أو يكتب في مجلدات الجهاز المختارة.",
  },
  network: {
    label: "الشبكة",
    description: "يتصل بالشبكات المحلية والإنترنت.",
  },
  process: {
    label: "عمليات الجهاز",
    description: "يشارك فضاء أسماء عمليات الجهاز.",
  },
  userNamespaces: {
    label: "بيئات عزل متداخلة",
    description: "ينشئ فضاءات أسماء مستخدم لبيئات عزل التطبيقات المتداخلة.",
  },
  asRoot: {
    label: "صلاحيات root داخل الحاوية",
    description: "يشغّل التطبيق بصلاحيات root داخل حاويته.",
  },
  hostActions: {
    label: "خدمات الجهاز",
    description: "يستخدم القدرات المدرجة من مزوّد cpak المدمج.",
  },
  allowedHostCommands: {
    label: "تكامل قديم مع الجهاز",
    description:
      "يستخدم حقل بيان أقدم يُحوَّل إلى أذونات محددة النوع أثناء التثبيت.",
  },
};

const ACCESS_LABELS_AR: Record<string, string> = {
  "read-only": "للقراءة فقط",
  "read-write": "للقراءة والكتابة",
};

const FILE_PICKER_LABELS_AR: Record<string, string> = {
  openFile: "فتح الملفات",
  openFolder: "فتح المجلدات",
  saveFile: "حفظ الملفات",
  persistent: "وصول دائم",
  containingFolder: "سياق مجلد اختياري",
};

const FLATHUB_LINK_LABELS_AR: Record<string, string> = {
  "Flathub page": "صفحة Flathub",
  Website: "الموقع الإلكتروني",
  "Source code": "الكود المصدري",
  "Report a problem": "الإبلاغ عن مشكلة",
};

const FLATHUB_LINK_LABELS_ES: Record<string, string> = {
  "Flathub page": "Página de Flathub",
  Website: "Sitio web",
  "Source code": "Código fuente",
  "Report a problem": "Informar de un problema",
};

const FLATHUB_LINK_LABELS_IT: Record<string, string> = {
  "Flathub page": "Pagina Flathub",
  Website: "Sito web",
  "Source code": "Codice sorgente",
  "Report a problem": "Segnala un problema",
};

export function localizeCategory(name: string, locale: StoreLocale | string) {
  return locale === "ar" ? (CATEGORY_NAMES_AR[name] ?? name) : name;
}

export function localizeCategoryDescription(
  name: string,
  locale: StoreLocale | string,
  fallback = "",
) {
  if (locale === "ar") {
    return CATEGORY_DESCRIPTIONS_AR[name] ?? fallback;
  }
  return CATEGORY_DESCRIPTIONS[name] ?? fallback;
}

export function localizePermission(
  key: string,
  locale: StoreLocale | string,
  base: StorePermissionInfo,
): StorePermissionInfo {
  if (locale !== "ar") return base;
  const translated = PERMISSION_AR[key];
  return translated ? { ...base, ...translated } : base;
}

export function localizeAccessMode(
  mode: string,
  locale: StoreLocale | string,
) {
  if (locale !== "ar") return mode.replace("-", " ");
  return (
    ACCESS_LABELS_AR[mode] ??
    (mode.includes("read-write")
      ? "للقراءة والكتابة"
      : mode.includes("read-only")
        ? "للقراءة فقط"
        : mode.replace("-", " "))
  );
}

export function localizeFilePickerLabel(
  key: string,
  locale: StoreLocale | string,
  base: string,
) {
  return locale === "ar" ? (FILE_PICKER_LABELS_AR[key] ?? base) : base;
}

export function localizeFlathubLinkLabel(
  label: string,
  locale: StoreLocale | string,
) {
  if (locale === "ar") return FLATHUB_LINK_LABELS_AR[label] ?? label;
  if (locale === "es") return FLATHUB_LINK_LABELS_ES[label] ?? label;
  if (locale === "it") return FLATHUB_LINK_LABELS_IT[label] ?? label;
  return label;
}
