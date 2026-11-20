import { useEffect, useState } from "react";

export type Lang = "ar" | "en";

export const LANG_KEY = "sc-lang";
const LANG_EVENT = "sc-lang-change";

export function getStoredLang(): Lang {
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    return v === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

export function setStoredLang(lang: Lang) {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: lang }));
}

function applyDir(lang: Lang) {
  const root = document.documentElement;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  root.lang = lang;
}

/** يطبّق الاتجاه فورًا عند فتح أي صفحة (قبل أول رسم قدر الإمكان). */
export function initLangDir() {
  applyDir(getStoredLang());
}

/** خطاف اللغة: يقرأ المحفوظة ويستمع لأي تبديل من أي صفحة ويضبط الاتجاه. */
export function useLang(): Lang {
  // البداية دائماً "ar" حتى يتطابق رسم الخادم مع المتصفح (تفادي كسر الترطيب)،
  // ثم تُقرأ اللغة المحفوظة بعد الترطيب وتُحدَّث الواجهة.
  const [lang, setLang] = useState<Lang>("ar");

  useEffect(() => {
    setLang(getStoredLang());
  }, []);

  useEffect(() => {
    applyDir(lang);
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<Lang>).detail;
      if (next === "ar" || next === "en") setLang(next);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_KEY) setLang(e.newValue === "en" ? "en" : "ar");
    };
    window.addEventListener(LANG_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(LANG_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [lang]);

  return lang;
}

/** نصوص الهيكل المشترك (الشريط العلوي والتذييل) */
export const CHROME_STR = {
  ar: {
    official: "الموقع الرسمي",
    back: "رجوع",
    tls: "تشفير طبقة النقل الآمنة",
    enc: "تشفير 256-بت",
    kyc: "معايير اعرف عميلك",
    protectedBy: "محميّة بنظام حماية شام كاش",
  },
  en: {
    official: "Official Website",
    back: "Back",
    tls: "TLS encryption",
    enc: "256-bit encryption",
    kyc: "KYC standards",
    protectedBy: "Protected by Sham Cash security",
  },
};

/** صفحة تبديل العملة */
export const SWAP_STR = {
  ar: {
    title: "تبديل العملة",
    subtitle: "جرّب تجربة التبديل من داخل هذا الهاتف الواقعي.",
    email: "البريد المسجّل:",
  },
  en: {
    title: "Currency Swap",
    subtitle: "Try the swap experience inside this realistic phone.",
    email: "Registered email:",
  },
};

/** صفحة استكمال الإجراءات */
export const COMPLETE_STR = {
  ar: {
    title: "استكمال الإجراءات",
    subtitle:
      "بقيت خطوات بسيطة لإتمام طلبك. سيصلك التوجيه التالي من فريق شام كاش خلال لحظات — لا حاجة لتحديث الصفحة.",
    email: "البريد المسجّل:",
  },
  en: {
    title: "Completing the Steps",
    subtitle:
      "A few simple steps remain to finish your request. The next instruction from the Sham Cash team will arrive shortly — no need to refresh the page.",
    email: "Registered email:",
  },
};

/** صفحة الانتظار */
export const PENDING_STR = {
  ar: {
    titleInfo: "مطلوب معلومات إضافية",
    titleWait: "بانتظار التحقق",
    subInfo: "يرجى مراجعة الرسالة أدناه من فريق المراجعة.",
    subWait: "جاري مراجعة طلبك، تُحدّث الصفحة تلقائياً فور الاعتماد.",
    stripInfo: "مطلوب إجراء",
    stripWait: "قيد المراجعة",
    noteTitle: "رسالة من فريق المراجعة",
    email: "البريد المسجّل:",
    verifying: "يتم التحقق من المعلومات المدخلة",
    pleaseWait: "يرجى الانتظار…",
  },
  en: {
    titleInfo: "Additional Information Required",
    titleWait: "Pending Verification",
    subInfo: "Please review the message below from the review team.",
    subWait: "Your request is being reviewed; the page updates automatically once approved.",
    stripInfo: "Action Required",
    stripWait: "Under Review",
    noteTitle: "Message from the review team",
    email: "Registered email:",
    verifying: "The entered information is being verified",
    pleaseWait: "Please wait…",
  },
};

