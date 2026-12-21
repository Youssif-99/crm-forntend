"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { normalizeUserPreferences, useUserPreferences, type UserPreferences } from "../components/PreferencesProvider";

type Onboarding = { currentStep: "welcome" | "business" | "preferences" | "completed"; businessName: string | null; industry: string | null; country: string | null; skippedSteps: string[]; completedAt: string | null };
const API = "";
const input = "w-full rounded-lg border border-[#e5e9f0] bg-white px-3 py-2.5 text-sm text-[#35415a] outline-none focus:border-[#7585d4]";
const button = "rounded-lg border border-[#e5e9f0] px-4 py-2.5 text-xs font-semibold text-[#536078] hover:bg-[#f5f6fa] disabled:opacity-50";
const primary = "rounded-lg bg-[#172b55] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#243c70] disabled:opacity-50";
const zones = ["UTC", "Africa/Cairo", "America/New_York", "Asia/Dubai", "Europe/London", "Europe/Paris"];
const copy = {
  en: {
    loading: "Loading workspace setup...",
    unavailable: "Workspace setup is unavailable.",
    openSettings: "Open settings",
    ready: "Your workspace is ready",
    readyDescription: "You can revisit these settings any time from Account Settings.",
    goToWorkspace: "Go to workspace",
    settings: "Settings",
    setup: "Workspace setup",
    welcomeTitle: "Welcome to BusinessOS",
    welcomeDescription: "Bring customer relationships, sales opportunities, follow-ups, invoices, and business expenses together in your private workspace. Start with a customer, track a deal, then plan the next task or appointment. Invoices help you bill customers; expenses help you record business spending.",
    setupOptional: "Your workspace is ready. Business details and regional preferences are optional—you can skip them and add records right away.",
    getStarted: "Personalize workspace",
    skipSetup: "Go to dashboard",
    businessTitle: "Workspace profile",
    businessDescription: "Optional. Add a business name or profile details if they help you. You can leave every field blank and change this later in settings.",
    businessName: "Workspace / business name",
    businessNamePlaceholder: "Your business name",
    industry: "Industry",
    industryPlaceholder: "e.g. Consulting",
    countryCode: "Country code (optional)",
    skipStep: "Skip this step",
    saving: "Saving...",
    continue: "Continue",
    preferencesTitle: "Regional preferences",
    preferencesDescription: "Optional defaults for new records and how dates and times appear. Existing financial records are not converted.",
    language: "Language",
    currency: "Preferred currency",
    theme: "Theme",
    timezone: "Time zone",
    dateFormat: "Date format",
    timeFormat: "Time format",
    light: "Light",
    dark: "Dark",
    system: "System",
    hour12: "12-hour",
    hour24: "24-hour",
    skipPreferences: "Skip preferences",
    completeSetup: "Complete setup",
    progressSaved: "Setup progress is saved to your account and can be resumed on any device.",
  },
  ar: {
    loading: "جارٍ تحميل إعداد مساحة العمل...",
    unavailable: "إعداد مساحة العمل غير متاح.",
    openSettings: "فتح الإعدادات",
    ready: "مساحة العمل جاهزة",
    readyDescription: "يمكنك تعديل هذه الإعدادات لاحقاً من إعدادات الحساب.",
    goToWorkspace: "الانتقال إلى مساحة العمل",
    settings: "الإعدادات",
    setup: "إعداد مساحة العمل",
    welcomeTitle: "مرحباً بك في BusinessOS",
    welcomeDescription: "اجمع علاقات العملاء وفرص البيع والمتابعات والفواتير ومصروفات العمل في مساحة خاصة بك. ابدأ بإضافة عميل، ثم سجّل صفقة وخطّط للمهمة أو الموعد التالي. تساعدك الفواتير على تحصيل مستحقات العملاء، وتساعدك المصروفات على تسجيل نفقات العمل.",
    setupOptional: "مساحة العمل جاهزة. بيانات النشاط التجاري والتفضيلات الإقليمية اختيارية؛ يمكنك تخطيها والبدء بإضافة السجلات.",
    getStarted: "تخصيص مساحة العمل",
    skipSetup: "الانتقال إلى لوحة التحكم",
    businessTitle: "ملف مساحة العمل",
    businessDescription: "اختياري. أضف اسم النشاط أو بيانات الملف إذا كانت مفيدة لك. يمكنك ترك الحقول فارغة وتعديلها لاحقاً من الإعدادات.",
    businessName: "اسم مساحة العمل أو النشاط",
    businessNamePlaceholder: "اسم نشاطك التجاري",
    industry: "مجال العمل",
    industryPlaceholder: "مثال: الاستشارات",
    countryCode: "رمز الدولة (اختياري)",
    skipStep: "تخطي هذه الخطوة",
    saving: "جارٍ الحفظ...",
    continue: "متابعة",
    preferencesTitle: "التفضيلات الإقليمية",
    preferencesDescription: "إعدادات اختيارية للسجلات الجديدة وطريقة عرض التاريخ والوقت. لن تتغير السجلات المالية الحالية.",
    language: "اللغة",
    currency: "العملة المفضلة",
    theme: "المظهر",
    timezone: "المنطقة الزمنية",
    dateFormat: "تنسيق التاريخ",
    timeFormat: "تنسيق الوقت",
    light: "فاتح",
    dark: "داكن",
    system: "حسب النظام",
    hour12: "12 ساعة",
    hour24: "24 ساعة",
    skipPreferences: "تخطي التفضيلات",
    completeSetup: "إكمال الإعداد",
    progressSaved: "يُحفظ تقدم الإعداد في حسابك ويمكنك استكماله من أي جهاز.",
  },
} as const;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}/api${path}`, {
    ...init, credentials: "include",
    headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  if (response.status === 401) throw Object.assign(new Error("Sign in to continue setup."), { status: 401 });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed (${response.status}).`);
  }
  return response.json() as Promise<T>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#566278]">{label}</span>{children}</label>;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { preferences, setPreferences } = useUserPreferences();
  const [onboarding, setOnboarding] = useState<Onboarding | null>(null);
  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [progress, prefs] = await Promise.all([
          request<{ onboarding: Onboarding }>("/account/onboarding"),
          request<{ preferences: UserPreferences }>("/account/preferences"),
        ]);
        if (active) {
          setOnboarding(progress.onboarding);
          const userPreferences = normalizeUserPreferences(prefs.preferences);
          setDraft(userPreferences);
          setPreferences(userPreferences);
        }
      } catch (loadError) {
        if ((loadError as { status?: number }).status === 401) router.replace("/authPages/sign-in");
        else if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load workspace setup.");
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [router, setPreferences]);

  async function saveProgress(value: Partial<Onboarding>) {
    setSaving(true); setError("");
    try {
      const result = await request<{ onboarding: Onboarding }>("/account/onboarding", {
        method: "PUT", body: JSON.stringify(value),
      });
      setOnboarding(result.onboarding);
      return true;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save setup progress.");
      return false;
    } finally { setSaving(false); }
  }

  async function finish(preferencesToSave = draft, skippedSteps = onboarding?.skippedSteps ?? []) {
    setSaving(true); setError("");
    try {
      const result = await request<{ preferences: UserPreferences }>("/account/preferences", {
        method: "PUT", body: JSON.stringify(normalizeUserPreferences(preferencesToSave)),
      });
      setPreferences(normalizeUserPreferences(result.preferences));
      const progress = await request<{ onboarding: Onboarding }>("/account/onboarding", {
        method: "PUT", body: JSON.stringify({ currentStep: "completed", skippedSteps }),
      });
      setOnboarding(progress.onboarding);
      router.replace("/dashboard");
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Unable to complete setup."); }
    finally { setSaving(false); }
  }

  async function submitBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (await saveProgress({
      currentStep: "preferences",
      businessName: String(form.get("businessName") ?? "").trim() || null,
      industry: String(form.get("industry") ?? "").trim() || null,
      country: String(form.get("country") ?? "").trim().toUpperCase() || null,
    })) setError("");
  }

  async function skipBusiness() {
    await saveProgress({ currentStep: "preferences", skippedSteps: [...new Set([...(onboarding?.skippedSteps ?? []), "business"])] });
  }

  const step = onboarding?.currentStep ?? "welcome";
  const stepNumber = step === "welcome" ? 1 : step === "business" ? 2 : 3;
  const language = draft.language;
  const text = copy[language];

  if (loading) return <main dir={language === "ar" ? "rtl" : "ltr"} className="crm-workspace flex min-h-screen items-center justify-center bg-[#f7f8fa]"><p role="status" className="text-sm text-[#738097]">{text.loading}</p></main>;
  if (!onboarding) return <main dir={language === "ar" ? "rtl" : "ltr"} className="crm-workspace flex min-h-screen items-center justify-center bg-[#f7f8fa] p-5"><div className="rounded-2xl border border-[#e9edf2] bg-white p-7 text-center"><p role="alert" className="text-sm text-rose-700">{error || text.unavailable}</p><Link className="mt-4 inline-block text-sm font-semibold text-[#566bbd]" href="/settings">{text.openSettings}</Link></div></main>;
  if (step === "completed") return <main dir={language === "ar" ? "rtl" : "ltr"} className="crm-workspace flex min-h-screen items-center justify-center bg-[#f7f8fa] p-5"><section className="w-full max-w-xl rounded-2xl border border-[#e9edf2] bg-white p-8 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-xl text-emerald-700">✓</span><h1 className="mt-5 text-2xl font-semibold text-[#26344d]">{text.ready}</h1><p className="mt-2 text-sm text-[#788397]">{text.readyDescription}</p><button className={`${primary} mt-6`} onClick={() => router.replace("/dashboard")}>{text.goToWorkspace}</button></section></main>;

  return <main dir={language === "ar" ? "rtl" : "ltr"} className="crm-workspace min-h-screen bg-[#f7f8fa] px-4 py-8 text-[#26334b]">
    <div className="mx-auto max-w-2xl">
      <header className="mb-7 flex items-center justify-between"><Link href="/dashboard" className="text-sm font-bold text-[#27344c]">BusinessOS</Link><Link href="/settings" className="text-xs font-semibold text-[#68758a]">{text.settings}</Link></header>
      <section className="rounded-2xl border border-[#e9edf2] bg-white p-6 shadow-sm sm:p-9">
        <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#7888d0]">{text.setup} · {stepNumber} / 3</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#edf0f5]"><div className="h-full rounded-full bg-[#566bbd] transition-all" style={{ width: `${stepNumber / 3 * 100}%` }} /></div>
        {error && <p role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">{error}</p>}
        {step === "welcome" && <div className="py-8"><h1 className="text-3xl font-semibold tracking-tight text-[#26344d]">{text.welcomeTitle}</h1><p className="mt-3 max-w-lg text-sm leading-6 text-[#788397]">{text.welcomeDescription}</p><p className="mt-3 max-w-lg text-xs leading-5 text-[#929bab]">{text.setupOptional}</p><div className="mt-7 flex flex-wrap gap-2"><button className={primary} disabled={saving} onClick={() => void saveProgress({ currentStep: "business" })}>{text.getStarted}</button><button className={button} disabled={saving} onClick={() => void finish(draft, ["business", "preferences"])}>{text.skipSetup}</button></div></div>}
        {step === "business" && <div className="py-5"><h1 className="text-2xl font-semibold text-[#26344d]">{text.businessTitle}</h1><p className="mt-2 text-sm text-[#788397]">{text.businessDescription}</p><form className="mt-6 space-y-4" onSubmit={submitBusiness}><Field label={text.businessName}><input className={input} name="businessName" maxLength={120} defaultValue={onboarding.businessName ?? ""} placeholder={text.businessNamePlaceholder} /></Field><Field label={text.industry}><input className={input} name="industry" maxLength={100} defaultValue={onboarding.industry ?? ""} placeholder={text.industryPlaceholder} /></Field><Field label={text.countryCode}><input className={input} name="country" minLength={2} maxLength={2} pattern="[A-Za-z]{2}" defaultValue={onboarding.country ?? ""} placeholder="EG" /></Field><div className="flex flex-wrap justify-between gap-2 pt-2"><button type="button" className={button} disabled={saving} onClick={() => void skipBusiness()}>{text.skipStep}</button><button className={primary} disabled={saving}>{saving ? text.saving : text.continue}</button></div></form></div>}
        {step === "preferences" && <div className="py-5"><h1 className="text-2xl font-semibold text-[#26344d]">{text.preferencesTitle}</h1><p className="mt-2 text-sm text-[#788397]">{text.preferencesDescription}</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label={text.language}><select className={input} value={draft.language} onChange={(event) => setDraft({ ...draft, language: event.target.value as UserPreferences["language"] })}><option value="en">English</option><option value="ar">العربية</option></select></Field><Field label={text.currency}><select className={input} value={draft.currency} onChange={(event) => setDraft({ ...draft, currency: event.target.value as UserPreferences["currency"] })}><option>EGP</option><option>USD</option><option>EUR</option></select></Field><Field label={text.theme}><select className={input} value={draft.theme} onChange={(event) => setDraft({ ...draft, theme: event.target.value as UserPreferences["theme"] })}><option value="light">{text.light}</option><option value="dark">{text.dark}</option><option value="system">{text.system}</option></select></Field><Field label={text.timezone}><select className={input} value={draft.timezone} onChange={(event) => setDraft({ ...draft, timezone: event.target.value })}>{[...new Set([...zones, draft.timezone])].sort().map((zone) => <option key={zone}>{zone}</option>)}</select></Field><Field label={text.dateFormat}><select className={input} value={draft.dateFormat} onChange={(event) => setDraft({ ...draft, dateFormat: event.target.value as UserPreferences["dateFormat"] })}><option>YYYY-MM-DD</option><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select></Field><Field label={text.timeFormat}><select className={input} value={draft.timeFormat} onChange={(event) => setDraft({ ...draft, timeFormat: event.target.value as UserPreferences["timeFormat"] })}><option value="12h">{text.hour12}</option><option value="24h">{text.hour24}</option></select></Field></div><div className="mt-7 flex flex-wrap justify-between gap-2"><button className={button} disabled={saving} onClick={() => void finish(draft, [...new Set([...(onboarding.skippedSteps ?? []), "preferences"])])}>{text.skipPreferences}</button><button className={primary} disabled={saving} onClick={() => void finish()}>{saving ? text.saving : text.completeSetup}</button></div></div>}
      </section>
      <p className="mt-4 text-center text-[10px] text-[#98a1af]">{text.progressSaved}</p>
    </div>
  </main>;
}
