'use strict';
/*
 * Interface language. Arabic (right-to-left) is the default; English is available
 * from the toggle in the top bar. Strings are written in English in app.js and
 * looked up here; anything missing falls back to the English text.
 */
const I18N = (() => {
  const AR = {
    // navigation & shell
    'Catalog': 'المنتجات', 'Cart': 'السلة', 'My orders': 'طلباتي', 'Orders': 'الطلبات', 'My products': 'منتجاتي',
    'Available jobs': 'المهام المتاحة', 'My deliveries': 'توصيلاتي', 'Verification': 'التوثيق', 'All orders': 'كل الطلبات',
    'Log out': 'تسجيل الخروج', 'Loading…': 'جارٍ التحميل…', 'English': 'English',
    'Demo version: runs entirely in your browser, data stays on this device.': 'نسخة تجريبية: تعمل بالكامل داخل متصفحك، والبيانات تبقى على هذا الجهاز.',
    'Reset demo data': 'إعادة ضبط البيانات التجريبية',

    // sign in / register
    'Sign in': 'تسجيل الدخول', 'Email': 'البريد الإلكتروني', 'Password': 'كلمة المرور',
    'New pharmacy, supplier company or driver?': 'صيدلية أو شركة أو سائق جديد؟', 'Create an account': 'إنشاء حساب',
    'Demo accounts': 'حسابات تجريبية', 'Password for all demo accounts:': 'كلمة المرور لكل الحسابات التجريبية:',
    'Pharmacy': 'صيدلية', 'Supplier': 'شركة مورّدة', 'Driver': 'سائق', 'Admin': 'الإدارة',
    'I am a': 'نوع الحساب', 'Pharmacy (buyer)': 'صيدلية (مشترٍ)',
    'Pharmaceutical company / distributor (seller)': 'شركة أدوية / موزّع (بائع)', 'Delivery driver': 'سائق توصيل',
    'Your name': 'الاسم', 'Phone': 'رقم الهاتف', 'Password (min 8 characters)': 'كلمة المرور (8 أحرف على الأقل)',
    'Business name': 'اسم المنشأة', 'License number': 'رقم الترخيص', 'Address': 'العنوان', 'City': 'المدينة',
    'Vehicle': 'المركبة', 'e.g. Motorbike, Van': 'مثال: دراجة نارية، سيارة فان',
    'Licenses are checked by Maa before you can buy or sell.': 'تراجع منصة Maa التراخيص قبل السماح بالبيع أو الشراء.',
    'Back to sign in': 'العودة إلى تسجيل الدخول',

    // pending approval
    'Almost there': 'خطوة أخيرة',
    'Your driver account is waiting for approval by the Maa team.': 'حساب السائق بانتظار موافقة فريق Maa.',
    '{name} is waiting for license verification (license {license}).': '{name} بانتظار التحقق من الترخيص (رقم الترخيص {license}).',
    "We'll unlock ordering and deliveries as soon as it's approved.": 'سنفعّل الطلبات والتوصيل فور الموافقة.',
    'Check again': 'تحقّق مجدداً',

    // catalog
    'Order from suppliers': 'اطلب من المورّدين', 'Search by brand, generic name or SKU': 'ابحث بالاسم التجاري أو العلمي أو رمز المنتج',
    'All categories': 'كل الفئات', 'All suppliers': 'كل المورّدين', 'Search': 'بحث', 'No products match.': 'لا توجد منتجات مطابقة.',
    'Minimum order is {n}': 'الحد الأدنى للطلب {n}', 'Only {n} in stock': 'المتوفر {n} فقط', 'Added {qty} × {name}': 'أُضيف {qty} × {name}',
    'Cold chain': 'سلسلة تبريد', 'Sold by': 'المورّد:', '{n} in stock': 'متوفر: {n}', 'Out of stock': 'غير متوفر',
    'min {n}': 'الحد الأدنى {n}', 'Quantity': 'الكمية', 'Add to cart': 'أضف إلى السلة', '{n} in cart': 'في السلة: {n}',

    // cart
    'Your cart is empty.': 'سلتك فارغة.', 'Browse the catalog': 'تصفّح المنتجات', 'Product': 'المنتج', 'Price': 'السعر',
    'Qty': 'الكمية', 'Total': 'الإجمالي', 'Remove': 'إزالة',
    'Delivered as a separate shipment · delivery {fee}': 'تُسلَّم كشحنة مستقلة · التوصيل {fee}',
    'Products': 'المنتجات', 'Delivery ({n} shipments)': 'التوصيل (عدد الشحنات: {n})', 'Delivery (1 shipment)': 'التوصيل (شحنة واحدة)',
    'Payment': 'طريقة الدفع', 'Cash on delivery': 'الدفع عند الاستلام', 'Supplier credit / invoice': 'آجل لدى المورّد / فاتورة',
    'Notes for suppliers (optional)': 'ملاحظات للمورّدين (اختياري)', 'Place order': 'تأكيد الطلب',
    'Order placed': 'تم إرسال الطلب', '{n} orders placed, one per supplier': 'تم إرسال الطلبات (العدد: {n})، طلب لكل مورّد',

    // order lists
    'Active': 'الجارية', 'Delivered': 'تم التسليم', 'Delivered orders': 'المُسلَّمة', 'Closed': 'المغلقة', 'All': 'الكل', 'New': 'جديدة', 'To pack': 'قيد التجهيز',
    'Awaiting driver': 'بانتظار سائق', 'In transit': 'في الطريق', 'Done': 'المنتهية', 'Current': 'الحالية', 'Completed': 'المكتملة',
    'Incoming orders': 'الطلبات الواردة', 'Route': 'المسار', 'Items': 'الأصناف', 'Status': 'الحالة', 'Updated': 'آخر تحديث',
    'Nothing here yet.': 'لا يوجد شيء هنا بعد.',

    // statuses
    'Awaiting supplier': 'بانتظار المورّد', 'Being prepared': 'قيد التجهيز', 'Rejected': 'مرفوض', 'Cancelled': 'ملغى',
    'Ready for pickup': 'جاهز للاستلام', 'Driver assigned': 'تم تعيين سائق', 'On the way': 'في الطريق',

    // order detail
    'Accept order': 'قبول الطلب', 'Reject': 'رفض', 'Packed · ready for pickup': 'تم التجهيز · جاهز للاستلام',
    'Cancel order': 'إلغاء الطلب', 'Take this delivery': 'استلم هذه المهمة', 'Collected from supplier': 'تم الاستلام من المورّد',
    'Give up job': 'التخلي عن المهمة', '6-digit code from pharmacy': 'رمز الصيدلية (6 أرقام)', 'Confirm delivery': 'تأكيد التسليم',
    'Back': 'رجوع', 'Order #{id}': 'طلب رقم {id}', 'Your delivery code': 'رمز التسليم الخاص بك',
    'give this to the driver when the goods arrive': 'أعطه للسائق عند وصول البضاعة',
    'Pickup': 'الاستلام من', 'Deliver to': 'التسليم إلى', 'Not assigned yet': 'لم يُعيَّن بعد', 'Payment:': 'الدفع:',
    'Supplier credit': 'آجل لدى المورّد', 'Cash on delivery · collect {amount}': 'الدفع عند الاستلام · يُحصَّل {amount}',
    'Unit': 'سعر الوحدة', 'Delivery': 'التوصيل', 'Notes:': 'ملاحظات:', 'Tracking': 'تتبّع الطلب',
    'Status updated': 'تم تحديث الحالة',
    'Reason for rejecting (shown to the pharmacy)': 'سبب الرفض (يظهر للصيدلية)', 'Reason for cancelling (optional)': 'سبب الإلغاء (اختياري)',
    'Reject order': 'رفض الطلب', 'Go back': 'تراجع', 'Delivery confirmed': 'تم تأكيد التسليم',

    // timeline notes written by the server
    'Packed and waiting for a driver': 'تم التجهيز وبانتظار سائق', 'Driver released the job': 'تخلّى السائق عن المهمة',
    'Collected from supplier, on the way': 'تم الاستلام من المورّد، في الطريق', 'Handed over to pharmacy': 'تم التسليم للصيدلية',
    'Driver {name} assigned': 'تم تعيين السائق {name}',

    // supplier products
    'Edit {name}': 'تعديل {name}', 'Add a product': 'إضافة منتج', 'Brand name': 'الاسم التجاري', 'Generic name': 'الاسم العلمي',
    'Category': 'الفئة', 'e.g. Antibiotics': 'مثال: مضادات حيوية', 'Form': 'الشكل الدوائي', 'Tablet, Syrup…': 'أقراص، شراب…',
    'Strength': 'التركيز', 'Pack size': 'حجم العبوة', 'Box of 20': 'علبة 20', 'SKU': 'رمز المنتج',
    'Price per pack ({currency})': 'سعر العبوة ({currency})', 'Stock (packs)': 'المخزون (عبوات)', 'Minimum order': 'الحد الأدنى للطلب',
    'Needs cold chain': 'يحتاج سلسلة تبريد', 'Listed for sale': 'معروض للبيع', 'Save changes': 'حفظ التعديلات',
    'Add product': 'إضافة المنتج', 'Cancel': 'إلغاء', 'Stock': 'المخزون', 'Min': 'الحد الأدنى', 'Cold': 'تبريد', 'low': 'منخفض',
    'Listed': 'معروض', 'Hidden': 'مخفي', 'Edit': 'تعديل', 'No products yet. Add your first one above.': 'لا توجد منتجات بعد. أضف أول منتج من النموذج أعلاه.',
    'Product updated': 'تم تحديث المنتج', 'Product added': 'تمت إضافة المنتج',

    // driver
    'Pick up': 'الاستلام من', 'Drop off': 'التسليم إلى', '{n} products': 'عدد الأصناف: {n}', '1 product': 'صنف واحد',
    'Collect {amount}': 'يُحصَّل {amount}', 'Take job': 'استلم المهمة', 'Details': 'التفاصيل',
    'No deliveries waiting right now. This page refreshes automatically.': 'لا توجد توصيلات بانتظارك الآن. تتحدّث الصفحة تلقائياً.',
    'Job is yours. Head to the supplier.': 'المهمة لك. توجّه إلى المورّد.',

    // admin
    'In progress': 'قيد التنفيذ', 'Delivered value': 'قيمة الطلبات المُسلَّمة', 'Pharmacies & suppliers': 'الصيدليات والمورّدون',
    'Name': 'الاسم', 'Type': 'النوع', 'License': 'الترخيص', 'Verified': 'موثّق', 'Pending': 'قيد المراجعة', 'Suspend': 'إيقاف',
    'Verify': 'توثيق', 'Drivers': 'السائقون', 'Approved': 'معتمد', 'Approve': 'اعتماد', 'pharmacy': 'صيدلية', 'supplier': 'مورّد',

    // demo guide
    'Try it in 6 steps': 'جرّب التطبيق في 6 خطوات', 'Show steps': 'إظهار الخطوات', 'Hide steps': 'إخفاء الخطوات',
    'Pharmacy: add products to the cart and place the order': 'الصيدلية: أضف منتجات إلى السلة ثم اضغط «تأكيد الطلب»',
    'Supplier: accept the order': 'الشركة: اضغط «قبول الطلب»',
    'Supplier: mark it packed and ready for pickup': 'الشركة: اضغط «تم التجهيز · جاهز للاستلام»',
    'Driver: take the delivery job': 'السائق: اضغط «استلم هذه المهمة»',
    'Driver: confirm collection from the supplier': 'السائق: اضغط «تم الاستلام من المورّد»',
    'Driver: enter the delivery code {code} from the pharmacy': 'السائق: أدخل رمز التسليم {code} الذي تعطيه الصيدلية، ثم اضغط «تأكيد التسليم»',
    'Go to this step': 'انتقل لهذه الخطوة', 'Switch role:': 'بدّل الدور:',
    'Done! The order was delivered. Try another order, or open the admin page.': 'اكتملت التجربة! تم تسليم الطلب. جرّب طلباً جديداً أو افتح صفحة الإدارة.',
    'Start a new order': 'ابدأ طلباً جديداً', 'Al Wadi (supplier)': 'شركة الوادي', 'Sahara (supplier)': 'شركة الصحراء',

    // ordering flow (v3)
    'New order': 'طلب جديد', 'Products': 'المنتجات', 'Update products': 'تحديث المنتجات', 'Payment & API': 'الدفع والربط',
    'Full payment upfront': 'دفع كامل القيمة مقدماً', 'Deposit {pct}%, rest on delivery': 'دفعة مقدمة {pct}% والباقي عند الاستلام',
    'Credit, {days} days': 'آجل (دين) لمدة {days} يوماً', 'Paid in full': 'مدفوع بالكامل', 'Credit due {date}': 'آجل، يستحق في {date}',
    'On credit': 'آجل', 'Upfront payment received': 'تم استلام المقدّم', 'Awaiting payment': 'بانتظار الدفع',
    'The minimum order with this company is {amount}': 'الحد الأدنى للطلب من هذه الشركة {amount}',
    'This order is above your remaining credit with this company ({amount})': 'قيمة الطلب أكبر من رصيدك الآجل المتبقي لدى هذه الشركة ({amount})',
    'Record the upfront payment first: {paid} of {required} received': 'سجّل الدفعة المقدمة أولاً: استُلم {paid} من {required}',
    'That is more than the amount still owed ({amount})': 'المبلغ أكبر من المتبقي على الطلب ({amount})',
    'No connection. Check the internet and try again.': 'لا يوجد اتصال. تحقّق من الإنترنت وحاول مجدداً.',
    'Full payment': 'دفع كامل', 'Deposit {pct}%': 'مقدّم {pct}%', 'Credit {days} days': 'آجل {days} يوماً',
    'Choose the company': 'اختر الشركة', 'Choose products': 'اختر الأصناف', 'Payment and confirm': 'الدفع والتأكيد',
    'Which company do you want to order from?': 'من أي شركة تريد الطلب؟', 'Search companies': 'ابحث عن شركة',
    'Draft: {n} items': 'مسودة: {n} أصناف', 'Prices updated {date}': 'الأسعار محدّثة في {date}', 'Minimum order {amount}': 'الحد الأدنى للطلب {amount}',
    'No minimum order': 'لا يوجد حد أدنى للطلب', 'Your available credit: {amount}': 'رصيدك الآجل المتاح: {amount}', 'Open products': 'عرض المنتجات',
    'No companies are available yet.': 'لا توجد شركات متاحة بعد.', 'Change company': 'تغيير الشركة',
    'This company has no products listed yet.': 'لا توجد منتجات معروضة لدى هذه الشركة بعد.',
    'Add': 'إضافة', 'Less': 'إنقاص', 'More': 'زيادة', '{n} items': 'الأصناف: {n}', 'Fix the highlighted quantities': 'صحّح الكميات المظللة',
    'Add {amount} more to reach the minimum order': 'أضف {amount} للوصول إلى الحد الأدنى للطلب',
    'Delivery fee {amount} is added at checkout': 'تُضاف رسوم التوصيل {amount} عند الدفع', 'Continue to payment': 'متابعة إلى الدفع',
    'Enter a whole number': 'أدخل رقماً صحيحاً', 'Pay the full amount now': 'دفع كامل القيمة الآن', 'Pay now: {amount}': 'تدفع الآن: {amount}',
    'Deposit {pct}% now, the rest on delivery': 'دفعة مقدمة {pct}% الآن، والباقي عند الاستلام', 'Now: {now} · On delivery: {later}': 'الآن: {now} · عند الاستلام: {later}',
    'Credit: pay within {days} days of delivery': 'آجل (دين): الدفع خلال {days} يوماً من الاستلام',
    'Nothing to pay now · Your available credit: {amount}': 'لا تدفع شيئاً الآن · رصيدك الآجل المتاح: {amount}',
    'Not available: this order is above your available credit ({amount})': 'غير متاح: قيمة الطلب أكبر من رصيدك الآجل المتاح ({amount})',
    'Review and pay': 'المراجعة والدفع', 'Edit items': 'تعديل الأصناف', 'How will you pay?': 'كيف ستدفع؟',
    'These are the payment options {company} offers.': 'هذه طرق الدفع التي تقدّمها {company}.', 'Notes for the company (optional)': 'ملاحظات للشركة (اختياري)',
    'Send order to the company': 'إرسال الطلب إلى الشركة',
    'The company reviews the order and confirms your payment. Then it is packed and sent with a driver, and you can follow it under My orders.': 'تراجع الشركة الطلب وتؤكد استلام دفعتك، ثم يُجهَّز ويُرسل مع سائق، ويمكنك متابعته من «طلباتي».',
    'Transfer {amount} to the company': 'حوّل {amount} إلى الشركة', 'The company will send you its bank details.': 'سترسل لك الشركة بيانات حسابها المصرفي.',
    'Transfer receipt number (optional, you can add it later)': 'رقم إيصال التحويل (اختياري، يمكنك إضافته لاحقاً)',
    'Your order was sent to the company': 'تم إرسال طلبك إلى الشركة',
    'Payment terms': 'طريقة الدفع', 'Payment details': 'الدفع', 'Order total': 'قيمة الطلب', 'Due before dispatch': 'المطلوب قبل الشحن', 'Received by the company': 'المستلم من الشركة',
    'Remaining': 'المتبقي', 'Paid to the driver on delivery': 'يُدفع للسائق عند الاستلام', 'Credit due date': 'تاريخ استحقاق الدين',
    'Transfer receipt no.': 'رقم إيصال التحويل', 'Transfer {amount} so the company can send your order': 'حوّل {amount} لتتمكن الشركة من إرسال طلبك',
    'Transfer receipt number': 'رقم إيصال التحويل', 'Add receipt number': 'إضافة رقم الإيصال', 'Update receipt number': 'تحديث رقم الإيصال',
    'Record a payment you received': 'تسجيل دفعة مستلمة', '{amount} must be received before you can dispatch this order.': 'يجب استلام {amount} قبل شحن هذا الطلب.',
    'Amount ({currency})': 'المبلغ ({currency})', 'Method': 'الطريقة', 'Reference (optional)': 'المرجع (اختياري)', 'Record payment': 'تسجيل الدفعة',
    'Payments received': 'الدفعات المستلمة', 'Accept order and payment terms': 'قبول الطلب وطريقة الدفع',
    'Record the upfront payment below first': 'سجّل الدفعة المقدمة في الأسفل أولاً', 'Collect {amount} in cash from the pharmacy': 'حصّل {amount} نقداً من الصيدلية',
    'Enter the amount received': 'أدخل المبلغ المستلم', 'Payment recorded': 'تم تسجيل الدفعة', 'Receipt number sent to the company': 'تم إرسال رقم الإيصال إلى الشركة',
    'Awaiting company approval': 'بانتظار موافقة الشركة', 'Accepted by the company': 'وافقت الشركة', 'Payment received': 'تم استلام دفعة',
    'Transfer receipt added': 'أُضيف رقم إيصال التحويل', 'Bank transfer': 'تحويل مصرفي', 'Cash': 'نقداً', 'Cheque': 'صك', 'Card': 'بطاقة', 'Other': 'أخرى',
    'Sent': 'أُرسل', 'Accepted': 'قُبل', 'Packed': 'جُهّز',
    'The company is reviewing your order.': 'الشركة تراجع طلبك.', 'Waiting for the company to confirm your payment.': 'بانتظار تأكيد الشركة لاستلام دفعتك.',
    'The company is packing your order.': 'الشركة تجهّز طلبك.', 'Waiting for a driver to collect it.': 'بانتظار سائق لاستلامه.',
    'Check the items and payment terms, then accept or reject.': 'راجع الأصناف وطريقة الدفع، ثم اقبل الطلب أو ارفضه.',

    // supplier products & import
    'Last updated {date}': 'آخر تحديث {date}', 'Update from Excel': 'تحديث من ملف Excel', 'Add one product': 'إضافة منتج واحد',
    'Product code (SKU)': 'رمز المنتج (SKU)', 'No products yet.': 'لا توجد منتجات بعد.', 'Upload your product list from Excel': 'ارفع قائمة منتجاتك من ملف Excel',
    'Upload your price and stock list whenever it changes. Products are matched by product code: existing codes are updated, new codes are added. You see every change before anything is saved.': 'ارفع قائمة الأسعار والكميات كلما تغيّرت. تُطابَق المنتجات برمز المنتج: الرموز الموجودة تُحدَّث، والرموز الجديدة تُضاف. وترى كل تغيير قبل حفظ أي شيء.',
    'Prepare the file': 'جهّز الملف', 'An Excel (.xlsx) or CSV file with one product per row. The first row holds the column names, in Arabic or English:': 'ملف Excel ‏(.xlsx) أو CSV، كل منتج في صف. الصف الأول لأسماء الأعمدة، بالعربية أو الإنجليزية:',
    'Column': 'العمود', 'Required': 'إلزامي', 'Example': 'مثال', 'Yes': 'نعم', 'No': 'لا',
    'Download empty template': 'تنزيل قالب فارغ', 'Download my current list': 'تنزيل قائمتي الحالية', 'Upload it': 'ارفع الملف',
    'Choose a file': 'اختر ملفاً', 'or drag it here · .xlsx, .xls or .csv': 'أو اسحبه إلى هنا · ‎.xlsx أو ‎.xls أو ‎.csv',
    'No file to hand? Try a sample file': 'لا يوجد ملف لديك؟ جرّب ملفاً تجريبياً', 'Choose a file to see what will change.': 'اختر ملفاً لترى ما الذي سيتغيّر.',
    'Connect your system (API)': 'اربط نظامك (API)',
    'If your company uses a stock or accounting system, it can send the product list automatically. Create a key under Payment & API.': 'إذا كانت شركتك تستخدم نظام مخزون أو محاسبة، يمكنه إرسال قائمة المنتجات تلقائياً. أنشئ مفتاحاً من صفحة «الدفع والربط».',
    'Set up API access': 'إعداد الربط عبر API', 'Recent updates': 'آخر التحديثات', 'Date': 'التاريخ', 'Source': 'المصدر', 'By': 'بواسطة',
    'Checking the file…': 'جارٍ فحص الملف…', 'Check and confirm': 'راجع وأكّد', 'Changed': 'تتغيّر', 'No change': 'بدون تغيير', 'Will be hidden': 'ستُخفى', 'Errors': 'أخطاء',
    'Rows with errors': 'صفوف فيها أخطاء', 'Row': 'الصف', 'Problem': 'المشكلة', 'Changes to existing products': 'تغييرات على منتجات موجودة', 'Change': 'التغيير',
    'New products': 'منتجات جديدة', 'Products that will be hidden': 'منتجات ستُخفى',
    'Hide my products that are not in this file (they stop being sold, nothing is deleted)': 'إخفاء منتجاتي غير الموجودة في هذا الملف (يتوقف بيعها، ولا يُحذف شيء)',
    'Skip the rows with errors and save the rest': 'تجاهل الصفوف التي فيها أخطاء وحفظ الباقي', 'Save these changes': 'حفظ هذه التغييرات',
    'Your products already match this file. Nothing to save.': 'منتجاتك مطابقة لهذا الملف. لا يوجد ما يُحفظ.',
    'Saved: {created} new, {updated} updated, {hidden} hidden': 'تم الحفظ: {created} جديد، {updated} محدَّث، {hidden} مخفي',
    'The Excel reader did not load. Check the internet connection and reload the page.': 'لم يُحمَّل قارئ ملفات Excel. تحقّق من الاتصال بالإنترنت وأعد تحميل الصفحة.',
    'This file could not be read. Save it as .xlsx or .csv and try again.': 'تعذّرت قراءة الملف. احفظه بصيغة ‎.xlsx أو ‎.csv وحاول مجدداً.',
    'sample-file.xlsx': 'ملف-تجريبي.xlsx',
    'This file cannot be used. Check the column names and upload it again.': 'لا يمكن استخدام هذا الملف. تحقّق من أسماء الأعمدة وارفعه مجدداً.',
    'Fix the rows with errors in your file and upload it again, or choose to skip them.': 'صحّح الصفوف التي فيها أخطاء في ملفك وارفعه مجدداً، أو اختر تجاهلها.',
    'Required columns are missing: {value}': 'أعمدة إلزامية غير موجودة: {value}', 'Product code is empty': 'رمز المنتج فارغ',
    'Product code {value} appears more than once': 'رمز المنتج {value} مكرر في الملف', 'Brand name is empty': 'الاسم التجاري فارغ',
    'Price is not a valid amount: {value}': 'السعر غير صالح: {value}', 'Quantity must be a whole number, 0 or more': 'الكمية يجب أن تكون رقماً صحيحاً (0 أو أكثر)',
    'Minimum order must be a whole number, 1 or more': 'الحد الأدنى يجب أن يكون رقماً صحيحاً (1 أو أكثر)', 'Must be yes or no': 'القيمة يجب أن تكون «نعم» أو «لا»',
    'The file has no product rows': 'الملف لا يحتوي على منتجات', 'At most {value} rows per file': 'الحد الأقصى {value} صف في الملف الواحد',
    'The data is not in the expected format': 'صيغة البيانات غير صحيحة',

    // supplier settings
    'How pharmacies can pay you': 'كيف يمكن للصيدليات الدفع لك', 'Pharmacies see only the options you allow here when they place an order.': 'تظهر للصيدليات عند الطلب الطرقُ التي تسمح بها هنا فقط.',
    'The pharmacy pays everything before you dispatch.': 'تدفع الصيدلية كامل القيمة قبل الشحن.', 'Deposit, rest on delivery': 'دفعة مقدمة والباقي عند الاستلام',
    'Deposit': 'المقدّم', 'Credit (pay later)': 'آجل (دين)', 'Pay within': 'الدفع خلال', 'days': 'يوماً', 'Credit limit per pharmacy': 'سقف الدين لكل صيدلية',
    'Minimum order value ({currency})': 'الحد الأدنى لقيمة الطلب ({currency})', 'Bank details shown to pharmacies for transfers': 'بيانات الحساب المصرفي التي تظهر للصيدليات للتحويل',
    'Save payment settings': 'حفظ إعدادات الدفع', 'API access': 'الربط عبر API',
    'Your stock or accounting system can send the full product list automatically, for example every night. Each call works exactly like an Excel upload.': 'يمكن لنظام المخزون أو المحاسبة لديك إرسال قائمة المنتجات كاملة تلقائياً، مثلاً كل ليلة. كل إرسال يعمل تماماً مثل رفع ملف Excel.',
    'Copy this key now. It will not be shown again.': 'انسخ هذا المفتاح الآن. لن يظهر مرة أخرى.', 'Copy': 'نسخ', 'Name, e.g. our ERP': 'اسم، مثل: نظام المخزون',
    'Create API key': 'إنشاء مفتاح API', 'Key': 'المفتاح', 'Created': 'أُنشئ', 'Last used': 'آخر استخدام', 'Never': 'لم يُستخدم', 'Revoke': 'إلغاء',
    'How to call the API': 'طريقة الاستخدام',
    'Use dry_run: true to see the changes without saving. The answer lists new, updated and hidden products and any row errors. Column names can be the same Arabic or English names as in Excel.': 'استخدم dry_run: true لمعاينة التغييرات دون حفظ. يعرض الرد المنتجات الجديدة والمحدَّثة والمخفية وأي أخطاء. يمكن استخدام أسماء الأعمدة نفسها المستخدمة في Excel، بالعربية أو الإنجليزية.',
    'In this demo the API cannot be reached from outside your browser.': 'في النسخة التجريبية لا يمكن الوصول إلى الـ API من خارج متصفحك.',
    'Payment settings saved': 'تم حفظ إعدادات الدفع', 'Copied': 'تم النسخ', 'Selected. Copy it with your keyboard or long-press.': 'تم التحديد. انسخه من لوحة المفاتيح أو بالضغط المطوّل.',
    'Key revoked': 'تم إلغاء المفتاح',

    // demo guide (v3)
    'Try it step by step': 'جرّب التطبيق خطوة بخطوة', 'not needed for credit': 'لا تلزم في الدفع الآجل', 'Also try:': 'جرّب أيضاً:',
    'Company: update products from Excel': 'الشركة: تحديث المنتجات من Excel', 'Company: payment options': 'الشركة: طرق الدفع',
    'Pharmacy: New order → choose a company → add products → choose how to pay → send': 'الصيدلية: «طلب جديد» ← اختر الشركة ← أضف الأصناف ← اختر طريقة الدفع ← أرسل الطلب',
    'Company: check the order and accept it': 'الشركة: راجع الطلب واضغط «قبول الطلب وطريقة الدفع»',
    'Company: record the upfront payment received': 'الشركة: سجّل الدفعة المقدمة المستلمة',
    'Company: mark the order packed and ready': 'الشركة: اضغط «تم التجهيز · جاهز للاستلام»',
    'Driver: confirm collection from the company': 'السائق: اضغط «تم الاستلام من المورّد»',

    // photos, order by photo, barcodes (v4)
    'Pharmacy: order by photo or barcode': 'الصيدلية: الطلب بالتصوير أو الباركود',
    'Order by photo': 'اطلب بالتصوير', 'Scan barcode': 'مسح الباركود', 'Search by name, or scan a barcode': 'ابحث بالاسم، أو امسح الباركود',
    'Added {name} · quantity {n}': 'أُضيف {name} · الكمية {n}', 'No product with barcode {code}': 'لا يوجد منتج بالباركود {code}',
    '{name} is not sold by this company. Available from: {companies}': '{name} غير متوفر لدى هذه الشركة. متوفر لدى: {companies}',
    'Your photo': 'صورتك', 'Reading the photo… this can take up to a minute.': 'جارٍ قراءة الصورة… قد يستغرق ذلك حتى دقيقة.',
    'Order by photo is not set up yet. Ask the Maa team to turn it on.': 'الطلب بالتصوير غير مفعّل بعد. اطلب من فريق Maa تفعيله.',
    'Photo reading needs your permission to use Claude. Allow it and try again.': 'قراءة الصور تحتاج إذنك باستخدام Claude. اسمح بذلك ثم حاول مجدداً.',
    'Close': 'إغلاق', 'Done': 'تم',
    'Found {n} products from {company}. Check the quantities, then add them.': 'وجدنا {n} من أصناف {company}. راجع الكميات ثم أضفها.',
    'Check this: read as “{seen}”': 'تحقّق منه: قُرئ «{seen}»',
    'No products from {company} were recognised in this photo.': 'لم نتعرّف في هذه الصورة على أصناف من {company}.',
    'Not sold by this company:': 'غير متوفرة لدى هذه الشركة:', 'Add selected to the order': 'أضف المحدد إلى الطلب',
    'Added {n} products to the order': 'أُضيفت {n} أصناف إلى الطلب',
    'Starting the camera…': 'جارٍ تشغيل الكاميرا…', 'Photograph the barcode': 'صوّر الباركود', 'Reading the barcode…': 'جارٍ قراءة الباركود…',
    'Barcode read: {code}': 'تمت قراءة الباركود: {code}',
    'No barcode found. Hold the phone closer, in good light, and try again.': 'لم يُعثر على باركود. قرّب الهاتف في إضاءة جيدة وحاول مجدداً.',
    'The barcode reader did not load. Check the internet connection.': 'لم يُحمَّل قارئ الباركود. تحقّق من الاتصال بالإنترنت.',
    'Point the camera at the barcode on the pack.': 'وجّه الكاميرا نحو الباركود على العلبة.',
    'The camera is not available here. Photograph the barcode instead, or use a handheld scanner in the search box.': 'الكاميرا غير متاحة هنا. صوّر الباركود بدلاً من ذلك، أو استخدم قارئ باركود يدوي في خانة البحث.',
    'Barcode': 'الباركود', 'Change photo': 'تغيير الصورة', 'Add photo': 'إضافة صورة', 'Remove photo': 'حذف الصورة',
    'You can add a photo after saving the product.': 'يمكنك إضافة صورة بعد حفظ المنتج.', 'Photo saved': 'تم حفظ الصورة', 'Photo removed': 'تم حذف الصورة',
    'Photo link': 'رابط الصورة', 'Barcode must be 8 to 14 digits: {value}': 'الباركود يجب أن يكون من 8 إلى 14 رقماً: {value}',
    'Barcode {value} appears more than once': 'الباركود {value} مكرر في الملف', 'Photo link must start with https://': 'رابط الصورة يجب أن يبدأ بـ https://',
    'New photo': 'صورة جديدة', 'No photo': 'بلا صورة',

    // shared pilot
    'Welcome to Maa': 'مرحباً بك في Maa',
    'Create your account once. It is linked to the Claude account you are signed in with, so there is no password to remember.': 'أنشئ حسابك مرة واحدة. يرتبط بحساب Claude الذي سجّلت الدخول به، فلا تحتاج كلمة مرور.',
    'The owner has not set up the shared data yet. Ask them to open this link once, then reload this page.': 'لم يجهّز صاحب الرابط البيانات المشتركة بعد. اطلب منه فتح الرابط مرة واحدة، ثم أعد تحميل هذه الصفحة.',
    'You cannot reach the shared data. Make sure you are signed in to Claude and that the owner added you to this link as an Editor.': 'لا يمكنك الوصول إلى البيانات المشتركة. تأكد أنك مسجّل الدخول إلى Claude وأن صاحب الرابط أضافك إليه بصلاحية «محرر» (Editor).',
    'The shared data could not be loaded. Check the internet connection and reload the page.': 'تعذّر تحميل البيانات المشتركة. تحقّق من الاتصال بالإنترنت وأعد تحميل الصفحة.',
    'Try again': 'حاول مجدداً', 'Maa': 'Maa',
    'In this version the API cannot be reached from outside the browser.': 'في هذه النسخة لا يمكن الوصول إلى الـ API من خارج المتصفح.',

    // B2C storefront & redesign (v5)
    'Purchases': 'المشتريات', 'Customer orders': 'طلبات الزبائن', 'My shelf': 'رفّي', 'Home': 'الرئيسية', 'Account': 'حسابي',
    'Business': 'أعمال', 'Customer': 'زبون', 'Maa Business': 'Maa للأعمال', 'Al Hayat (pharmacy)': 'صيدلية الحياة',
    'Sign in or create an account to place your order. Your cart is kept.': 'سجّل الدخول أو أنشئ حساباً لإتمام طلبك. سلتك محفوظة.',
    'New here?': 'جديد هنا؟', 'For pharmacies, medicine companies and drivers.': 'للصيدليات وشركات الأدوية والسائقين.',
    'Pharmacies order from every company in one place, by list, photo or barcode.': 'تطلب الصيدليات من كل الشركات في مكان واحد، من القائمة أو بالتصوير أو الباركود.',
    'Each company sets its own terms: full payment, deposit or credit.': 'كل شركة تحدد شروطها: دفع كامل أو دفعة مقدمة أو آجل.',
    'What a pharmacy receives goes straight onto its shelf for customers.': 'ما تستلمه الصيدلية يُضاف مباشرة إلى رفّها المعروض للزبائن.',
    'Drivers deliver, confirmed with a code at the door.': 'يوصل السائقون الطلبات ويؤكَّد التسليم برمز عند الباب.',
    'Register your business': 'سجّل منشأتك',
    'Customer (buying medicine for myself or my family)': 'زبون (أشتري الدواء لي أو لعائلتي)',
    'Delivery address': 'عنوان التوصيل', 'Area, street, building': 'المنطقة، الشارع، المبنى', 'Already have an account?': 'لديك حساب؟',
    'Customer deliveries': 'توصيلات الزبائن', 'Prescription medicine': 'دواء بوصفة طبية', 'No customer deliveries waiting.': 'لا توجد توصيلات زبائن بانتظارك.',
    'Pharmacy supplies': 'توريدات الصيدليات', 'Customer: find and buy medicine': 'الزبون: ابحث عن دواء واشترِه',
    'Start a new cart?': 'بدء سلة جديدة؟',
    'Your cart has medicines from {name}. An order comes from one pharmacy, so adding this one empties the cart.': 'في سلتك أدوية من {name}. الطلب يكون من صيدلية واحدة، لذا ستُفرَّغ السلة عند إضافة هذا الدواء.',
    'Start a new cart': 'ابدأ سلة جديدة', 'Added {name} to your cart': 'أُضيف {name} إلى سلتك',
    'Limited stock': 'كمية محدودة', 'Available': 'متوفر', 'Prescription': 'وصفة طبية', 'Find by photo': 'ابحث بالصورة',
    'Finding by photo is not set up yet.': 'البحث بالصورة غير مفعّل بعد.',
    'Hello {name}. What do you need today?': 'أهلاً {name}، ماذا تحتاج اليوم؟',
    'Your medicine, found and delivered.': 'دواؤك، نجده ونوصله إليك.',
    'Search every pharmacy on Maa at once, compare prices, and get it delivered or ready for pickup.': 'ابحث في كل صيدليات Maa دفعة واحدة، قارن الأسعار، واطلبه توصيلاً أو استلمه من الصيدلية.',
    'Medicine name, active ingredient or symptom': 'اسم الدواء أو المادة الفعالة أو العَرَض',
    'Licensed pharmacies only': 'صيدليات مرخّصة فقط', 'Prescriptions checked by a pharmacist': 'الوصفات يراجعها صيدلي', 'Pay on delivery': 'الدفع عند الاستلام',
    'Shop by need': 'تسوّق حسب حاجتك', 'Popular now': 'الأكثر طلباً', 'See all': 'عرض الكل', 'Pharmacies on Maa': 'صيدليات على Maa',
    '{n} medicines': 'عدد الأدوية: {n}', '1 medicine': 'دواء واحد', 'from': 'يبدأ من', 'at 1 pharmacy': 'في صيدلية واحدة', 'at {n} pharmacies': 'في {n} صيدليات',
    'No pharmacies are selling online yet.': 'لا توجد صيدليات تبيع عبر الإنترنت بعد.',
    'Are you a pharmacy or a medicine company?': 'هل أنت صيدلية أو شركة أدوية؟',
    'Order stock, get paid on your terms and sell to customers, all in Maa Business.': 'اطلب بضاعتك، واقبض بشروطك، وبِع للزبائن، كل ذلك في Maa للأعمال.',
    'Results from your photo': 'نتائج من صورتك', 'Not found on Maa:': 'غير متوفر على Maa:', 'Clear': 'مسح',
    'Nothing found. Try the active ingredient (for example Paracetamol) or another spelling.': 'لا نتائج. جرّب اسم المادة الفعالة (مثل Paracetamol) أو كتابة أخرى.',
    'Back to search': 'العودة للبحث', 'Best price': 'أفضل سعر',
    'Prescription medicine: you will add a photo of your prescription at checkout, and the pharmacist checks it before preparing your order.': 'دواء بوصفة طبية: ستضيف صورة وصفتك عند إتمام الطلب، ويراجعها الصيدلي قبل تجهيز طلبك.',
    'Available at 1 pharmacy': 'متوفر في صيدلية واحدة', 'Available at {n} pharmacies': 'متوفر في {n} صيدليات', 'Delivery {fee}': 'التوصيل {fee}',
    'Same active ingredient': 'بنفس المادة الفعالة',
    'These contain the same active ingredient. Ask your pharmacist before switching, especially for long-term treatment.': 'هذه الأدوية تحتوي على نفس المادة الفعالة. استشر الصيدلي قبل التبديل، خاصة في العلاج طويل المدى.',
    'Save {amount}': 'وفّر {amount}', 'Search this pharmacy': 'ابحث في هذه الصيدلية', 'Nothing on sale here right now.': 'لا يوجد شيء معروض هنا الآن.',
    'Your cart is empty': 'سلتك فارغة', 'Find a medicine and add it from the pharmacy with the best price.': 'ابحث عن دواء وأضفه من الصيدلية ذات أفضل سعر.',
    'Find medicine': 'ابحث عن دواء', 'Your cart': 'سلتك', 'Add more from this pharmacy': 'أضف المزيد من هذه الصيدلية', 'Medicines': 'الأدوية', 'Free': 'مجاناً',
    'Pick up at the pharmacy': 'استلام من الصيدلية', 'Pickup': 'استلام', 'Pickup at the pharmacy': 'استلام من الصيدلية',
    'The pharmacy tells you when it is ready. Show your code at the counter.': 'تُعلمك الصيدلية عندما يجهز طلبك. أظهر رمزك عند الاستلام.',
    'Prescription needed': 'مطلوب وصفة طبية',
    'Add a clear photo of your prescription. Only the pharmacist preparing your order can see it.': 'أضف صورة واضحة لوصفتك. لا يراها إلا الصيدلي الذي يجهّز طلبك.',
    'Add prescription photo': 'أضف صورة الوصفة', 'Notes for the pharmacy (optional)': 'ملاحظات للصيدلية (اختياري)',
    'You pay in cash when you receive your order. Prices are set by the pharmacy.': 'تدفع نقداً عند استلام طلبك. الأسعار تحددها الصيدلية.',
    'Place order · {amount}': 'تأكيد الطلب · {amount}', 'Sign in to order': 'سجّل الدخول لإتمام الطلب',
    'Add a photo of your prescription first.': 'أضف صورة الوصفة أولاً.', 'Order placed. The pharmacy has it now.': 'تم إرسال طلبك إلى الصيدلية.',
    'Waiting for the pharmacy': 'بانتظار الصيدلية', 'Not accepted': 'لم يُقبل', 'Ready': 'جاهز',
    'Driver on the way to the pharmacy': 'السائق في الطريق إلى الصيدلية', 'On the way to you': 'في الطريق إليك',
    'Waiting for a driver': 'بانتظار سائق', 'Collected': 'تم الاستلام', 'Preparing': 'قيد التجهيز', 'No orders yet': 'لا توجد طلبات بعد',
    'The pharmacist is checking your prescription.': 'الصيدلي يراجع وصفتك.', 'The pharmacy will confirm your order shortly.': 'ستؤكد الصيدلية طلبك قريباً.',
    'Your medicines are being prepared.': 'يجري تجهيز أدويتك.', 'Come to the pharmacy and show your code at the counter.': 'تعال إلى الصيدلية وأظهر رمزك عند الاستلام.',
    'A driver will collect it soon.': 'سيستلمه سائق قريباً.', 'A driver is collecting your order from the pharmacy.': 'السائق يستلم طلبك من الصيدلية.',
    'Your order is on its way. Give the driver your code when it arrives.': 'طلبك في الطريق. أعطِ السائق رمزك عند الوصول.',
    'Get well soon.': 'نتمنى لك الشفاء العاجل.', 'Your pickup code': 'رمز الاستلام', 'Your delivery code': 'رمز التسليم الخاص بك',
    'Total, paid in cash': 'الإجمالي، يُدفع نقداً', 'Cancel this order?': 'إلغاء هذا الطلب؟',
    'The pharmacy has not started preparing it yet.': 'لم تبدأ الصيدلية تجهيزه بعد.', 'Order cancelled': 'تم إلغاء الطلب',
    'Your address, phone and prescriptions are shared only with the pharmacy that serves your order, and the driver who delivers it.': 'عنوانك وهاتفك ووصفاتك لا يراها إلا الصيدلية التي تخدم طلبك والسائق الذي يوصله.',
    'Check prescription': 'راجع الوصفة', 'I checked the prescription and it matches the order': 'راجعتُ الوصفة وهي مطابقة للطلب',
    'Accept and prepare': 'قبول وتجهيز', 'Decline': 'رفض', 'Packed · call a driver': 'تم التجهيز · اطلب سائقاً',
    'Code the customer shows': 'الرمز الذي يظهره الزبون', 'Hand over': 'تسليم', 'Collected from the pharmacy': 'تم الاستلام من الصيدلية',
    'Collect {amount} in cash from the customer': 'حصّل {amount} نقداً من الزبون', 'Visible only to your pharmacy.': 'لا تراها إلا صيدليتك.',
    'Shown once you take the job': 'يظهر بعد استلامك المهمة', 'Check the prescription first, then tick the box.': 'راجع الوصفة أولاً ثم علّم المربع.',
    'Decline this order': 'رفض هذا الطلب', 'Reason (the customer sees it)': 'السبب (يراه الزبون)', 'The problem is the prescription': 'المشكلة في الوصفة',
    'The medicines go back on your shelf.': 'تعود الأدوية إلى رفّك.',
    '6-digit code from the customer': 'رمز الزبون (6 أرقام)',
    'What customers can buy from you. Medicines you receive through Maa are added here automatically with a suggested price.': 'ما يمكن للزبائن شراؤه منك. الأدوية التي تستلمها عبر Maa تُضاف هنا تلقائياً بسعر مقترح.',
    'Sell to customers on Maa': 'البيع للزبائن على Maa',
    'Customers see your prices and whether something is available, never your costs, suppliers or stock counts.': 'يرى الزبائن أسعارك وتوفّر الصنف فقط، ولا يرون أبداً تكلفتك أو مورّديك أو كميات مخزونك.',
    'Markup for new items (%)': 'هامش الربح للأصناف الجديدة (%)', 'Delivery fee ({currency})': 'رسوم التوصيل ({currency})', 'Opening hours': 'ساعات العمل',
    'e.g. Every day 9 am – 11 pm': 'مثال: كل يوم 9 ص – 11 م',
    'Save shop settings': 'حفظ إعدادات المتجر', 'Reprice all from cost': 'إعادة التسعير من التكلفة', 'Add an item': 'إضافة صنف',
    'Search your shelf': 'ابحث في رفّك', 'On sale': 'معروض للبيع', '{n} items on your shelf': 'الأصناف على رفّك: {n}',
    'Your shelf fills up as your Maa orders are delivered. You can also add items by hand.': 'يمتلئ رفّك كلما وصلتك طلباتك عبر Maa، ويمكنك أيضاً إضافة أصناف يدوياً.',
    'Shop settings saved': 'تم حفظ إعدادات المتجر', 'Reprice your shelf?': 'إعادة تسعير رفّك؟',
    'Every item bought through Maa gets cost plus your markup. Prices you set by hand are replaced.': 'كل صنف اشتريته عبر Maa يُسعَّر بالتكلفة مع هامش ربحك، وتُستبدل الأسعار التي عدّلتها يدوياً.',
    'Reprice': 'إعادة التسعير', 'Saved': 'تم الحفظ', 'Price ({currency})': 'السعر ({currency})', 'Added': 'تمت الإضافة', '{n} prices updated': 'تم تحديث الأسعار: {n}',
    // retail timeline notes written by the server
    'Prescription checked': 'تمت مراجعة الوصفة', 'Ready for pickup at the pharmacy': 'جاهز للاستلام من الصيدلية', 'Packed, waiting for a driver': 'تم التجهيز، بانتظار سائق',
    'Collected from the pharmacy, on the way': 'تم الاستلام من الصيدلية، في الطريق', 'Handed over to the customer': 'تم التسليم للزبون', 'Collected at the pharmacy': 'استُلم من الصيدلية',

    'Request failed ({status})': 'تعذّر تنفيذ العملية ({status})',

    // shell
    'Larger text': 'تكبير الخط', 'Order delivered': 'تم تسليم الطلب', '1 order': 'طلب واحد', 'Today': 'اليوم',
    'Good morning': 'صباح الخير', 'Good afternoon': 'مساء الخير', 'Good evening': 'مساء الخير',
    // sign up
    'Medicine company': 'شركة أدوية', 'Delivery driver': 'سائق توصيل',
    'Buying medicine for myself or my family': 'أشتري الدواء لنفسي أو لعائلتي',
    'Buying stock and selling to customers': 'أشتري البضاعة وأبيع للزبائن',
    'Selling to pharmacies': 'أبيع للصيدليات', 'Delivering orders': 'أوصّل الطلبات',
    // storefront: how it works
    'How it works': 'كيف يعمل', 'Choose a pharmacy': 'اختر الصيدلية', 'Receive it': 'استلم دواءك',
    'Type the medicine name, or take a photo of the box.': 'اكتب اسم الدواء، أو صوّر العلبة.',
    'See every price side by side. The cheapest is first.': 'ترى كل الأسعار معاً، والأرخص أولاً.',
    'At your door or at the counter. Pay in cash when you get it.': 'عند باب بيتك أو من الصيدلية، وتدفع نقداً عند الاستلام.',
    // shelf
    'Shop settings': 'إعدادات المتجر', 'Open to customers': 'المتجر مفتوح للزبائن', 'Hidden from customers': 'المتجر مخفي عن الزبائن', 'Markup {pct}%': 'هامش الربح {pct}%',

    // Today
    'All caught up': 'لا شيء بانتظارك', 'Needs you now': 'بانتظارك الآن', 'At a glance': 'نظرة سريعة',
    'Here is what needs you today.': 'هذا ما يحتاج انتباهك اليوم.',
    'Your pharmacy is running smoothly.': 'صيدليتك تسير على ما يرام.',
    'Every order is moving. Nothing is waiting on you.': 'كل الطلبات تسير، ولا شيء ينتظرك.',
    'No orders or payments are waiting for you. New customer orders appear here instantly.': 'لا توجد طلبات أو دفعات بانتظارك. تظهر طلبات الزبائن الجديدة هنا فوراً.',
    'New orders from pharmacies appear here the moment they are sent.': 'تظهر طلبات الصيدليات هنا لحظة إرسالها.',
    'Review': 'راجِع', 'Pay': 'ادفع', 'Show code': 'اعرض الرمز', 'Open': 'افتح', 'View': 'عرض', 'Reorder': 'اطلب الآن', 'Record': 'سجّل', 'Update': 'حدّث',
    '1 customer order to handle': 'طلب زبون واحد بانتظارك', '1 item running low': 'صنف واحد قارب على النفاد', '1 new order to review': 'طلب جديد بانتظار مراجعتك',
    'Includes a prescription to check': 'بينها وصفة طبية تحتاج مراجعتك',
    'Customers are waiting for your confirmation': 'الزبائن بانتظار تأكيدك',
    'Send the deposit for order #{id}': 'أرسل العربون للطلب رقم {id}',
    '{company} sends your order after it receives {amount}': 'ترسل {company} طلبك بعد استلام {amount}',
    'Delivery on its way from {company}': 'شحنة في الطريق إليك من {company}',
    'Have your delivery code ready for the driver': 'جهّز رمز الاستلام لتعطيه للسائق',
    'Prepare {n} accepted orders': 'جهّز الطلبات المقبولة ({n})', 'Prepare 1 accepted order': 'جهّز الطلب المقبول',
    'Mark each one ready when it is packed': 'اضغط «جاهز» لكل طلب بعد تغليفه',
    '{n} orders waiting at the counter': 'طلبات تنتظر الاستلام من الصيدلية ({n})', '1 order waiting at the counter': 'طلب ينتظر الاستلام من الصيدلية',
    'Ask for the pickup code when the customer arrives': 'اطلب رمز الاستلام عند وصول الزبون',
    'Credit payment overdue to {company}': 'دفعة آجلة متأخرة لـ {company}', 'Credit payment due {date}': 'دفعة آجلة مستحقة في {date}',
    '{amount} to {company}': '{amount} لـ {company}',
    'Customer sales today': 'مبيعات الزبائن اليوم', 'Purchases in progress': 'مشتريات قيد التنفيذ', 'Owed on credit': 'المستحق عليك بالأجل',
    'to {n} companies': 'لعدد {n} من الشركات', 'to 1 company': 'لشركة واحدة',
    'Items for sale': 'أصناف معروضة للبيع', 'Shop open on Maa': 'متجرك مفتوح على Maa', 'Shop hidden from customers': 'متجرك مخفي عن الزبائن',
    'From {names}': 'من {names}',
    'Confirm the deposit for order #{id}': 'أكّد استلام العربون للطلب رقم {id}',
    'Record {amount} from {pharmacy} when it arrives': 'سجّل {amount} من {pharmacy} عند وصولها',
    'Pack {n} orders': 'جهّز الطلبات للشحن ({n})', 'Pack 1 order': 'جهّز طلباً واحداً للشحن',
    'Mark each one ready so a driver can collect it': 'اضغط «جاهز» ليأتي السائق ويستلمه',
    '{n} credit payments overdue': 'دفعات آجلة متأخرة ({n})', '1 credit payment overdue': 'دفعة آجلة متأخرة',
    '{amount} in total': 'المجموع {amount}',
    '{n} products low in stock': 'منتجات قارب مخزونها على النفاد ({n})', '1 product low in stock': 'منتج قارب مخزونه على النفاد',
    'Delivered this month': 'سُلّم هذا الشهر', 'Outstanding credit': 'ديون قائمة لك', '{n} overdue': 'متأخرة: {n}',
    'Products listed': 'المنتجات المعروضة', 'Updated {date}': 'آخر تحديث {date}',

    // next step on an order
    'Your turn': 'دورك الآن', 'Waiting for {who}': 'بانتظار {who}',
    'the company': 'الشركة', 'the pharmacy': 'الصيدلية', 'a driver': 'سائق', 'the driver': 'السائق', 'The driver': 'السائق',
    'The company declined this order': 'اعتذرت الشركة عن هذا الطلب', 'This order was cancelled': 'أُلغي هذا الطلب',
    '{amount} is due on credit by {date}.': 'المبلغ {amount} مستحق بالأجل قبل {date}.',
    'The items were added to your shelf for customers.': 'أُضيفت الأصناف إلى رفّك ليشتريها الزبائن.',
    'The company is reviewing your order': 'الشركة تراجع طلبك', 'You will see it here as soon as they accept it.': 'ستراه هنا فور قبوله.',
    'Send the deposit: {amount}': 'أرسل العربون: {amount}',
    'Transfer it to the company, then add the receipt number below. They send the order once it arrives.': 'حوّله إلى الشركة ثم أضف رقم الإيصال بالأسفل. تُرسل الشركة طلبك فور وصوله.',
    'The company is packing your order': 'الشركة تجهّز طلبك', 'Next, a driver collects it.': 'بعدها يستلمه سائق ويوصله إليك.',
    'Packed and waiting for a driver': 'جاهز وبانتظار سائق', 'Drivers nearby can see it now.': 'يراه السائقون القريبون الآن.',
    '{name} is collecting your order': '{name} في طريقه لاستلام طلبك', 'Keep your delivery code ready.': 'جهّز رمز الاستلام.',
    'Your order is on its way': 'طلبك في الطريق إليك', 'When it arrives, check the boxes and give the driver your code.': 'عند الوصول، تأكّد من الكراتين ثم أعطِ السائق الرمز.',
    'Accept or decline this order': 'اقبل الطلب أو اعتذر عنه', 'Check the items and payment terms. The pharmacy is notified immediately.': 'راجع الأصناف وشروط الدفع، وستصل الصيدلية إشعاراً فورياً.',
    'Record the deposit when it arrives': 'سجّل العربون عند وصوله',
    '{amount} is due before dispatch. Record it below; then you can pack.': 'يلزم استلام {amount} قبل الشحن. سجّله بالأسفل، ثم جهّز الطلب.',
    'Pack the order and mark it ready': 'جهّز الطلب واضغط «جاهز»', 'A driver is told as soon as you mark it ready.': 'يُبلَّغ السائق فور ضغطك «جاهز».',
    'Keep the boxes ready at your counter.': 'جهّز الكراتين عند نقطة الاستلام.',
    '{name} is on the way to collect it': '{name} في الطريق لاستلامه', 'On the way to the pharmacy': 'في الطريق إلى الصيدلية',
    'Collect from the company and deliver to the pharmacy.': 'استلم من الشركة وسلّم للصيدلية.',
    'Collect the order from the company': 'استلم الطلب من الشركة', 'Tap the button once the boxes are with you.': 'اضغط الزر بعد أن تصبح الكراتين معك.',
    'Deliver to the pharmacy': 'سلّم الطلب للصيدلية', 'Ask the pharmacist for their 6-digit code.': 'اطلب من الصيدلي الرمز المكوّن من 6 أرقام.',
    'Check the prescription, then accept': 'راجع الوصفة ثم اقبل الطلب', 'Accept the order and start preparing': 'اقبل الطلب وابدأ التجهيز',
    'The customer sees your answer right away.': 'يرى الزبون ردّك فوراً.', 'Prepare the medicines': 'جهّز الأدوية',
    'Mark it ready and the customer is told to come.': 'اضغط «جاهز» ليُبلَّغ الزبون بالحضور.', 'Mark it packed and a driver is called.': 'اضغط «تم التغليف» ليُطلب سائق.',
    'Hand over at the counter': 'سلّم الطلب في الصيدلية', 'Ask for the customer’s pickup code and type it below.': 'اطلب رمز الاستلام من الزبون واكتبه بالأسفل.',
    'A driver is coming to collect it': 'سائق في الطريق لاستلامه', 'On the way to the customer': 'في الطريق إلى الزبون',
    'Collect from the pharmacy': 'استلم من الصيدلية', 'Deliver to the customer': 'سلّم للزبون',
    'Collect the cash and ask for their 6-digit code.': 'استلم المبلغ نقداً واطلب الرمز المكوّن من 6 أرقام.',
  };

  // Error messages sent by the server (English) → Arabic. First match wins.
  const AR_ERRORS = [
    [/^Login required$/, 'يجب تسجيل الدخول أولاً'],
    [/^Not allowed for your role$/, 'هذا الإجراء غير متاح لنوع حسابك'],
    [/^Your account is awaiting approval$/, 'حسابك بانتظار الموافقة'],
    [/^Your organization is awaiting license verification$/, 'منشأتك بانتظار التحقق من الترخيص'],
    [/^Wrong email or password$/, 'البريد الإلكتروني أو كلمة المرور غير صحيحة'],
    [/^An account with this email already exists$/, 'يوجد حساب مسجّل بهذا البريد الإلكتروني'],
    [/^password must be at least 8 characters$/, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'],
    [/^email is invalid$/, 'البريد الإلكتروني غير صالح'],
    [/^Minimum order for (.+) is (\d+)$/, 'الحد الأدنى لطلب $1 هو $2'],
    [/^Not enough stock for (.+) \(available: (\d+)\)$/, 'الكمية غير كافية من $1 (المتوفر: $2)'],
    [/^Product \d+ is not available$/, 'أحد المنتجات لم يعد متوفراً'],
    [/^Order cannot move to/, 'لا يمكن تنفيذ هذا الإجراء في حالة الطلب الحالية. حدّث الصفحة.'],
    [/^Order has not been picked up yet$/, 'لم يُستلَم الطلب من المورّد بعد'],
    [/^Delivery code is incorrect$/, 'رمز التسليم غير صحيح. اطلبه من الصيدلية مرة أخرى.'],
    [/^(Order|Delivery|Product|Organization|Driver) not found$|^Not found$/, 'غير موجود'],
    [/^price must be a positive amount$/, 'السعر يجب أن يكون رقماً موجباً'],
    [/^(.+) must be a whole number/, 'قيمة غير صحيحة في الحقل: $1'],
    [/^(.+) is required$/, 'حقل مطلوب: $1'],
    [/^(.+) is too long$/, 'النص طويل جداً في الحقل: $1'],
    [/^items must be a non-empty list$/, 'السلة فارغة'],
    [/^This company is not available$/, 'هذه الشركة غير متاحة حالياً'],
    [/^This company does not offer that payment option$/, 'هذه الشركة لا تقدّم طريقة الدفع هذه'],
    [/^Choose at least one way pharmacies can pay$/, 'اختر طريقة دفع واحدة على الأقل'],
    [/^Another product already uses this product code$/, 'يوجد منتج آخر بنفس رمز المنتج'],
    [/^The file has errors/, 'في الملف أخطاء. صحّحها أو اختر تجاهل الصفوف التي فيها أخطاء.'],
    [/^This order is closed$/, 'هذا الطلب مغلق'],
    [/^amount must be more than zero$/, 'المبلغ يجب أن يكون أكبر من صفر'],
    [/^Upload is too large$/, 'الملف كبير جداً'],
    [/^The order changed/, 'تغيّر الطلب. حدّث الصفحة وحاول مجدداً.'],
    [/^Missing or invalid API key$/, 'مفتاح API غير صحيح'],
    [/^payment_terms must be/, 'اختر طريقة الدفع'],
    [/^(Supplier|Key) not found$/, 'غير موجود'],
    [/^Upload a JPEG, PNG or WebP photo$/, 'ارفع صورة بصيغة JPEG أو PNG أو WebP'],
    [/^Photo ordering is not set up on this server$/, 'الطلب بالتصوير غير مفعّل بعد'],
    [/^Photo reading is busy/, 'قراءة الصور مشغولة الآن. حاول بعد دقيقة.'],
    [/^This photo could not be read/, 'تعذّرت قراءة هذه الصورة. جرّب صورة أوضح.'],
    [/^Photo reading failed/, 'فشلت قراءة الصورة. حاول مجدداً.'],
    [/^Photo reading needs permission/, 'قراءة الصور تحتاج إذنك باستخدام Claude.'],
    [/^Barcode must be 8 to 14 digits$/, 'الباركود يجب أن يكون من 8 إلى 14 رقماً'],
    [/^Image not found$/, 'غير موجود'],
    [/^You already have an account/, 'لديك حساب بالفعل. أعد تحميل الصفحة.'],
    [/^You are signed in with your Claude account$/, 'أنت مسجّل الدخول بحساب Claude الخاص بك'],
    [/^Someone else is saving right now/, 'شخص آخر يحفظ تغييراً الآن. حاول بعد لحظة.'],
    [/^Saving failed/, 'فشل الحفظ. تحقّق من الاتصال وحاول مجدداً.'],
    [/^Could not load the shared data/, 'تعذّر تحميل البيانات المشتركة. تحقّق من الاتصال وأعد تحميل الصفحة.'],
    [/^The shared data is not available$/, 'البيانات المشتركة غير متاحة'],
    [/^This medicine is not available right now$/, 'هذا الدواء غير متوفر الآن'],
    [/^This pharmacy is not selling online right now$/, 'هذه الصيدلية لا تبيع عبر الإنترنت الآن'],
    [/^One of the medicines is no longer available$/, 'أحد الأدوية لم يعد متوفراً'],
    [/^Not enough (.+) at this pharmacy right now$/, 'الكمية المتوفرة من $1 في هذه الصيدلية لا تكفي الآن'],
    [/^A photo of the prescription is needed/, 'يلزم إرفاق صورة الوصفة الطبية لأدوية الوصفة'],
    [/^This medicine is already on your shelf$/, 'هذا الدواء موجود على رفّك بالفعل'],
    [/^This order is delivered by a driver$/, 'هذا الطلب يُوصَّل بواسطة سائق'],
    [/^Order cannot move to "delivered"/, 'لا يمكن تسليم الطلب في حالته الحالية'],
    [/^Internal (server )?error$/, 'حدث خطأ في الخادم. حاول مرة أخرى.'],
  ];

  let lang = 'ar';
  try { lang = localStorage.getItem('maa.lang') || 'ar'; } catch { /* default */ }

  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => (vars && k in vars ? vars[k] : `{${k}}`));

  /*
   * Arabic counts change the noun: 1 صيدلية واحدة, 2 صيدليتان, 3–10 صيدليات, 11+ صيدلية.
   * Each entry: [one, two, few (3–10, and 0), many (11+)].
   */
  const PLURAL = {
    '{n} products': ['صنف واحد', 'صنفان', '{n} أصناف', '{n} صنفاً'],
    '{n} items': ['صنف واحد', 'صنفان', '{n} أصناف', '{n} صنفاً'],
    'Draft: {n} items': ['مسودة: صنف واحد', 'مسودة: صنفان', 'مسودة: {n} أصناف', 'مسودة: {n} صنفاً'],
    '{n} medicines': ['دواء واحد', 'دواءان', '{n} أدوية', '{n} دواءً'],
    'at {n} pharmacies': ['في صيدلية واحدة', 'في صيدليتين', 'في {n} صيدليات', 'في {n} صيدلية'],
    'Available at {n} pharmacies': ['متوفر في صيدلية واحدة', 'متوفر في صيدليتين', 'متوفر في {n} صيدليات', 'متوفر في {n} صيدلية'],
    '{n} items on your shelf': ['صنف واحد على رفّك', 'صنفان على رفّك', '{n} أصناف على رفّك', '{n} صنفاً على رفّك'],
    '{n} prices updated': ['تم تحديث سعر واحد', 'تم تحديث سعرين', 'تم تحديث {n} أسعار', 'تم تحديث {n} سعراً'],
    'Added {n} products to the order': ['أُضيف صنف واحد إلى الطلب', 'أُضيف صنفان إلى الطلب', 'أُضيفت {n} أصناف إلى الطلب', 'أُضيف {n} صنفاً إلى الطلب'],
    'Found {n} products from {company}. Check the quantities, then add them.': ['وجدنا صنفاً واحداً من {company}. راجع الكمية ثم أضفه.', 'وجدنا صنفين من {company}. راجع الكميات ثم أضفهما.', 'وجدنا {n} أصناف من {company}. راجع الكميات ثم أضفها.', 'وجدنا {n} صنفاً من {company}. راجع الكميات ثم أضفها.'],
    '{n} orders placed, one per supplier': ['تم إرسال طلب واحد', 'تم إرسال طلبين، طلب لكل مورّد', 'تم إرسال {n} طلبات، طلب لكل مورّد', 'تم إرسال {n} طلباً، طلب لكل مورّد'],
    'Delivery ({n} shipments)': ['التوصيل (شحنة واحدة)', 'التوصيل (شحنتان)', 'التوصيل ({n} شحنات)', 'التوصيل ({n} شحنة)'],
    '{n} orders': ['طلب واحد', 'طلبان', '{n} طلبات', '{n} طلباً'],
    '{n} customer orders to handle': ['طلب زبون واحد بانتظارك', 'طلبا زبائن بانتظارك', '{n} طلبات زبائن بانتظارك', '{n} طلباً من الزبائن بانتظارك'],
    '{n} new orders to review': ['طلب جديد بانتظار مراجعتك', 'طلبان جديدان بانتظار مراجعتك', '{n} طلبات جديدة بانتظار مراجعتك', '{n} طلباً جديداً بانتظار مراجعتك'],
    '{n} items running low': ['صنف واحد قارب على النفاد', 'صنفان قاربا على النفاد', '{n} أصناف قاربت على النفاد', '{n} صنفاً قارب على النفاد'],
  };
  const pluralForm = (n) => (n === 1 ? 0 : n === 2 ? 1 : (n % 100 >= 3 && n % 100 <= 10) || n === 0 ? 2 : 3);

  function t(en, vars) {
    if (lang === 'ar' && PLURAL[en] && typeof vars?.n === 'number') return fill(PLURAL[en][pluralForm(vars.n)], vars);
    return fill(lang === 'ar' ? AR[en] ?? en : en, vars);
  }

  function tError(msg) {
    if (lang !== 'ar') return msg;
    for (const [re, ar] of AR_ERRORS) if (re.test(msg)) return msg.replace(re, ar);
    return msg;
  }

  /** Translate a timeline note the server wrote in English; user-written notes pass through. */
  function tNote(note) {
    const m = /^Driver (.+) assigned$/.exec(note);
    return m ? t('Driver {name} assigned', { name: m[1] }) : t(note);
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  }

  function setLang(next) {
    lang = next;
    try { localStorage.setItem('maa.lang', next); } catch { /* not saved */ }
    apply();
  }

  return {
    t, tError, tNote, apply, setLang,
    get lang() { return lang; },
    get locale() { return lang === 'ar' ? 'ar-LY' : 'en-GB'; },
  };
})();
const t = I18N.t;