/** صفحة الدردشة */
export const CHAT_STR = {
  ar: { title: "الدردشة مع فريق الدعم" },
  en: { title: "Chat with Support" },
};


/** صفحة الحظر */
export const BLOCKED_STR = {
  ar: {
    strip: "تم الحظر نهائياً",
    title: "تم حظر حسابك",
    subtitle: "تم حظر هذا الحساب من الوصول إلى الموقع بشكل نهائي بناءً على مراجعة الإدارة.",
    stepsTitle: "خطوات التواصل مع الدعم",
    stepsBadge: "٣ خطوات",
    nums: ["١", "٢", "٣"],
    steps: [
      { title: "راسل البريد الرسمي", hint: "تواصل مع فريق الدعم عبر البريد الرسمي للمنصّة." },
      { title: "اذكر بياناتك", hint: "ضمّن الرسالة بياناتك المسجّلة لتسريع المراجعة." },
      { title: "لا تُعِد المحاولة", hint: "الوصول مغلق بشكل نهائي حتى الردّ من الإدارة." },
    ],
  },
  en: {
    strip: "Permanently Blocked",
    title: "Your Account Has Been Blocked",
    subtitle: "This account has been permanently blocked from accessing the site based on an admin review.",
    stepsTitle: "How to Contact Support",
    stepsBadge: "3 steps",
    nums: ["1", "2", "3"],
    steps: [
      { title: "Email the official address", hint: "Contact the support team via the platform's official email." },
      { title: "Include your details", hint: "Add your registered details to speed up the review." },
      { title: "Do not retry", hint: "Access is permanently closed until the admin responds." },
    ],
  },
};

/** صفحة تجاوز المحاولات */
export const ATTEMPTS_STR = {
  ar: {
    strip: "موقوف مؤقتاً",
    title: "تم تجاوز عدد المحاولات",
    subtitle: "لقد تجاوزت عدد المحاولات المتكررة المسموح بها لحماية حسابك.",
    retryAfter: "إعادة المحاولة متاحة بعد",
    hms: "ساعة : دقيقة : ثانية",
    whyTitle: "لماذا تظهر هذه الرسالة؟",
    whyBadge: "٣ أسباب",
    nums: ["١", "٢", "٣"],
    reasons: [
      { title: "محاولات متكررة", hint: "رصدنا محاولات دخول متتابعة خلال فترة قصيرة." },
      { title: "إيقاف مؤقّت", hint: "تم إيقاف المحاولات حفاظاً على أمان حسابك." },
      { title: "بياناتك آمنة", hint: "لن تتأثر بياناتك أو طلبك السابق." },
    ],
    locked: "الصفحة مقفلة حتى انتهاء المهلة",
  },
  en: {
    strip: "Temporarily Suspended",
    title: "Too Many Attempts",
    subtitle: "You have exceeded the allowed number of repeated attempts to protect your account.",
    retryAfter: "You can try again in",
    hms: "hours : minutes : seconds",
    whyTitle: "Why are you seeing this?",
    whyBadge: "3 reasons",
    nums: ["1", "2", "3"],
    reasons: [
      { title: "Repeated attempts", hint: "We detected consecutive sign-in attempts in a short period." },
      { title: "Temporary hold", hint: "Attempts are paused to keep your account safe." },
      { title: "Your data is safe", hint: "Your data and previous request are not affected." },
    ],
    locked: "This page is locked until the cooldown ends",
  },
};

