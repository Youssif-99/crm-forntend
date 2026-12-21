import type { Metadata } from "next";
import LegalDraftPage, { type LegalSection } from "@/app/components/LegalDraftPage";

export const metadata: Metadata = {
  title: "Privacy Policy (Draft) | BusinessOS",
  description: "Draft BusinessOS Privacy Policy pending business-owner and legal review.",
  robots: { index: false, follow: false },
};

const sections: LegalSection[] = [
  {
    title: "1. Who is responsible",
    paragraphs: [
      "This draft concerns information processed in connection with BusinessOS, an account-based application for customer, sales, finance, task, and appointment workflows.",
      "Controller/service provider identity: [OWNER/COUNSEL: identify the legal entity, role, address, and contact details, based on the actual operating arrangement]. Privacy contact: [OWNER: provide an approved contact].",
    ],
  },
  {
    title: "2. Information to inventory",
    paragraphs: [
      "Before publishing, the owner must verify the actual data inventory and distinguish account details (such as name, username, email, and profile preferences) from information an account holder enters into customer, deal, invoice, quote, expense, task, appointment, and file records.",
      "[OWNER/ENGINEERING: confirm whether and which authentication, session, security, diagnostic, device, network, and usage records are collected. Do not publish a category until it has been confirmed from production configuration and code.]",
    ],
  },
  {
    title: "3. Purposes and legal bases",
    paragraphs: [
      "[OWNER/COUNSEL: describe each processing purpose, its applicable legal basis where required, and whether any information is optional or required. Match each purpose to the verified data inventory.]",
      "Potential operational purposes to review include providing account access, saving the records entered by the account holder, supporting requested workflows, protecting the service, and responding to support or legal requests. These are review topics, not a final statement of actual practices or legal bases.",
    ],
  },
  {
    title: "4. Service providers and disclosures",
    paragraphs: [
      "[OWNER/ENGINEERING: identify the actual hosting, database, file-storage, email, monitoring, analytics, payment, and other providers used in each deployed environment. State what data each receives and why, after verification.]",
      "[COUNSEL: specify any other disclosure circumstances and the applicable safeguards or contractual terms. Do not claim that data is never shared unless that has been confirmed.]",
    ],
  },
  {
    title: "5. International processing",
    paragraphs: [
      "[OWNER/ENGINEERING: confirm the locations where data is hosted, accessed, backed up, or processed, including relevant provider regions.]",
      "[COUNSEL: describe applicable transfer mechanisms and notices for the actual countries and data flows.]",
    ],
  },
  {
    title: "6. Retention and deletion",
    paragraphs: [
      "[OWNER/ENGINEERING: document actual retention periods or objective criteria for account records, logs, backups, email records, and deleted data. Verify deletion-worker retries and provider backup/version behavior before describing deletion timelines.]",
      "[COUNSEL: describe applicable rights and deletion exceptions. No retention period or deletion guarantee is made in this draft.]",
    ],
  },
  {
    title: "7. Security, cookies, and choices",
    paragraphs: [
      "[OWNER/SECURITY: describe security measures only after confirming current controls, scope, and limitations. Do not promise absolute security or state certifications that have not been independently established.]",
      "[ENGINEERING/COUNSEL: inventory cookies, local storage, and similar technologies, including authentication/session cookies, and determine required disclosures or controls.]",
      "[COUNSEL: document applicable access, correction, deletion, objection, portability, complaint, and consent-withdrawal rights, how to exercise them, and any identity-verification process.]",
    ],
  },
  {
    title: "8. Children, changes, and contact",
    paragraphs: [
      "[OWNER/COUNSEL: set and verify any minimum-age rule and whether the service is intended for children. Do not publish an age threshold until approved.]",
      "[OWNER/COUNSEL: describe how policy changes will be communicated, when they take effect, and provide a contact for privacy questions and complaints.]",
    ],
  },
];

