import type { Metadata } from "next";
import LegalDraftPage, { type LegalSection } from "@/app/components/LegalDraftPage";

export const metadata: Metadata = {
  title: "Terms of Service (Draft) | BusinessOS",
  description: "Draft BusinessOS Terms of Service pending business-owner and legal review.",
  robots: { index: false, follow: false },
};

const sections: LegalSection[] = [
  {
    title: "1. Provider and effective date",
    paragraphs: [
      "These draft terms concern use of BusinessOS, an application that provides account-based customer, sales, invoicing, expense, task, and appointment workflows.",
      "Provider: [OWNER: insert the full legal name and address of the service provider]. Effective date: [OWNER/COUNSEL: set the effective date after approval]. Governing jurisdiction: [COUNSEL: specify after legal review].",
    ],
  },
  {
    title: "2. Accounts and access",
    paragraphs: [
      "BusinessOS is designed as a single-user workspace for each account. [OWNER/COUNSEL: define eligibility, age requirements, account security responsibilities, and what happens when an account is shared or compromised.]",
      "[OWNER: describe account creation, verification, suspension, recovery, and closure rules. Confirm that these terms match the actual product and support process.]",
    ],
  },
  {
    title: "3. Acceptable use",
    paragraphs: [
      "[OWNER/COUNSEL: specify permitted and prohibited uses, including applicable restrictions on unlawful content, misuse, security testing, and interference with the service.]",
      "[OWNER: state any customer responsibilities concerning the accuracy and lawful use of information entered into the application.]",
    ],
  },
  {
    title: "4. Service scope and changes",
    paragraphs: [
      "The application currently presents customer records, sales pipelines, invoices and quotes, expenses, tasks, appointments, and account settings. The availability and details of specific functions may depend on the deployed version.",
      "[OWNER/COUNSEL: define availability commitments, support channels, maintenance, feature changes, and any notice requirements. Do not imply service levels unless they are approved and supportable.]",
    ],
  },
  {
    title: "5. Fees and payment",
    paragraphs: [
      "[OWNER: confirm whether the service is paid, free, trial-based, or not yet offered commercially. If applicable, specify prices, billing periods, taxes, payment provider, cancellation, refunds, and any price-change notice.]",
      "No price or payment obligation is stated in this draft.",
    ],
  },
  {
    title: "6. User content and third parties",
    paragraphs: [
      "[COUNSEL: define ownership of user-provided content and the limited permissions, if any, needed to operate the service.]",
      "[OWNER/COUNSEL: identify relevant third-party services and their applicable terms. Confirm the production provider list before publishing.]",
    ],
  },
  {
    title: "7. Suspension, termination, and disputes",
    paragraphs: [
      "[OWNER/COUNSEL: describe termination by the account holder or provider, suspension grounds, effects on stored data, and any applicable notice or export process.]",
      "[COUNSEL: draft legally appropriate warranties, disclaimers, liability limits, indemnities, dispute resolution, governing law, and consumer-rights language for the jurisdictions served.]",
    ],
  },
  {
    title: "8. Contact and notices",
    paragraphs: [
      "Questions or legal notices: [OWNER: provide an approved contact email and postal address, and specify any required notice method.]",
    ],
  },
];