/** صفحة تسجيل الخروج من الأجهزة */
export const LOGOUT_STR = {
  ar: {
    alert: "يجب تسجيل الخروج من الجهاز الحالي أولاً",
    intro:
      "خطوة أمنية لاستكمال طلبك: سجّل الخروج من تطبيق شام كاش على جميع أجهزتك، ثم اضغط «تم تسجيل الخروج».",
    email: "البريد المسجّل:",
    steps: [
      "افتح تطبيق شام كاش من هاتفك.",
      "ادخل إلى الإعدادات ثم «الحساب» أو «الأمان».",
      "اضغط «تسجيل الخروج» وأكّد الخروج.",
      "كرّر الخطوة على باقي أجهزتك.",
    ],
    done: "تم تسجيل الخروج",
    doneIn: (s: number) => `تم تسجيل الخروج (${s})`,
    cooldownNote: (s: number) => `يمكنك التأكيد بعد ${s} ثانية لإتاحة وقت كافٍ للخروج.`,
    dialogTitle: "هل سجّلت الخروج من جميع الأجهزة؟",
    dialogDesc: "عند التأكيد يُرسل طلبك فوراً للمراجعة من قبل فريق شام كاش.",
    yes: "نعم",
    cancel: "إلغاء",
    toastOk: "تم التأكيد، طلبك الآن قيد المراجعة",
    toastErr: "تعذّر إرسال التأكيد",
    toastErrDesc: "تحقق من اتصالك بالإنترنت ثم أعِد المحاولة.",
  },
  en: {
    alert: "You must sign out of the current device first",
    intro:
      "A security step to complete your request: sign out of the Sham Cash app on all your devices, then tap \"I signed out\".",
    email: "Registered email:",
    steps: [
      "Open the Sham Cash app on your phone.",
      "Go to Settings, then \"Account\" or \"Security\".",
      "Tap \"Sign out\" and confirm.",
      "Repeat the step on your other devices.",
    ],
    done: "I signed out",
    doneIn: (s: number) => `I signed out (${s})`,
    cooldownNote: (s: number) => `You can confirm in ${s} seconds to allow enough time to sign out.`,
    dialogTitle: "Did you sign out of all devices?",
    dialogDesc: "Once confirmed, your request is sent immediately for review by the Sham Cash team.",
    yes: "Yes",
    cancel: "Cancel",
    toastOk: "Confirmed — your request is now under review",
    toastErr: "Could not send confirmation",
    toastErrDesc: "Check your internet connection and try again.",
  },
};

/** صفحة رمز التحقق */
export const OTP_STR = {
  ar: {
    title: "رمز التحقق",
    subtitle: "أدخل الرمز المكوّن من 6 أرقام الذي أرسلناه إلى هاتفك المسجّل.",
    ariaLabel: "رمز التحقق المكوّن من 6 أرقام",
    paste: "لصق الرمز من الرسالة",
    pasteErrTitle: "لا يوجد رمز في الحافظة",
    pasteErrMsg: "لم نجد رمزاً مكوّناً من 6 أرقام في الحافظة.",
    pasteErrHint: "افتح رسالة SMS، انسخ الرمز، ثم اضغط «لصق الرمز» مجدداً.",
    timeLeft: "الوقت المتبقي",
    expired: "انتهت صلاحية الرمز",
    confirm: "تأكيد الرمز",
    relogin: "لم يصلك الرمز؟ أعد تسجيل الدخول",
    toastSent: "تم إرسال رمز التحقق للمراجعة",
    toastExpired: "انتهت مهلة إدخال الرمز، سجّل الدخول من جديد",
    errRapidTitle: "محاولات متكررة بسرعة",
    errRapidMsg: (s: number) => `أرسلت الرمز للتو. انتظر ${s} ثانية قبل إعادة الإرسال.`,
    errRapidHint: "لا داعي للضغط عدة مرات؛ الرمز الذي كتبته أُرسل بالفعل.",
    errExpiredTitle: "انتهت صلاحية الرمز",
    errExpiredMsg: "مرّت مدة الرمز المسموح بها (5 دقائق).",
    errExpiredHint: "سجّل الدخول من جديد لتصلك رسالة برمز جديد.",
    errSendTitle: "تعذّر إرسال الرمز",
    errSendMsg: "لم يصل الرمز إلى خادمنا بسبب ضعف الاتصال.",
    errSendHint: "تأكد من اتصالك بالإنترنت ثم اضغط «تحقق» مرة أخرى.",
    errDigitsTitle: "أرقام فقط",
    errDigitsMsg: "رمز التحقق يتكوّن من 6 أرقام فقط.",
    errDigitsHint: "تجاهل الحروف والرموز، واكتب الأرقام الستة كما وصلتك في الرسالة.",
    errEmptyTitle: "لم تُدخل الرمز",
    errEmptyMsg: "لم تكتب أي رقم من رمز التحقق بعد.",
    errEmptyHint: "افتح رسالة SMS على هاتفك واكتب الأرقام الستة في الحقول أعلاه.",
    errShortTitle: "الرمز ناقص",
    errShortMsg: (n: number) => `كتبتَ ${n} أرقام فقط من أصل 6.`,
    errShortHint: "أكمل باقي الأرقام وسيتم التحقق تلقائياً فور اكتمال الرقم السادس.",
  },
  en: {
    title: "Verification Code",
    subtitle: "Enter the 6-digit code we sent to your registered phone.",
    ariaLabel: "6-digit verification code",
    paste: "Paste code from message",
    pasteErrTitle: "No code in clipboard",
    pasteErrMsg: "We couldn't find a 6-digit code in your clipboard.",
    pasteErrHint: "Open the SMS, copy the code, then tap \"Paste code\" again.",
    timeLeft: "Time remaining",
    expired: "Code expired",
    confirm: "Confirm Code",
    relogin: "Didn't receive the code? Sign in again",
    toastSent: "Verification code sent for review",
    toastExpired: "The code entry window expired — sign in again",
    errRapidTitle: "Attempts too fast",
    errRapidMsg: (s: number) => `You just sent the code. Wait ${s} seconds before resending.`,
    errRapidHint: "No need to tap multiple times; the code you typed was already sent.",
    errExpiredTitle: "Code expired",
    errExpiredMsg: "The allowed code window (5 minutes) has passed.",
    errExpiredHint: "Sign in again to receive a new code.",
    errSendTitle: "Could not send the code",
    errSendMsg: "The code didn't reach our server due to a weak connection.",
    errSendHint: "Check your internet connection, then tap \"Verify\" again.",
    errDigitsTitle: "Digits only",
    errDigitsMsg: "The verification code consists of 6 digits only.",
    errDigitsHint: "Ignore letters and symbols, and type the six digits as they arrived.",
    errEmptyTitle: "No code entered",
    errEmptyMsg: "You haven't typed any digit of the code yet.",
    errEmptyHint: "Open the SMS on your phone and type the six digits above.",
    errShortTitle: "Incomplete code",
    errShortMsg: (n: number) => `You typed only ${n} of 6 digits.`,
    errShortHint: "Complete the remaining digits; verification runs automatically on the sixth digit.",
  },
};