const arabicSections: LegalSection[] = [
  { title: "1. الجهة المسؤولة", paragraphs: [
    "تتناول هذه المسودة المعلومات التي تتم معالجتها فيما يتعلق بـ BusinessOS، وهو تطبيق قائم على الحساب لإجراءات عمل العملاء والمبيعات والمالية والمهام والمواعيد.",
    "هوية المتحكم أو مقدم الخدمة: [على المالك أو المستشار القانوني تحديد الكيان القانوني وصفته وعنوانه وبيانات التواصل، بناءً على الترتيب التشغيلي الفعلي]. جهة التواصل بشأن الخصوصية: [على المالك توفير جهة اتصال معتمدة].",
  ] },
  { title: "2. جرد المعلومات", paragraphs: [
    "قبل النشر، يجب على المالك التحقق من جرد البيانات الفعلي والتمييز بين بيانات الحساب (مثل الاسم واسم المستخدم والبريد الإلكتروني وتفضيلات الملف الشخصي) والمعلومات التي يُدخلها صاحب الحساب في سجلات العملاء والصفقات والفواتير وعروض الأسعار والمصروفات والمهام والمواعيد والملفات.",
    "[على المالك أو فريق الهندسة تأكيد ما إذا كانت تُجمع بيانات المصادقة والجلسات والأمان والتشخيص والجهاز والشبكة والاستخدام، وتحديد أنواعها. لا تُذكر أي فئة قبل التحقق منها في إعدادات الإنتاج والشفرة].",
  ] },
  { title: "3. الأغراض والأسس القانونية", paragraphs: [
    "[على المالك أو المستشار القانوني وصف كل غرض للمعالجة وأساسه القانوني عند الاقتضاء، وتحديد ما إذا كانت المعلومات اختيارية أو مطلوبة. يجب ربط كل غرض بجرد البيانات الذي تم التحقق منه].",
    "تشمل الأغراض التشغيلية المحتملة التي ينبغي مراجعتها توفير الوصول إلى الحساب وحفظ السجلات التي يُدخلها صاحب الحساب ودعم إجراءات العمل المطلوبة وحماية الخدمة والاستجابة لطلبات الدعم أو الطلبات القانونية. هذه موضوعات للمراجعة وليست بياناً نهائياً بالممارسات الفعلية أو الأسس القانونية.",
  ] },
  { title: "4. مزودو الخدمة والإفصاح", paragraphs: [
    "[على المالك أو فريق الهندسة تحديد مزودي الاستضافة وقواعد البيانات وتخزين الملفات والبريد الإلكتروني والمراقبة والتحليلات والدفع وغيرهم في كل بيئة منشورة، وبيان البيانات التي يتلقاها كل مزود والغرض منها بعد التحقق].",
    "[على المستشار القانوني تحديد حالات الإفصاح الأخرى والضمانات أو الشروط التعاقدية المنطبقة. لا يُدّعى عدم مشاركة البيانات مطلقاً ما لم يتم التحقق من ذلك].",
  ] },
  { title: "5. المعالجة الدولية", paragraphs: [
    "[على المالك أو فريق الهندسة تأكيد المواقع التي تُستضاف فيها البيانات أو يُتاح الوصول إليها أو تُنسخ احتياطياً أو تُعالج، بما يشمل مناطق مزودي الخدمة المعنيين].",
    "[على المستشار القانوني وصف آليات النقل والإشعارات المنطبقة على البلدان وتدفقات البيانات الفعلية].",
  ] },
  { title: "6. الاحتفاظ والحذف", paragraphs: [
    "[على المالك أو فريق الهندسة توثيق فترات الاحتفاظ الفعلية أو المعايير الموضوعية لسجلات الحساب والسجلات التشغيلية والنسخ الاحتياطية والبريد الإلكتروني والبيانات المحذوفة. يجب التحقق من إعادة محاولات عامل الحذف وسلوك الإصدارات والنسخ الاحتياطية لدى المزود قبل وصف مواعيد الحذف].",
    "[على المستشار القانوني وصف الحقوق والاستثناءات المنطبقة على الحذف. لا تحدد هذه المسودة مدة احتفاظ أو ضماناً للحذف].",
  ] },
  { title: "7. الأمان وملفات تعريف الارتباط والخيارات", paragraphs: [
    "[على المالك أو فريق الأمان وصف تدابير الأمان بعد التحقق من الضوابط الحالية ونطاقها وقيودها. يجب عدم تقديم ضمان أمان مطلق أو ذكر شهادات لم تُثبت بشكل مستقل].",
    "[على فريق الهندسة أو المستشار القانوني جرد ملفات تعريف الارتباط والتخزين المحلي والتقنيات المشابهة، بما يشمل ملفات جلسات المصادقة، وتحديد الإفصاحات أو عناصر التحكم المطلوبة].",
    "[على المستشار القانوني توثيق حقوق الوصول والتصحيح والحذف والاعتراض ونقل البيانات وتقديم الشكاوى وسحب الموافقة، وكيفية ممارستها وأي إجراءات للتحقق من الهوية].",
  ] },
  { title: "8. الأطفال والتغييرات والتواصل", paragraphs: [
    "[على المالك أو المستشار القانوني تحديد والتحقق من أي حد أدنى للعمر وما إذا كانت الخدمة مخصصة للأطفال. لا يُنشر حد عمري قبل اعتماده].",
    "[على المالك أو المستشار القانوني وصف كيفية الإبلاغ عن تغييرات السياسة وموعد سريانها وتوفير جهة اتصال لاستفسارات الخصوصية والشكاوى].",
  ] },
];

