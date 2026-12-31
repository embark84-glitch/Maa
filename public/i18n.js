/* PROMERGON Vendor Registration – English / Arabic translations.
 * English text is the key; AR holds the Arabic. Missing keys fall back to English.
 * Loaded in the browser before app.js, and by the tests in Node (module.exports). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------ Interface text
  const AR = {
    // General & navigation
    'Dashboard': 'لوحة المتابعة',
    'Applications': 'الطلبات',
    'Approved vendors': 'الموردون المعتمدون',
    'Users': 'المستخدمون',
    'My application': 'طلبي',
    'Account': 'الحساب',
    'Sign out': 'تسجيل الخروج',
    'Sign in': 'تسجيل الدخول',
    'Vendor Registration': 'تسجيل الموردين',
    'Language': 'اللغة',
    'Choose the language for this portal. Your choice is remembered on this device.': 'اختر لغة البوابة. يُحفظ اختيارك على هذا الجهاز.',
    'PROMERGON · Oil & Gas and Power EPC · Supplier & subcontractor prequalification': 'PROMERGON · مقاولات الهندسة والتوريد والإنشاء لقطاعي النفط والغاز والطاقة · التأهيل المسبق للموردين والمقاولين من الباطن',
    'Unable to reach the server. Please refresh.': 'تعذّر الاتصال بالخادم. يرجى تحديث الصفحة.',
    'Request failed ({status})': 'تعذّر تنفيذ الطلب ({status})',
    '— Select —': '— اختر —',
    'Prequalification grade': 'درجة التأهيل المسبق',

    // Sign-in & registration
    'Engineering · Procurement · Construction': 'الهندسة · التوريد · الإنشاء',
    'Supplier & Subcontractor Registration': 'تسجيل الموردين والمقاولين من الباطن',
    "Join PROMERGON's Approved Vendor List to be invited to tender on our Oil & Gas and Power projects.": 'انضم إلى قائمة الموردين المعتمدين لدى PROMERGON لتتلقى الدعوات للمشاركة في مناقصات مشاريعنا في قطاعي النفط والغاز والطاقة.',
    'Register your company and complete one prequalification questionnaire': 'سجّل شركتك وأكمل استبيان تأهيل مسبق واحد',
    'Upload certificates once — we track expiry dates and remind you to renew': 'ارفع شهاداتك مرة واحدة، ونحن نتابع تواريخ انتهائها ونذكّرك بتجديدها',
    'Technical, QA/QC, HSE and financial evaluation by PROMERGON specialists': 'تقييم فني وتقييم للجودة وللصحة والسلامة والبيئة وتقييم مالي يجريه مختصون من PROMERGON',
    'Follow your application status and respond to clarifications online': 'تابع حالة طلبك وردّ على طلبات التوضيح عبر الإنترنت',
    'Upstream': 'المنبع',
    'Midstream': 'القطاع الأوسط',
    'Downstream': 'المصب',
    'Power generation': 'توليد الطاقة',
    'T&D / Substations': 'النقل والتوزيع / محطات التحويل',
    'Renewables': 'الطاقة المتجددة',
    'Register as a new vendor': 'التسجيل كمورد جديد',
    'Email': 'البريد الإلكتروني',
    'Password': 'كلمة المرور',
    'Vendors: new to PROMERGON? Choose “Register as a new vendor”. PROMERGON staff accounts are created by an administrator.': 'الموردون الجدد: اختاروا «التسجيل كمورد جديد». أما حسابات موظفي PROMERGON فينشئها مسؤول النظام.',
    'Company legal name': 'الاسم القانوني للشركة',
    'Registering as': 'التسجيل بصفة',
    'Country': 'الدولة',
    'Your full name': 'اسمك الكامل',
    'Business email': 'البريد الإلكتروني للعمل',
    'At least 10 characters, with letters and numbers.': '10 أحرف على الأقل، تتضمن حروفًا وأرقامًا.',
    'Create account & start registration': 'إنشاء الحساب وبدء التسجيل',

    // Application sections
    'Company information': 'معلومات الشركة',
    'Contacts': 'جهات الاتصال',
    'Sectors & categories': 'القطاعات والفئات',
    'Financial': 'المالية',
    'HSE': 'الصحة والسلامة والبيئة',
    'Quality': 'الجودة',
    'Experience & capacity': 'الخبرة والقدرات',
    'Documents': 'المستندات',
    'Declaration & submit': 'الإقرارات والتقديم',
    'Application sections': 'أقسام الطلب',

    // Company
    'Legal entity': 'الكيان القانوني',
    'Registered legal name': 'الاسم القانوني المسجل',
    'Trade name (if different)': 'الاسم التجاري (إن كان مختلفًا)',
    'Website': 'الموقع الإلكتروني',
    'Commercial registration (CR) no.': 'رقم السجل التجاري',
    'Tax / VAT registration no.': 'الرقم الضريبي / رقم تسجيل ضريبة القيمة المضافة',
    'Year established': 'سنة التأسيس',
    'Ownership': 'الملكية',
    'Local': 'محلية',
    'Foreign': 'أجنبية',
    'Joint venture': 'مشروع مشترك',
    'Local content / in-country value (%)': 'المحتوى المحلي / القيمة المضافة داخل الدولة (%)',
    'Where applicable (e.g. IKTVA, ICV).': 'حيثما ينطبق (مثل اكتفاء IKTVA أو ICV).',
    'Total permanent employees': 'إجمالي الموظفين الدائمين',
    'Registered address': 'العنوان المسجل',
    'City': 'المدينة',
    'Full address': 'العنوان الكامل',

    // Contacts
    'Name': 'الاسم',
    'Position': 'المنصب',
    'Phone': 'الهاتف',
    'Primary / commercial contact': 'جهة الاتصال الرئيسية / التجارية',
    'HSE representative': 'ممثل الصحة والسلامة والبيئة',
    'Quality (QA/QC) representative': 'ممثل الجودة (ضمان الجودة وضبطها)',

    // Scope
    'Sectors served': 'القطاعات التي تخدمها',
    'Product & service categories': 'فئات المنتجات والخدمات',
    'Supply of materials & equipment': 'توريد المواد والمعدات',
    'Construction works / subcontracting': 'أعمال الإنشاء / المقاولات من الباطن',
    'Services': 'الخدمات',
    'Describe your scope, products, brands represented and key capabilities': 'صِف نطاق عملك ومنتجاتك والعلامات التجارية التي تمثلها وأبرز قدراتك',

    // Financial
    'Annual turnover (last 3 years)': 'حجم الأعمال السنوي (آخر 3 سنوات)',
    'Currency (ISO code)': 'العملة (رمز ISO)',
    'Financial year': 'السنة المالية',
    'Turnover': 'حجم الأعمال',
    'Year': 'السنة',
    'Upload audited financial statements under Documents.': 'ارفع القوائم المالية المدققة في قسم المستندات.',
    'Bank details': 'البيانات المصرفية',
    'Bank name': 'اسم البنك',
    'Account name': 'اسم الحساب',
    'IBAN / account no.': 'رقم الآيبان / رقم الحساب',
    'SWIFT / BIC': 'رمز السويفت / BIC',

    // HSE
    'Management systems': 'أنظمة الإدارة',
    'Certified to ISO 45001 (Occupational Health & Safety)': 'حاصلة على شهادة ISO 45001 (الصحة والسلامة المهنية)',
    'Certified to ISO 14001 (Environmental management)': 'حاصلة على شهادة ISO 14001 (الإدارة البيئية)',
    'Documented HSE policy signed by top management': 'سياسة موثقة للصحة والسلامة والبيئة موقّعة من الإدارة العليا',
    'HSE performance – last 3 years': 'أداء الصحة والسلامة والبيئة – آخر 3 سنوات',
    'Total man-hours worked': 'إجمالي ساعات العمل',
    'Recordable cases per 200,000 hrs': 'الحالات المسجلة لكل 200,000 ساعة عمل',
    'Lost-time injuries per 1,000,000 hrs': 'إصابات الوقت الضائع لكل 1,000,000 ساعة عمل',
    'Fatalities': 'الوفيات',

    // Quality
    'Quality management': 'إدارة الجودة',
    'Certified to ISO 9001 (Quality management)': 'حاصلة على شهادة ISO 9001 (إدارة الجودة)',
    'Documented QA/QC manual and inspection & test plans (ITPs)': 'دليل موثق لضمان الجودة وضبطها وخطط الفحص والاختبار (ITPs)',
    'Product & industry certifications / licences': 'شهادات وتراخيص المنتجات والصناعة',
    'e.g. API Q1, API 6D, API 5L, ASME U/S stamps, IEC 61439 type tests, ATEX/IECEx, UL, CE, NBIC R…': 'مثل: API Q1، API 6D، API 5L، أختام ASME U/S، اختبارات النوع IEC 61439، ATEX/IECEx، UL، CE، NBIC R…',

    // Experience
    'Experience': 'الخبرة',
    'Years of experience in Oil & Gas': 'سنوات الخبرة في النفط والغاز',
    'Years of experience in Power': 'سنوات الخبرة في قطاع الطاقة',
    'Major project references (last 5–10 years)': 'أبرز المشاريع المرجعية (آخر 5–10 سنوات)',
    'Client / end user': 'العميل / المستخدم النهائي',
    'Project': 'المشروع',
    'Scope supplied / executed': 'النطاق المورَّد / المنفَّذ',
    'Sector': 'القطاع',
    'Value (USD)': 'القيمة (دولار أمريكي)',
    '+ Add reference': '+ إضافة مشروع مرجعي',
    'Remove reference': 'حذف المشروع المرجعي',
    'Resources & capacity': 'الموارد والقدرات',
    'Skilled manpower': 'العمالة الماهرة',
    'Semi / unskilled manpower': 'العمالة شبه الماهرة / غير الماهرة',
    'Workshop / factory area (m²)': 'مساحة الورشة / المصنع (م²)',
    'Major owned plant, equipment & facilities': 'أبرز المعدات والآليات والمرافق المملوكة',

    // Declarations
    'Declarations': 'الإقرارات',
    'Anti-bribery & corruption.': 'مكافحة الرشوة والفساد.',
    'We have not offered, paid or received any bribe, kickback or improper payment and comply with applicable anti-corruption laws (e.g. FCPA, UK Bribery Act).': 'نقرّ بأننا لم نعرض أو ندفع أو نتلقَّ أي رشوة أو عمولة غير مشروعة أو مدفوعات غير نظامية، وأننا نلتزم بقوانين مكافحة الفساد المعمول بها (مثل قانون FCPA وقانون الرشوة البريطاني).',
    'Sanctions & export control.': 'العقوبات وضوابط التصدير.',
    'The company, its owners and directors are not subject to UN, EU, UK, US or other applicable sanctions.': 'لا تخضع الشركة ولا ملاكها ولا مديروها لأي عقوبات صادرة عن الأمم المتحدة أو الاتحاد الأوروبي أو المملكة المتحدة أو الولايات المتحدة أو غيرها من العقوبات المعمول بها.',
    'Conflict of interest.': 'تضارب المصالح.',
    'We have a relationship with a PROMERGON employee or their family that must be declared.': 'تربطنا علاقة بأحد موظفي PROMERGON أو بأحد أفراد أسرته يجب الإفصاح عنها.',
    'If yes, provide details': 'إذا كانت الإجابة نعم، فاذكر التفاصيل',
    'Accuracy.': 'صحة المعلومات.',
    'The information provided is true and complete. We accept that false information leads to rejection or removal from the Approved Vendor List, and agree to notify PROMERGON of material changes.': 'نقرّ بأن المعلومات المقدمة صحيحة وكاملة، ونقبل بأن تقديم معلومات غير صحيحة يؤدي إلى رفض الطلب أو الشطب من قائمة الموردين المعتمدين، ونتعهد بإبلاغ PROMERGON بأي تغييرات جوهرية.',
    'Authorised signatory': 'المفوّض بالتوقيع',
    'Full name': 'الاسم الكامل',

    // Documents
    'Missing': 'غير مرفق',
    'Expired': 'منتهي الصلاحية',
    'expired': 'منتهي',
    'Provided': 'مرفق',
    'Expiry date tracked': 'يُتابَع تاريخ الانتهاء',
    'expires {date}': 'ينتهي في {date}',
    'Remove': 'حذف',
    'Upload a document': 'رفع مستند',
    'Document type': 'نوع المستند',
    'Issue date': 'تاريخ الإصدار',
    'Expiry date': 'تاريخ الانتهاء',
    'File': 'الملف',
    'PDF, image, Office or ZIP · max 15 MB': 'PDF أو صورة أو ملف Office أو ZIP · بحد أقصى 15 ميجابايت',
    'Upload': 'رفع',
    'Document register': 'سجل المستندات',
    '* mandatory for {type}': '* إلزامي لفئة: {type}',
    'Document': 'المستند',
    'Status': 'الحالة',
    'Files': 'الملفات',
    'Document uploaded': 'تم رفع المستند',
    'Document removed': 'تم حذف المستند',
    'Remove this document?': 'هل تريد حذف هذا المستند؟',

    // Vendor portal
    'Save draft': 'حفظ المسودة',
    'Draft saved': 'تم حفظ المسودة',
    '← Previous': '→ السابق',
    'Save & continue →': 'حفظ ومتابعة ←',
    'Next →': 'التالي ←',
    'Complete your registration': 'أكمل تسجيلك',
    'Fill in each section, upload the mandatory documents and submit from the final step. Your progress is saved as a draft.': 'املأ كل قسم، وارفع المستندات الإلزامية، ثم قدّم الطلب من الخطوة الأخيرة. يُحفظ تقدمك كمسودة.',
    'Application submitted': 'تم تقديم الطلب',
    'Application under evaluation': 'الطلب قيد التقييم',
    "Submitted {date}. PROMERGON's procurement, technical, QA/QC and HSE teams are reviewing your application. The form is locked during review.": 'قُدّم في {date}. تراجع فرق المشتريات والفنية والجودة والصحة والسلامة والبيئة في PROMERGON طلبك، ويُقفل النموذج خلال المراجعة.',
    'Clarification requested': 'مطلوب توضيح',
    'Please update your application or documents as requested below and resubmit.': 'يرجى تحديث طلبك أو مستنداتك وفق المطلوب أدناه ثم إعادة التقديم.',
    'Approved vendor · {code}': 'مورد معتمد · {code}',
    "You are on PROMERGON's Approved Vendor List. Approval valid until {date}. Keep your certificates up to date by uploading renewals under Documents.": 'شركتك مدرجة في قائمة الموردين المعتمدين لدى PROMERGON، والاعتماد ساري حتى {date}. حافظ على سريان شهاداتك برفع النسخ المجددة في قسم المستندات.',
    'Conditionally approved · {code}': 'معتمد بشروط · {code}',
    'Valid until {date}, subject to the following conditions:': 'ساري حتى {date}، وفق الشروط التالية:',
    'Application not approved': 'لم تتم الموافقة على الطلب',
    'Contact PROMERGON procurement if you wish to discuss re-application.': 'تواصل مع إدارة المشتريات في PROMERGON إذا رغبت في مناقشة إعادة التقديم.',
    'Registration suspended': 'التسجيل موقوف',
    'Ready to submit?': 'هل أنت جاهز للتقديم؟',
    '{n} item(s) outstanding': 'بنود متبقية: {n}',
    'Complete': 'مكتمل',
    'Save your changes to refresh this checklist. The following must be completed before submission:': 'احفظ تغييراتك لتحديث هذه القائمة. يجب استكمال ما يلي قبل التقديم:',
    'All mandatory information and documents are provided.': 'تم تقديم جميع المعلومات والمستندات الإلزامية.',
    'Message to PROMERGON procurement (optional)': 'رسالة إلى إدارة المشتريات في PROMERGON (اختياري)',
    'Summarise how you addressed the clarification…': 'لخّص كيف عالجت طلب التوضيح…',
    'Resubmit application': 'إعادة تقديم الطلب',
    'Submit application': 'تقديم الطلب',
    'Please complete the outstanding items first.': 'يرجى استكمال البنود المتبقية أولًا.',
    'Submit your application to PROMERGON? The form will be locked during review.': 'هل تريد تقديم طلبك إلى PROMERGON؟ سيُقفل النموذج خلال المراجعة.',

    // Dashboard
    'Procurement dashboard': 'لوحة متابعة المشتريات',
    'Vendor registration & prequalification overview': 'نظرة عامة على تسجيل الموردين وتأهيلهم المسبق',
    'Export AVL (CSV)': 'تصدير قائمة الموردين المعتمدين (CSV)',
    'New submissions': 'طلبات جديدة',
    'Under review': 'قيد المراجعة',
    'Awaiting vendor clarification': 'بانتظار توضيح المورد',
    'Drafts in progress': 'مسودات قيد الإعداد',
    'Rejected / suspended': 'مرفوضة / موقوفة',
    'Review queue': 'قائمة المراجعة',
    'All applications →': 'جميع الطلبات ←',
    'Company': 'الشركة',
    'Type': 'النوع',
    'Score': 'الدرجة',
    'Submitted': 'تاريخ التقديم',
    'No applications waiting for review.': 'لا توجد طلبات بانتظار المراجعة.',
    'Expiring / expired documents (60 days)': 'مستندات منتهية أو تنتهي خلال 60 يومًا',
    'Vendor': 'المورد',
    'Expiry': 'تاريخ الانتهاء',
    'No approved-vendor documents expiring soon.': 'لا توجد مستندات لموردين معتمدين تنتهي قريبًا.',
    'Requalification due (90 days)': 'إعادة تأهيل مستحقة (خلال 90 يومًا)',
    'No requalifications due.': 'لا توجد عمليات إعادة تأهيل مستحقة.',
    'Recent activity': 'آخر النشاطات',
    'No activity yet.': 'لا توجد نشاطات بعد.',
    'Resubmitted after clarification': 'أُعيد تقديمه بعد التوضيح',
    'Status → {status}': 'الحالة ← {status}',
    'Registered': 'تاريخ التسجيل',
    'Evaluation recorded': 'تم تسجيل التقييم',
    'User created': 'تم إنشاء المستخدم',
    'User disabled': 'تم تعطيل المستخدم',
    'User enabled': 'تم تفعيل المستخدم',

    // Vendor list
    'Vendor applications': 'طلبات الموردين',
    '{n} record(s)': 'عدد السجلات: {n}',
    'Search company, vendor code, country…': 'ابحث باسم الشركة أو رمز المورد أو الدولة…',
    'Search': 'بحث',
    'All statuses': 'جميع الحالات',
    'All types': 'جميع الأنواع',
    'All sectors': 'جميع القطاعات',
    'All categories': 'جميع الفئات',
    'Categories': 'الفئات',
    'Auto score': 'الدرجة الآلية',
    'Updated': 'آخر تحديث',
    'No vendors match these filters.': 'لا يوجد موردون مطابقون لهذه المعايير.',

    // Vendor detail & workflow
    'Start review': 'بدء المراجعة',
    'Request clarification': 'طلب توضيح',
    'Approve': 'اعتماد',
    'Approve with conditions': 'اعتماد بشروط',
    'Reject': 'رفض',
    'Suspend': 'إيقاف',
    'Clarification needed': 'يلزم توضيح',
    'Application': 'الطلب',
    'Documents ({n})': 'المستندات ({n})',
    'Evaluation ({n})': 'التقييم ({n})',
    'History': 'السجل',
    'Automatic prequalification score': 'درجة التأهيل المسبق الآلية',
    'Section': 'القسم',
    'Criterion': 'المعيار',
    'Points': 'النقاط',
    'Grades: A ≥ 75, B ≥ 60, C ≥ 45, D &lt; 45. The automatic score supports — but does not replace — discipline evaluation.': 'الدرجات: A ≥ 75، B ≥ 60، C ≥ 45، D &lt; 45. تدعم الدرجة الآلية تقييم التخصصات ولا تحل محله.',
    'Record evaluation': 'تسجيل تقييم',
    'Discipline': 'التخصص',
    'Score (0–100)': 'الدرجة (0–100)',
    'Recommendation': 'التوصية',
    'Comments / findings': 'الملاحظات / النتائج',
    'Save evaluation': 'حفظ التقييم',
    'Discipline evaluations': 'تقييمات التخصصات',
    'No evaluations recorded yet.': 'لم تُسجَّل أي تقييمات بعد.',
    '(from {status})': '(من: {status})',
    'System': 'النظام',
    'Workflow actions': 'إجراءات سير العمل',
    'Note / reason': 'ملاحظة / سبب',
    '(sent to vendor for clarification, conditions, rejection or suspension)': '(تُرسل إلى المورد في حالات التوضيح أو الاعتماد بشروط أو الرفض أو الإيقاف)',
    '{n} completeness issue(s):': 'ملاحظات على اكتمال الطلب ({n}):',
    '← All applications': '→ جميع الطلبات',
    'Prequalification': 'التأهيل المسبق',
    '/ 100 automatic': 'من 100 (آلية)',
    '{n} avg. evaluator score': '{n} متوسط درجات المقيّمين',
    'no evaluations yet': 'لا توجد تقييمات بعد',
    'Key facts': 'معلومات أساسية',
    'Approved': 'تاريخ الاعتماد',
    'Requalify by': 'موعد إعادة التأهيل',
    'Conditions': 'الشروط',
    'Primary contact': 'جهة الاتصال الرئيسية',
    'Portal users': 'مستخدمو البوابة',
    'Please enter a note / reason for this action.': 'يرجى إدخال ملاحظة أو سبب لهذا الإجراء.',
    '{action} — done': 'تم: {action}',

    // AVL
    'Approved Vendor List': 'قائمة الموردين المعتمدين',
    '{n} approved supplier(s) & subcontractor(s)': 'عدد الموردين والمقاولين من الباطن المعتمدين: {n}',
    'Download CSV': 'تنزيل ملف CSV',
    'Vendor code': 'رمز المورد',
    'Grade': 'الدرجة',
    'Contact': 'جهة الاتصال',
    'No approved vendors yet.': 'لا يوجد موردون معتمدون بعد.',

    // Users & account
    'User administration': 'إدارة المستخدمين',
    'PROMERGON staff and vendor portal accounts': 'حسابات موظفي PROMERGON ومستخدمي بوابة الموردين',
    'Add staff user': 'إضافة مستخدم من الموظفين',
    'Role': 'الدور',
    'Discipline (evaluators)': 'التخصص (للمقيّمين)',
    'Temporary password': 'كلمة مرور مؤقتة',
    'Create user': 'إنشاء المستخدم',
    'Active': 'نشط',
    'Disabled': 'معطّل',
    'Disable': 'تعطيل',
    'Enable': 'تفعيل',
    'Change password': 'تغيير كلمة المرور',
    'Current password': 'كلمة المرور الحالية',
    'New password': 'كلمة المرور الجديدة',
    'Update password': 'تحديث كلمة المرور',
    'Password updated': 'تم تحديث كلمة المرور',

    // Demo build only
    'Demo version.': 'نسخة تجريبية.',
    'Trial version, available until {date}.': 'نسخة تجريبية متاحة حتى {date}.',
    'Runs in your browser with sample data; nothing is sent anywhere.': 'تعمل في متصفحك ببيانات نموذجية، ولا يُرسل أي شيء إلى أي جهة.',
    'View as': 'العرض بصفة',
    '— signed out —': '— غير مسجّل الدخول —',
    'PROMERGON staff': 'موظفو PROMERGON',
    'Vendors': 'الموردون',
    'Reset sample data': 'استعادة البيانات النموذجية',
    'Sample data restored': 'تمت استعادة البيانات النموذجية',
    'CSV export works in the installed app; it is switched off in this demo.': 'يعمل تصدير CSV في النسخة المثبتة، وهو معطّل في هذه النسخة التجريبية.',
    'File downloads work in the installed app; they are switched off in this demo.': 'يعمل تنزيل الملفات في النسخة المثبتة، وهو معطّل في هذه النسخة التجريبية.',
  };

  // ------------------------------------------------------------ Reference data (by code)
  const CATALOG_AR = {
    vendorTypes: {
      SUPPLIER: 'مورد / موزّع',
      MANUFACTURER: 'مصنّع / الشركة المصنّعة الأصلية',
      SUBCONTRACTOR: 'مقاول من الباطن',
      SERVICE_PROVIDER: 'مقدّم خدمات / استشاري',
    },
    sectors: {
      OG_UPSTREAM: 'النفط والغاز – المنبع (الإنتاج البري / البحري)',
      OG_MIDSTREAM: 'النفط والغاز – القطاع الأوسط (خطوط الأنابيب، التخزين، المحطات)',
      OG_DOWNSTREAM: 'النفط والغاز – المصب (التكرير، البتروكيماويات، معالجة الغاز)',
      PWR_GENERATION: 'الطاقة – التوليد (الحراري، الدورة المركبة)',
      PWR_TND: 'الطاقة – النقل والتوزيع (محطات التحويل، الخطوط الهوائية)',
      PWR_RENEWABLES: 'الطاقة – المتجددة (الشمسية، الرياح، تخزين البطاريات)',
    },
    categories: {
      'S-PIPE': 'الأنابيب والتجهيزات والفلنجات',
      'S-VALV': 'الصمامات والمشغّلات',
      'S-STAT': 'أوعية الضغط والأبراج والمبادلات الحرارية',
      'S-ROTA': 'المعدات الدوّارة (مضخات، ضواغط، توربينات)',
      'S-PKGE': 'الوحدات والمنصات المجمّعة',
      'S-ELEQ': 'المعدات الكهربائية (محولات، لوحات توزيع، مراكز تحكم المحركات، UPS)',
      'S-CABL': 'الكابلات وحوامل الكابلات وملحقاتها',
      'S-INST': 'الأجهزة الدقيقة وأنظمة التحكم DCS / SCADA',
      'S-FGSS': 'أنظمة كشف الحريق والغاز والسلامة ومكافحة الحريق',
      'S-STRS': 'الحديد الإنشائي والمواد المصنّعة',
      'S-CIVM': 'مواد البناء والأعمال المدنية',
      'S-HVAC': 'معدات التكييف والتهوية',
      'S-RENW': 'ألواح الطاقة الشمسية والعواكس وأنظمة تخزين البطاريات ومكونات طاقة الرياح',
      'S-CHEM': 'الكيماويات والمواد الاستهلاكية ومعدات الوقاية الشخصية',
      'S-TELE': 'أنظمة الاتصالات وتقنية المعلومات',
      'W-CIVL': 'الأعمال المدنية وأعمال الحفر والمباني',
      'W-MECH': 'الأعمال الميكانيكية وتركيب المعدات',
      'W-PIPE': 'تصنيع وتركيب الأنابيب',
      'W-PLIN': 'إنشاء خطوط الأنابيب العابرة',
      'W-ELEC': 'التركيبات الكهربائية',
      'W-INST': 'تركيب الأجهزة الدقيقة وفحص الحلقات',
      'W-SUBS': 'إنشاء محطات التحويل (الجهد العالي / الفائق)',
      'W-OHTL': 'أعمال خطوط النقل الهوائية',
      'W-WELD': 'اللحام والمعالجة الحرارية والفحص غير الإتلافي',
      'W-PAIN': 'الدهان والطلاء والعزل',
      'W-SCAF': 'السقالات ووسائل الوصول',
      'W-LIFT': 'الرفع الثقيل والرافعات والنقل',
      'W-CATH': 'الحماية الكاثودية',
      'W-COMM': 'أعمال ما قبل التشغيل والتشغيل',
      'V-ENGR': 'خدمات الهندسة والتصميم',
      'V-INSP': 'خدمات الفحص والاختبار من طرف ثالث',
      'V-SURV': 'المساحة والدراسات الجيوتقنية',
      'V-LOGI': 'الخدمات اللوجستية والشحن والتخليص الجمركي',
      'V-MANP': 'توريد القوى العاملة',
      'V-CAMP': 'السكن والإعاشة ومرافق المواقع',
    },
    documentTypes: {
      CR: 'السجل التجاري / الرخصة التجارية',
      TAX: 'شهادة التسجيل الضريبي / ضريبة القيمة المضافة',
      PROFILE: 'ملف تعريف الشركة',
      FIN: 'القوائم المالية المدققة (آخر 3 سنوات)',
      BANK: 'خطاب مرجعي من البنك',
      ORG: 'الهيكل التنظيمي',
      ISO9001: 'شهادة ISO 9001',
      ISO14001: 'شهادة ISO 14001',
      ISO45001: 'شهادة ISO 45001',
      HSE_MANUAL: 'دليل وسياسة الصحة والسلامة والبيئة',
      QA_MANUAL: 'دليل ضمان الجودة وضبطها',
      HSE_STATS: 'إحصاءات الصحة والسلامة والبيئة (3 سنوات، موقّعة)',
      INSURANCE: 'شهادات التأمين (جميع أخطار المقاولين / مسؤولية صاحب العمل / المسؤولية العامة)',
      PRODUCT_CERT: 'شهادات المنتجات (API، ASME، IEC، UL، ATEX…)',
      MAF: 'خطاب تفويض من الشركة المصنّعة',
      CATALOGUE: 'كتالوج المنتجات / نشرات البيانات الفنية',
      REFERENCES: 'خطابات مرجعية من العملاء / شهادات إنجاز',
      CODE_OF_CONDUCT: 'مدونة قواعد سلوك الموردين لدى PROMERGON (موقّعة)',
      OTHER: 'مستند داعم آخر',
    },
    statuses: {
      DRAFT: 'مسودة',
      SUBMITTED: 'مُقدَّم',
      UNDER_REVIEW: 'قيد المراجعة',
      CLARIFICATION_REQUIRED: 'مطلوب توضيح',
      APPROVED: 'معتمد',
      CONDITIONALLY_APPROVED: 'معتمد بشروط',
      REJECTED: 'مرفوض',
      SUSPENDED: 'موقوف',
    },
    roles: {
      VENDOR: 'مورد',
      PROCUREMENT_OFFICER: 'مسؤول مشتريات',
      EVALUATOR: 'مُقيِّم',
      PROCUREMENT_MANAGER: 'مدير المشتريات',
      ADMIN: 'مسؤول النظام',
    },
    disciplines: {
      TECHNICAL: 'الفني / الهندسي',
      QA_QC: 'الجودة (ضمان الجودة وضبطها)',
      HSE: 'الصحة والسلامة والبيئة',
      FINANCE: 'المالي',
      COMMERCIAL: 'التجاري / الامتثال',
    },
  };

  // ------------------------------------------------------------ Messages from the server
  // Exact messages, then templates whose {placeholders} are filled from the English text.
  const SERVER_AR = {
    'A note / reason is required for this action.': 'يلزم إدخال ملاحظة أو سبب لهذا الإجراء.',
    'A valid email address is required.': 'يلزم إدخال بريد إلكتروني صحيح.',
    'A valid year of establishment is required.': 'يلزم إدخال سنة تأسيس صحيحة.',
    'All mandatory declarations (anti-bribery, sanctions, accuracy) must be accepted.': 'يجب الموافقة على جميع الإقرارات الإلزامية (مكافحة الرشوة، العقوبات، صحة المعلومات).',
    'An account with this email already exists.': 'يوجد حساب مسجل بهذا البريد الإلكتروني.',
    'Application has already been submitted.': 'تم تقديم الطلب مسبقًا.',
    'Application is incomplete.': 'الطلب غير مكتمل.',
    'Authorised signatory name and title are required.': 'يلزم إدخال اسم المفوّض بالتوقيع ومنصبه.',
    'Bank name and account / IBAN are required.': 'يلزم إدخال اسم البنك ورقم الحساب / الآيبان.',
    'Comments are required unless recommending approval.': 'الملاحظات مطلوبة ما لم تكن التوصية بالاعتماد.',
    'Commercial registration number is required.': 'يلزم إدخال رقم السجل التجاري.',
    'Company legal name is required.': 'يلزم إدخال الاسم القانوني للشركة.',
    'Company name is required.': 'يلزم إدخال اسم الشركة.',
    'Country of registration is required.': 'يلزم إدخال دولة التسجيل.',
    'Cross-origin request blocked.': 'تم حظر طلب من مصدر خارجي.',
    'Current password is incorrect.': 'كلمة المرور الحالية غير صحيحة.',
    'Document not found.': 'المستند غير موجود.',
    'Documents cannot be removed at this stage.': 'لا يمكن حذف المستندات في هذه المرحلة.',
    'Documents cannot be uploaded at this stage.': 'لا يمكن رفع المستندات في هذه المرحلة.',
    'Downloading files is switched off in this demo.': 'تنزيل الملفات معطّل في هذه النسخة التجريبية.',
    'Email already in use.': 'البريد الإلكتروني مستخدم مسبقًا.',
    'Evaluations can only be recorded while the application is under review.': 'لا يمكن تسجيل التقييمات إلا أثناء مراجعة الطلب.',
    'Evaluators need a discipline.': 'يجب تحديد تخصص للمقيّمين.',
    'Expiry date cannot be before the issue date.': 'لا يمكن أن يسبق تاريخ الانتهاء تاريخ الإصدار.',
    'File is no longer available.': 'الملف لم يعد متاحًا.',
    'File is too large (max 15 MB).': 'حجم الملف كبير جدًا (الحد الأقصى 15 ميجابايت).',
    'Insufficient permissions.': 'لا تملك الصلاحيات الكافية.',
    'Internal error in demo.': 'حدث خطأ داخلي في النسخة التجريبية.',
    'Internal server error.': 'حدث خطأ داخلي في الخادم.',
    'Invalid email or password.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    'Malformed JSON.': 'صيغة البيانات غير صحيحة.',
    'Name required.': 'الاسم مطلوب.',
    'No file uploaded.': 'لم يتم رفع أي ملف.',
    'Not found.': 'غير موجود.',
    'Password must be at least 10 characters, with letters and numbers.': 'يجب ألا تقل كلمة المرور عن 10 أحرف، وأن تتضمن حروفًا وأرقامًا.',
    'Password must be at least 10 characters.': 'يجب ألا تقل كلمة المرور عن 10 أحرف.',
    'Password must contain letters and numbers.': 'يجب أن تتضمن كلمة المرور حروفًا وأرقامًا.',
    'Please sign in.': 'يرجى تسجيل الدخول.',
    'Primary contact name, valid email and phone are required.': 'يلزم إدخال اسم جهة الاتصال الرئيسية وبريد إلكتروني صحيح ورقم هاتف.',
    'Provide annual turnover for at least one of the last three years.': 'أدخل حجم الأعمال السنوي لسنة واحدة على الأقل من السنوات الثلاث الأخيرة.',
    'Registered address is required.': 'يلزم إدخال العنوان المسجل.',
    'Score must be a whole number from 0 to 100.': 'يجب أن تكون الدرجة عددًا صحيحًا من 0 إلى 100.',
    'Select a staff role.': 'اختر دورًا وظيفيًا.',
    'Select a valid discipline.': 'اختر تخصصًا صحيحًا.',
    'Select a valid recommendation.': 'اختر توصية صحيحة.',
    'Select a vendor type.': 'اختر نوع المورد.',
    'Select at least one product / service category.': 'اختر فئة منتجات / خدمات واحدة على الأقل.',
    'Select at least one sector (Oil & Gas / Power).': 'اختر قطاعًا واحدًا على الأقل (النفط والغاز / الطاقة).',
    'Staff access required.': 'هذه الصفحة مخصصة للموظفين.',
    'Subcontractors must declare fatalities in the last 3 years.': 'يجب على المقاولين من الباطن الإفصاح عن الوفيات خلال آخر 3 سنوات.',
    'Subcontractors must declare their TRIR.': 'يجب على المقاولين من الباطن الإفصاح عن معدل الحوادث المسجلة (TRIR).',
    'Tax / VAT number is required.': 'يلزم إدخال الرقم الضريبي / رقم ضريبة القيمة المضافة.',
    'This document type requires an expiry date.': 'يتطلب هذا النوع من المستندات تاريخ انتهاء.',
    'Too many failed attempts. Try again in 15 minutes.': 'محاولات فاشلة كثيرة. حاول مرة أخرى بعد 15 دقيقة.',
    'Unknown document type.': 'نوع مستند غير معروف.',
    'User not found.': 'المستخدم غير موجود.',
    'Valid email required.': 'يلزم إدخال بريد إلكتروني صحيح.',
    'Vendor account required.': 'هذه الصفحة مخصصة لحسابات الموردين.',
    'Vendor not found.': 'المورد غير موجود.',
    'You cannot change your own account here.': 'لا يمكنك تعديل حسابك من هنا.',
    'Your application is locked while it is being processed.': 'طلبك مقفل أثناء معالجته.',
    'Your name is required.': 'يلزم إدخال اسمك.',
    'Your role cannot perform this action.': 'لا يسمح دورك بتنفيذ هذا الإجراء.',
    // Score sections and criteria
    'Documents': 'المستندات',
    'Quality': 'الجودة',
    'HSE': 'الصحة والسلامة والبيئة',
    'Financial': 'المالية',
    'Experience': 'الخبرة',
    'Audited financial statements': 'القوائم المالية المدققة',
    'Bank reference': 'خطاب مرجعي من البنك',
    'HSE policy in place': 'وجود سياسة للصحة والسلامة والبيئة',
    'ISO 14001 certified': 'حاصلة على شهادة ISO 14001',
    'ISO 45001 certified': 'حاصلة على شهادة ISO 45001',
    'ISO 9001 certified': 'حاصلة على شهادة ISO 9001',
    'Zero fatalities in last 3 years': 'لا وفيات خلال آخر 3 سنوات',
    'Product / industry certifications (API, ASME, IEC…)': 'شهادات المنتجات والصناعة (API، ASME، IEC…)',
    'QA/QC manual': 'دليل ضمان الجودة وضبطها',
    'Issue date': 'تاريخ الإصدار',
    'Expiry date': 'تاريخ الانتهاء',
    'not declared': 'غير مُفصح عنه',
  };
  const SERVER_PATTERNS_AR = [
    ['{field} must be YYYY-MM-DD.', 'يجب أن يكون {field} بالصيغة YYYY-MM-DD.'],
    ['Cannot move from {from} to {to}.', 'لا يمكن نقل الطلب من «{from}» إلى «{to}».'],
    ['Document has expired: {doc}.', 'المستند منتهي الصلاحية: {doc}.'],
    ['Expiry date missing for: {doc} ({file}).', 'تاريخ الانتهاء غير مُدخل لـ: {doc} ({file}).'],
    ['Missing mandatory document: {doc}.', 'مستند إلزامي غير مرفق: {doc}.'],
    ['You may only evaluate the {discipline} discipline.', 'يمكنك تقييم تخصص «{discipline}» فقط.'],
    ['File type not allowed. Allowed: {list}', 'نوع الملف غير مسموح به. الأنواع المسموح بها: {list}'],
    ['Mandatory documents valid ({ok}/{all})', 'المستندات الإلزامية السارية ({ok}/{all})'],
    ['Relevant O&G / Power references ({n})', 'مشاريع مرجعية ذات صلة بالنفط والغاز / الطاقة ({n})'],
    ['Sector experience ({n} yrs)', 'الخبرة في القطاع ({n} سنة)'],
    ['Years in business ({n})', 'سنوات العمل ({n})'],
    ['Average annual turnover ({n} yr declared)', 'متوسط حجم الأعمال السنوي (السنوات المُفصح عنها: {n})'],
    ['TRIR {x} (≤0.5 best)', 'معدل الحوادث المسجلة TRIR: {x} (الأفضل ≤ 0.5)'],
  ];

  // ------------------------------------------------------------ Engine
  const KEY = 'prm-lang';
  const SUPPORTED = ['en', 'ar'];
  function initialLang() {
    try { const s = root.localStorage && root.localStorage.getItem(KEY); if (SUPPORTED.includes(s)) return s; } catch { /* storage blocked */ }
    const nav = (root.navigator && (root.navigator.language || '')) || '';
    return nav.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }

  const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s);
  const toRegex = (tpl) => new RegExp('^' + tpl.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\w+)\\?\}/g, '(.+?)').replace(/\{(\w+)\}/g, '(.+?)') + '$');
  const PATTERNS = SERVER_PATTERNS_AR.map(([en, ar]) => ({ re: toRegex(en), names: [...en.matchAll(/\{(\w+)\}/g)].map((m) => m[1]), ar }));

  // English catalog names -> Arabic, filled from /api/meta so server text can be translated.
  let nameMap = {};

  const I18N = {
    lang: initialLang(),
    AR, CATALOG_AR, SERVER_AR, SERVER_PATTERNS_AR,
    setLang(lang) {
      this.lang = SUPPORTED.includes(lang) ? lang : 'en';
      try { root.localStorage && root.localStorage.setItem(KEY, this.lang); } catch { /* storage blocked */ }
      if (root.document) {
        const html = root.document.documentElement;
        html.lang = this.lang;
        html.dir = this.lang === 'ar' ? 'rtl' : 'ltr';
        root.document.title = this.lang === 'ar' ? 'PROMERGON – تسجيل الموردين' : 'PROMERGON Vendor Registration';
        root.dispatchEvent && root.dispatchEvent(new root.CustomEvent('langchange', { detail: this.lang }));
      }
    },
    // Gregorian calendar with Western digits, as used in Gulf business documents.
    locale() { return this.lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : undefined; },
    t(text, vars) { return fill(this.lang === 'ar' && AR[text] !== undefined ? AR[text] : text, vars); },
    /** Return a copy of /api/meta with labels in the current language (codes unchanged). */
    localizeMeta(meta) {
      nameMap = {};
      if (!meta) return meta;
      const out = JSON.parse(JSON.stringify(meta));
      for (const k of ['vendorTypes', 'sectors', 'statuses', 'roles', 'disciplines']) {
        for (const code of Object.keys(meta[k] || {})) {
          const ar = CATALOG_AR[k][code];
          if (ar) nameMap[meta[k][code]] = ar;
          if (this.lang === 'ar' && ar) out[k][code] = ar;
        }
      }
      for (const code of Object.keys(meta.documentTypes || {})) {
        const ar = CATALOG_AR.documentTypes[code];
        if (ar) nameMap[meta.documentTypes[code].name] = ar;
        if (this.lang === 'ar' && ar) out.documentTypes[code].name = ar;
      }
      (out.categories || []).forEach((c, i) => {
        const ar = CATALOG_AR.categories[c.code];
        if (ar) nameMap[meta.categories[i].name] = ar;
        if (this.lang === 'ar' && ar) c.name = ar;
      });
      return out;
    },
    /** Translate a message produced by the server (errors, checklist items, score labels). */
    server(msg) {
      if (this.lang !== 'ar' || typeof msg !== 'string') return msg;
      if (SERVER_AR[msg]) return SERVER_AR[msg];
      for (const p of PATTERNS) {
        const m = msg.match(p.re);
        if (!m) continue;
        const vars = {};
        p.names.forEach((n, i) => { const v = m[i + 1]; vars[n] = nameMap[v] || SERVER_AR[v] || v; });
        return fill(p.ar, vars);
      }
      return msg;
    },
  };

  root.I18N = I18N;
  root.t = (text, vars) => I18N.t(text, vars);
  if (typeof module !== 'undefined' && module.exports) module.exports = I18N;
})(typeof window !== 'undefined' ? window : globalThis);