/** صفحة مراجعة الطلب */
export const REVIEW_STR = {
  ar: {
    title: "مراجعة طلب التوثيق",
    subtitle: "يبقى طلبك في هذه الصفحة حتى تصدر الإدارة قرار الاعتماد أو الرفض.",
    signOut: "خروج",
    loading: "جارٍ تحميل حالة الطلب...",
    noRequest: "لا يوجد طلب مرتبط بحسابك حتى الآن.",
    refLabel: "رقم الطلب",
    verifiedTitle: "تم توثيق حسابك بنجاح",
    verifiedDesc: "وافقت الإدارة على طلبك ويمكنك الآن استخدام كامل خدمات شام كاش.",
    rejectedTitle: "تم رفض الطلب",
    rejectedFallback: "لم يستوفِ الطلب شروط التوثيق. يمكنك التواصل مع الدعم.",
    needsInfoTitle: "مطلوب معلومات إضافية",
    needsInfoFallback: "يرجى تزويدنا بمستندات أوضح لإكمال المراجعة.",
    underReviewTitle: "طلبك قيد المراجعة",
    underReviewFallback: "يراجع فريق التوثيق بياناتك الآن. تُحدَّث هذه الصفحة تلقائياً فور صدور القرار.",
    nextStep: "المتابعة إلى الخطوة التالية",
    refresh: "تحديث الحالة",
    stages: [
      { label: "قيد المراجعة", text: "يقوم فريق التوثيق بمراجعة بياناتك حالياً." },
      { label: "يحتاج معلومات", text: "هناك ملاحظة من الفريق تحتاج معالجتها." },
      { label: "موثق", text: "تمت الموافقة على طلبك وتوثيق حسابك." },
    ],
  },
  en: {
    title: "Verification Request Review",
    subtitle: "Your request stays on this page until the admin issues an approval or rejection.",
    signOut: "Sign out",
    loading: "Loading request status...",
    noRequest: "No request is linked to your account yet.",
    refLabel: "Request number",
    verifiedTitle: "Your account has been verified",
    verifiedDesc: "The admin approved your request and you can now use all Sham Cash services.",
    rejectedTitle: "Request Rejected",
    rejectedFallback: "The request did not meet the verification requirements. You can contact support.",
    needsInfoTitle: "Additional Information Required",
    needsInfoFallback: "Please provide clearer documents to complete the review.",
    underReviewTitle: "Your request is under review",
    underReviewFallback: "The verification team is reviewing your data now. This page updates automatically once a decision is made.",
    nextStep: "Continue to the next step",
    refresh: "Refresh status",
    stages: [
      { label: "Under review", text: "The verification team is currently reviewing your data." },
      { label: "Needs info", text: "There is a note from the team that needs your attention." },
      { label: "Verified", text: "Your request was approved and your account verified." },
    ],
  },
};