const reviewItems = [
  "Identify the responsible legal entity, its role, privacy contact, and jurisdictions served.",
  "Verify the complete data inventory, including account/customer content, files, authentication/security records, logs, email, and any analytics.",
  "Confirm purposes and legal bases by processing activity.",
  "List all production subprocessors/providers, data access, hosting locations, and international transfers.",
  "Approve retention periods and deletion practices only after validating backups, versions, retries, and operational procedures.",
  "Review security statements, cookies/session technologies, user rights, request handling, complaint routes, and exceptions.",
  "Set children/minimum-age language and policy-change notice process with counsel.",
  "Have qualified privacy counsel review the final text against actual operations and applicable law before public release.",
];

const arabicReviewItems = [
  "تحديد الكيان القانوني المسؤول وصفته وجهة التواصل بشأن الخصوصية والولايات القضائية التي تُقدم فيها الخدمة.",
  "التحقق من جرد البيانات كاملاً، بما يشمل محتوى الحساب والعملاء والملفات وبيانات المصادقة والأمان والسجلات والبريد الإلكتروني والتحليلات.",
  "تأكيد أغراض المعالجة وأسسها القانونية لكل نشاط.",
  "إدراج جميع مزودي الإنتاج الفرعيين ومقدمي الخدمات وإمكانية وصولهم ومواقع الاستضافة وعمليات النقل الدولية.",
  "اعتماد فترات الاحتفاظ وممارسات الحذف بعد التحقق من النسخ الاحتياطية والإصدارات وإعادات المحاولة والإجراءات التشغيلية.",
  "مراجعة بيانات الأمان وتقنيات ملفات تعريف الارتباط والجلسات وحقوق المستخدمين ومعالجة الطلبات والشكاوى والاستثناءات.",
  "تحديد أحكام الأطفال والحد الأدنى للعمر وآلية الإشعار بتغييرات السياسة بالتشاور مع المستشار القانوني.",
  "مراجعة النص النهائي من مستشار خصوصية مؤهل ومطابقته للعمليات الفعلية والقانون المنطبق قبل النشر.",
];

export default function PrivacyPage() {
  return (
    <LegalDraftPage
      title="Privacy Policy"
      arabicTitle="سياسة الخصوصية"
      summary="A review draft and data-inventory checklist for the information BusinessOS may process. Actual practices, providers, locations, retention, and legal requirements must be verified before publication."
      arabicSummary="مسودة للمراجعة وقائمة جرد للمعلومات التي قد تعالجها BusinessOS. يجب التحقق من الممارسات الفعلية ومزودي الخدمة والمواقع وفترات الاحتفاظ والمتطلبات القانونية قبل النشر."
      updatedLabel="Draft prepared 15 November 2026 · Effective date not set"
      arabicUpdatedLabel="أُعدت المسودة في 15 نوفمبر 2026 · لم يُحدد تاريخ السريان"
      sections={sections}
      arabicSections={arabicSections}
      reviewItems={reviewItems}
      arabicReviewItems={arabicReviewItems}
    />
  );
}