const arabicSections: LegalSection[] = [
  { title: "1. الجهة المقدمة وتاريخ السريان", paragraphs: [
    "تتناول هذه المسودة استخدام BusinessOS، وهو تطبيق يوفر إجراءات عمل لإدارة العملاء والمبيعات والفواتير والمصروفات والمهام والمواعيد وفقاً لكل حساب.",
    "الجهة المقدمة: [على المالك إدراج الاسم القانوني الكامل لمقدم الخدمة وعنوانه]. تاريخ السريان: [على المالك أو المستشار القانوني تحديد تاريخ السريان بعد الاعتماد]. الولاية القضائية: [يحددها المستشار القانوني بعد المراجعة].",
  ] },
  { title: "2. الحسابات والوصول", paragraphs: [
    "صُممت BusinessOS لتكون مساحة عمل لمستخدم واحد لكل حساب. [على المالك أو المستشار القانوني تحديد شروط الأهلية والحد الأدنى للعمر ومسؤوليات أمان الحساب والإجراءات عند مشاركة الحساب أو اختراقه].",
    "[على المالك وصف قواعد إنشاء الحساب والتحقق منه وتعليقه واستعادته وإغلاقه، والتأكد من توافق هذه الشروط مع المنتج وعملية الدعم الفعلية].",
  ] },
  { title: "3. الاستخدام المقبول", paragraphs: [
    "[على المالك أو المستشار القانوني تحديد الاستخدامات المسموح بها والمحظورة، بما يشمل القيود ذات الصلة بالمحتوى غير القانوني وإساءة الاستخدام والاختبارات الأمنية وتعطيل الخدمة].",
    "[على المالك بيان مسؤوليات العميل المتعلقة بدقة المعلومات التي يُدخلها في التطبيق واستخدامها بصورة قانونية].",
  ] },
  { title: "4. نطاق الخدمة والتغييرات", paragraphs: [
    "يعرض التطبيق حالياً سجلات العملاء ومسارات المبيعات والفواتير وعروض الأسعار والمصروفات والمهام والمواعيد. وقد يختلف توفر الوظائف المحددة وتفاصيلها بحسب الإصدار المنشور.",
    "[على المالك أو المستشار القانوني تحديد التزامات التوفر وقنوات الدعم والصيانة وتغييرات الميزات ومتطلبات الإشعار. يجب عدم الإيحاء بمستويات خدمة ما لم تكن معتمدة وقابلة للتنفيذ].",
  ] },
  { title: "5. الرسوم والدفع", paragraphs: [
    "[على المالك تأكيد ما إذا كانت الخدمة مدفوعة أو مجانية أو تجريبية أو غير مطروحة تجارياً بعد. وإذا انطبق ذلك، تُحدد الأسعار وفترات الفوترة والضرائب ومزود الدفع والإلغاء والمبالغ المستردة وإشعار تغيير الأسعار].",
    "لا تحدد هذه المسودة أي سعر أو التزام بالدفع.",
  ] },
  { title: "6. محتوى المستخدم والجهات الخارجية", paragraphs: [
    "[على المستشار القانوني تحديد ملكية المحتوى الذي يقدمه المستخدم وأي أذونات محدودة لازمة لتشغيل الخدمة].",
    "[على المالك أو المستشار القانوني تحديد خدمات الجهات الخارجية ذات الصلة وشروطها، والتحقق من قائمة مزودي الإنتاج قبل النشر].",
  ] },
  { title: "7. التعليق والإنهاء والنزاعات", paragraphs: [
    "[على المالك أو المستشار القانوني وصف الإنهاء من جانب صاحب الحساب أو مقدم الخدمة، وأسباب التعليق، وآثار ذلك على البيانات، وأي إجراءات إشعار أو تصدير واجبة].",
    "[على المستشار القانوني صياغة أحكام الضمانات وإخلاء المسؤولية وحدودها والتعويضات وتسوية النزاعات والقانون الحاكم وحقوق المستهلك بما يلائم الولايات القضائية المعنية].",
  ] },
  { title: "8. التواصل والإشعارات", paragraphs: [
    "الاستفسارات أو الإشعارات القانونية: [على المالك توفير بريد إلكتروني وعنوان بريدي معتمدين وتحديد وسيلة الإشعار المطلوبة].",
  ] },
];

const reviewItems = [
  "Provider legal name, address, contact details, effective date, and governing jurisdiction.",
  "Eligibility, account responsibilities, service availability, support, suspension, termination, and data handling on closure.",
  "Acceptable-use rules and user-content rights.",
  "Whether fees apply; if so, complete pricing, billing, tax, cancellation, and refund terms.",
  "Third-party service list and any applicable contractual terms.",
  "Counsel-approved warranty, liability, indemnity, dispute, consumer-rights, and governing-law clauses.",
  "Confirm every statement against the actual product, operational practices, and launch jurisdictions.",
];

const arabicReviewItems = [
  "الاسم القانوني للجهة المقدمة وعنوانها وبيانات التواصل وتاريخ السريان والولاية القضائية.",
  "الأهلية ومسؤوليات الحساب وتوفر الخدمة والدعم والتعليق والإنهاء والتعامل مع البيانات عند الإغلاق.",
  "قواعد الاستخدام المقبول وحقوق محتوى المستخدم.",
  "ما إذا كانت هناك رسوم؛ وإن وجدت، استكمال أحكام الأسعار والفوترة والضرائب والإلغاء والاسترداد.",
  "قائمة خدمات الجهات الخارجية وأي شروط تعاقدية منطبقة.",
  "أحكام الضمان والمسؤولية والتعويض والنزاعات وحقوق المستهلك والقانون الحاكم المعتمدة من المستشار القانوني.",
  "التحقق من كل عبارة ومطابقتها للمنتج الفعلي والممارسات التشغيلية ومناطق الإطلاق.",
];

export default function TermsPage() {
  return (
    <LegalDraftPage
      title="Terms of Service"
      arabicTitle="شروط الخدمة"
      summary="A review draft describing the topics that need to be settled for use of BusinessOS. This text is incomplete and is not an approved agreement or legal advice."
      arabicSummary="مسودة للمراجعة تعرض الموضوعات التي يجب حسمها لاستخدام BusinessOS. هذا النص غير مكتمل ولا يمثل اتفاقية معتمدة أو مشورة قانونية."
      updatedLabel="Draft prepared 15 November 2026 · Effective date not set"
      arabicUpdatedLabel="أُعدت المسودة في 15 نوفمبر 2026 · لم يُحدد تاريخ السريان"
      sections={sections}
      arabicSections={arabicSections}
      reviewItems={reviewItems}
      arabicReviewItems={arabicReviewItems}
    />
  );
}