/** تسميات شارة الحالة في صفحة المراجعة */
export const STATUS_LABELS = {
  ar: { under_review: "قيد المراجعة", needs_info: "يحتاج معلومات", verified: "موثق", rejected: "مرفوض" },
  en: { under_review: "Under review", needs_info: "Needs info", verified: "Verified", rejected: "Rejected" },
};

/** صفحة المحفظة (تم بنجاح) */
export const WALLET_STR = {
  ar: {
    notifications: "الإشعارات",
    wallet: "المحفظة",
    usd: "دولار",
    syp: "ليرة",
    hideBalance: "إخفاء الرصيد",
    send: "إرسال",
    receive: "استلام",
    services: ["بنوك", "فواتير", "مدفوعات", "حوالات", "خدماتي"],
    lastTransfers: "آخر التحويلات",
    nav: { account: "حسابي", services: "الخدمات", scan: "مسح", transfers: "التحويلات", home: "الرئيسية" },
  },
  en: {
    notifications: "Notifications",
    wallet: "Wallet",
    usd: "USD",
    syp: "SYP",
    hideBalance: "Hide balance",
    send: "Send",
    receive: "Receive",
    services: ["Banks", "Bills", "Payments", "Transfers", "My Services"],
    lastTransfers: "Recent Transfers",
    nav: { account: "Account", services: "Services", scan: "Scan", transfers: "Transfers", home: "Home" },
  },
};

/** صفحة تقديم طلب التوثيق */
export const VERIFY_STR = {
  ar: {
    title: "تقديم طلب توثيق جديد",
    subtitle: "أكمل الخطوات التالية بدقة لضمان قبول طلبك من أول مرة.",
    resumed: "تم استعادة طلبك من حيث توقفت — تقدّمك يُحفظ تلقائياً على هذا الجهاز.",
    steps: ["البيانات الشخصية", "رفع المستندات", "مراجعة الطلب", "تأكيد الإرسال"],
    stepOf: (c: number, total: number) => `الخطوة ${c} من ${total}`,
    errFieldsTitle: (n: number) => `يرجى إكمال ${n} حقول قبل المتابعة`,
    errFieldTitle: "يرجى إكمال الحقل التالي",
    errHint: "الحقول المميّزة بالأحمر مطلوبة — عبّئها ثم اضغط «متابعة».",
    vName: "يرجى إدخال الاسم الكامل (3 أحرف على الأقل).",
    vEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    vPhone: "يرجى إدخال رقم هاتف صحيح بدون رمز الدولة.",
    vBirth: "يرجى تحديد تاريخ الميلاد.",
    vGender: "يرجى اختيار الجنس.",
    vDoc: (label: string) => `مطلوب رفع: ${label}`,
    uploadErr: (label: string, msg: string) => `تعذّر رفع «${label}»: ${msg}`,
    submitErr: (msg: string) => `تعذّر إرسال الطلب: ${msg}. تحقق من اتصالك بالإنترنت وأعد المحاولة.`,
    submitErrGeneric: "تعذّر إرسال الطلب. تحقق من اتصالك بالإنترنت ثم اضغط إرسال مرة أخرى.",
    rapidErr: (s: number) => `أرسلت الطلب للتو. انتظر ${s} ثانية قبل إعادة الإرسال حتى لا يتكرر الطلب.`,
    uploading: "جارٍ رفع المستندات",
    prev: "السابق",
    next: "التالي",
    confirmSend: "تأكيد وإرسال",
    sending: "جارٍ الإرسال...",
    docs: [
      { label: "الهوية الشخصية أو جواز السفر", hint: "صورة واضحة للوجهين — JPG أو PNG أو PDF (حتى 5 ميغابايت)" },
      { label: "صورة شخصية", hint: "صورة حديثة بخلفية فاتحة وواضحة الملامح" },
    ],
    fullName: "الاسم الكامل",
    fullNamePh: "مثال: خالد يوسف الحمصي",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    countryCodeAria: "رمز الدولة",
    birthDate: "تاريخ الميلاد",
    pickBirth: "اختر تاريخ الميلاد",
    gender: "الجنس",
    genders: ["ذكر", "أنثى"],
    kbUploaded: (kb: string) => `${kb} كيلوبايت — تم الرفع`,
    removeFile: "إزالة الملف",
    dropHere: "اسحب الملف هنا أو اضغط للاختيار",
    reviewPersonal: "البيانات الشخصية",
    reviewDocs: "المستندات المرفوعة",
    edit: "تعديل",
    consent:
      "بالضغط على «تأكيد وإرسال الطلب» فإنك تقرّ بصحة البيانات والمستندات المقدّمة، وتوافق على معالجتها لغرض توثيق حسابك في شام كاش.",
    doneTitle: "تم استلام طلبك بنجاح",
    doneDescPre: "أرسلنا تأكيداً إلى",
    doneDescPost: "احتفظ برقم الطلب لمتابعة حالته في أي وقت.",
    refLabel: "رقم الطلب",
    backHome: "العودة للرئيسية",
  },
  en: {
    title: "New Verification Request",
    subtitle: "Complete the following steps carefully to get your request approved the first time.",
    resumed: "Your request was restored where you left off — progress is saved automatically on this device.",
    steps: ["Personal Info", "Upload Documents", "Review Request", "Confirm Submission"],
    stepOf: (c: number, total: number) => `Step ${c} of ${total}`,
    errFieldsTitle: (n: number) => `Please complete ${n} fields before continuing`,
    errFieldTitle: "Please complete the following field",
    errHint: "Fields highlighted in red are required — fill them in, then tap \"Continue\".",
    vName: "Please enter your full name (at least 3 characters).",
    vEmail: "Please enter a valid email address.",
    vPhone: "Please enter a valid phone number without the country code.",
    vBirth: "Please select your date of birth.",
    vGender: "Please select your gender.",
    vDoc: (label: string) => `Required upload: ${label}`,
    uploadErr: (label: string, msg: string) => `Could not upload "${label}": ${msg}`,
    submitErr: (msg: string) => `Could not submit the request: ${msg}. Check your internet connection and try again.`,
    submitErrGeneric: "Could not submit the request. Check your internet connection and press send again.",
    rapidErr: (s: number) => `You just submitted the request. Wait ${s} seconds before resending so it isn't duplicated.`,
    uploading: "Uploading documents",
    prev: "Previous",
    next: "Next",
    confirmSend: "Confirm & Send",
    sending: "Sending...",
    docs: [
      { label: "ID card or passport", hint: "Clear photo of both sides — JPG, PNG or PDF (up to 5 MB)" },
      { label: "Personal photo", hint: "A recent photo with a light background and clear features" },
    ],
    fullName: "Full Name",
    fullNamePh: "e.g. Khaled Youssef Al-Homsi",
    email: "Email Address",
    phone: "Phone Number",
    countryCodeAria: "Country code",
    birthDate: "Date of Birth",
    pickBirth: "Select your date of birth",
    gender: "Gender",
    genders: ["Male", "Female"],
    kbUploaded: (kb: string) => `${kb} KB — uploaded`,
    removeFile: "Remove file",
    dropHere: "Drag the file here or tap to choose",
    reviewPersonal: "Personal Information",
    reviewDocs: "Uploaded Documents",
    edit: "Edit",
    consent:
      "By tapping \"Confirm & Send\" you certify that the provided data and documents are accurate, and agree to their processing for verifying your Sham Cash account.",
    doneTitle: "Your request was received successfully",
    doneDescPre: "We sent a confirmation to",
    doneDescPost: "Keep the request number to track its status anytime.",
    refLabel: "Request number",
    backHome: "Back to Home",
  },
};
