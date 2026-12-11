// ===================== لغتي: اختبار وفق جدول المواصفات =====================
// جدول المواصفات لكل صف وفصل (من ملفات المواصفات الرسمية): مكوّنات المقرر (فهم المقروء، الصنف اللغوي، الوظيفة النحوية،
// الأسلوب اللغوي، الرسم الإملائي، الرسم الكتابي) ودرجاتها، ودروس كل مكوّن وأهدافها بمستويات المعرفة والتطبيق والاستدلال.
// كل فقرة مرتبطة بمكوّن ودرس وهدف ومستوى — والذكاء الاصطناعي يكتب الفقرة فقط.
/*@@include data/ar_book.js@@*/
/*@@include data/ar_specs.js@@*/
Object.assign(AR_SPECS, {"g4-1":{"grade":"الرابع الابتدائي","subj":"لغتي الجميلة","est":1,"comps":{"read":{"mk":10,"lessons":[{"n":"فهم المقروء","k":["الإجابة عن أسئلة مباشرة واردة في النص","تحديد معاني الكلمات الواردة في النص من خلال الترادف والتضاد والسياق","تحديد الفكرة الرئيسة في النص","تحديد الشخصيات والأعداد والأماكن المصرح بها في النص","ترتيب الأحداث حسب ورودها في النص"],"a":["استنتاج معاني الكلمات غير المألوفة بقرينة السياق","استنتاج القيم والاتجاهات في النص","التمييز بين الأسباب والنتائج","الربط بين حدث أو شخصية أو زمان أو مكان","استنتاج الأفكار الرئيسة والفرعية في النص"],"r":["إبداء الرأي حول فكرة مطروحة في النص مع التعليل","اقتراح عنوان مناسب للنص","التفريق بين الحقيقة والرأي","تقييم دوافع الشخصيات وأفعالها"]}]},"style":{"mk":5,"lessons":[{"n":"أسلوب النفي","k":["تحديد الجملة المنفية","تحديد أدوات النفي"],"a":["تحويل الجملة المثبتة إلى جملة منفية"],"r":["التمييز بين الجملة المثبتة والمنفية"]},{"n":"أسلوب الاستفهام","k":["تحديد أسلوب الاستفهام وأدواته"],"a":["التمثيل لأسلوب الاستفهام في جملة مفيدة"],"r":["اختيار أداة الاستفهام المناسبة للمعنى"]},{"n":"أسلوب النداء والدعاء والنهي","k":["تحديد أسلوب النداء","تحديد أسلوب الدعاء","تحديد أسلوب النهي"],"a":["التمثيل لأسلوب النداء في جملة مفيدة"],"r":["التمييز بين أساليب النداء والدعاء والنهي في جمل معطاة"]}]},"spell":{"mk":10,"lessons":[{"n":"همزتا القطع والوصل","k":["تحديد همزة القطع وهمزة الوصل"],"a":["رسم كلمات تبدأ بهمزة قطع أو وصل رسماً صحيحاً"],"r":["تصويب الخطأ في رسم همزتي القطع والوصل"]},{"n":"الهمزة المتطرفة","k":["تحديد الهمزة المتطرفة","تحديد حركة الحرف الذي قبل الهمزة المتطرفة"],"a":["رسم الهمزة المتطرفة رسماً صحيحاً"],"r":["تعليل رسم الهمزة المتطرفة على صورتها"]},{"n":"التاء المربوطة والتاء المفتوحة","k":["تحديد التاء المربوطة والتاء المفتوحة"],"a":["رسم كلمات تنتهي بتاء مربوطة أو مفتوحة رسماً صحيحاً"],"r":["تصويب الخطأ في رسم التاء"]},{"n":"كلمات حُذفت الألف من وسطها","k":["تحديد كلمات حُذفت الألف من وسطها (هذا، هذه، لكن، أولئك...)"],"a":["كتابة كلمات حُذفت الألف من وسطها كتابة صحيحة"],"r":["تصويب الخطأ في كتابة كلمات حُذفت الألف من وسطها"]}]},"gram":{"mk":10,"lessons":[{"n":"أنواع الكلمة والجملة","k":["تحديد أنواع الكلمة (اسم، فعل، حرف)","تحديد نوع الجملة (اسمية، فعلية)"],"a":["تصنيف كلمات معطاة إلى اسم وفعل وحرف"],"r":["التمييز بين الجملة الاسمية والفعلية"]},{"n":"المبتدأ والخبر","k":["تحديد المبتدأ والخبر","تحديد علامة رفع المبتدأ والخبر"],"a":["ضبط المبتدأ والخبر ضبطاً صحيحاً","إكمال جملة اسمية بخبر مناسب"],"r":["تصويب الخطأ في ضبط المبتدأ والخبر"]},{"n":"الاسم المجرور بحرف الجر","k":["تحديد حروف الجر","تحديد الاسم المجرور"],"a":["إكمال الفراغ بحرف جر مناسب","ضبط الاسم المجرور ضبطاً صحيحاً"],"r":["إعراب الاسم المجرور"]},{"n":"أنواع الفعل","k":["تحديد الفعل الماضي والمضارع والأمر"],"a":["تحويل الفعل الماضي إلى مضارع أو أمر"],"r":["تصنيف أفعال معطاة حسب زمنها"]},{"n":"الفاعل والمفعول به","k":["تحديد الفاعل والمفعول به","تحديد علامة رفع الفاعل ونصب المفعول به"],"a":["ضبط الفاعل والمفعول به ضبطاً صحيحاً"],"r":["إعراب الفاعل والمفعول به","تصويب الخطأ في ضبط الفاعل والمفعول به"]}]},"hand":{"mk":5,"lessons":[{"n":"الحروف المرتكزة على السطر بخط النسخ","k":["تحديد الحروف التي ترتكز على السطر","تحديد خصائص خط النسخ"],"a":["كتابة كلمات بخط النسخ"],"r":["الحكم على صحة كتابة الحروف وفق قواعد خط النسخ"]}]}}},"g5-1":{"grade":"الخامس الابتدائي","subj":"لغتي الجميلة","est":0,"comps":{"read":{"mk":10,"lessons":[{"n":"فهم المقروء","k":["الإجابة عن أسئلة مباشرة واردة في النص","تحديد معاني الكلمات الواردة في النص من خلال الترادف والتضاد والسياق","تحديد الفكرة الرئيسة في النص","تحديد الشخصيات والأعداد والأماكن المصرح بها في النص","ترتيب الأحداث حسب ورودها في النص"],"a":["استنتاج معاني الكلمات غير المألوفة بقرينة السياق","استنتاج القيم والاتجاهات في النص","التمييز بين الأسباب والنتائج","الربط بين حدث أو شخصية أو زمان أو مكان","استنتاج الأفكار الرئيسة والفرعية في النص"],"r":["إبداء الرأي حول فكرة مطروحة في النص مع التعليل","اقتراح عنوان مناسب للنص","التفريق بين الحقيقة والرأي","تقييم دوافع الشخصيات وأفعالها"]}]},"cls":{"mk":7,"lessons":[{"n":"جمع المذكر السالم","k":["تحديد جمع المذكر السالم"],"a":["جمع الكلمات المفردة جمع مذكر سالم","تمييز جمع المذكر السالم عن غيره من الجموع","تمييز جمع المذكر السالم عن الأسماء المنتهية بواو ونون أو ياء ونون من أصل الكلمة","التمثيل لجمع المذكر السالم بجمل مفيدة"],"r":["تصويب الخطأ في استخدام جمع المذكر السالم."]},{"n":"الأفعال الخمسة","k":["تحديد الأفعال الخمسة وحالاتها"],"a":["التمثيل للأفعال الخمسة بجمل مفيدة","صياغة أفعال خمسة من الأفعال المضارعة"],"r":["تصويب الخطأ في استخدام الأفعال الخمسة"]},{"n":"أنواع الجموع","k":["تحديد جمع التكسير","تحديد جمع المذكر السالم","تحديد جمع المؤنث السالم","تحديد الجمع في عبارة معطاة.","تصنيف أنواع الجموع بحسب أنواعها."],"a":["التمثيل في جمل مفيدة لجمع المذكر السالم","التمثيل في جمل مفيدة لجمع المؤنث السالم","التمثيل في جمل مفيدة لجمع التكسير"],"r":["تصويب الخطأ في نوع الجمع في عبارة معطاة."]}]},"gram":{"mk":10,"lessons":[{"n":"رفع المبتدأ والخبر بالعلامات الفرعية","k":["تحديد علامات الإعراب الفرعية","اختيارالعلامة الفرعية المناسبة لرفع المبتدأ والخبر"],"a":["التمييز بين العلامات الإعرابية للمبتدأ والخبر بجميع أنواعه","تصنيف علامات رفع الأسماء إلى أصلية و فرعية","تحديد علامة رفع المبتدأ والخبر بالعلامات الفرعية","تحويل المبتدأ المفرد إلى مثنى أو جمع","التمثيل لمبتدأ وخبر مرفوع بعلامة فرعية"],"r":["تصويب الخطأ النحوي في الجملة المعطاة","إعراب المبتدأ والخبر بالعلامات الفرعية إعراباً تاماً"]},{"n":"رفع الفاعل بالعلامات الفرعية","k":["تحديد الفاعل في جمل معطاة.","تحديد علامات الإعراب الفرعية"],"a":["التمثيل للفاعل بعلامات (أصلية/ فرعية) في جمل مفيدة.","ضبط الفاعل ضبطًا صحيحًا في جمل معطاة.","تمييز العلامة الفرعية المناسبة لرفع المبتدأ والخبر"],"r":["تصويب الخطأ في ضبط الفاعل في جمل معطاة.","إعراب الفاعل بالعلامات الفرعيةرسماً صحيحاً."]}]},"style":{"mk":2,"lessons":[{"n":"النداء","k":["تحديد أسلوب النداء","تحديد أدوات النداء"],"a":["التمييز بين أسلوبي النداء :المفرد/ المعرف ب(أل )","التمثيل لأسلوب النداء بجمل مفيدة"],"r":["التعبير عن معنى معطى باستخدام نداء المعرف ب( أل)"]},{"n":"اسم التفضيل","k":["تحديد اسم التفضيل","تحديد أسلوب اسم التفضيل من نص الفهم القرائي"],"a":["التمثيل لاسم التفضيل بجمل مفيدة"],"r":["التعبير عن معنى معطى باستخدام أسلوب التفضيل"]}]},"spell":{"mk":8,"lessons":[{"n":"الهمزة المتوسطة على الألف","k":["تحديد الهمزة المتوسطة على الألف","تحديد أقوى الحركات في الكلمات","تحديد حركة الهمزة وحركة الحرف الذي قبلها"],"a":["رسم الهمزة المتوسطة على الألف رسماً صحيحاً","تحويل أفعال ماضية إلى مضارع تحوي همزة متوسطة على الألف"],"r":["التعليل لكتابة الهمزة المتوسطة على الألف في كلمات معطاة.","تصويب الخطأ في كتابة الهمزة المتوسطة على الألف."]},{"n":"الهمزة المتوسطة على واو","k":["تحديد الهمزة المتوسطة على الواو","تحديد مواضع كتابة الهمزة المتوسطة على واو"],"a":["رسم كلمات تحوي همزة متوسطة على واو رسماً صحيحاً."],"r":["التعليل لكتابة الهمزة المتوسطة على الألف في كلمات معطاة.","تصويب الخطأ في كتابة الهمزة المتوسطة على الواو."]}]},"hand":{"mk":3,"lessons":[{"n":"خط النسخ","k":["التعرف على قواعد كتابة خط النسخ"],"a":["رسم العبارة بخط النسخ رسماً صحيحاً حسب القواعد المدروسه","تمييز صحة الكتابة بخط النسخ"],"r":["تصويب الخطا الوارد في العبارة وفق النظام السطري","تصويب الخطا الوارد في العبارة وفق صورة الحرف"]}]}}},"g6-1":{"grade":"السادس الابتدائي","subj":"لغتي الجميلة","est":1,"comps":{"read":{"mk":13,"lessons":[{"n":"فهم المقروء","k":["الإجابة عن أسئلة مباشرة واردة في النص","تحديد معاني الكلمات الواردة في النص من خلال الترادف والتضاد والسياق","تحديد الفكرة الرئيسة في النص","تحديد الشخصيات والأعداد والأماكن المصرح بها في النص","ترتيب الأحداث حسب ورودها في النص"],"a":["استنتاج معاني الكلمات غير المألوفة بقرينة السياق","استنتاج القيم والاتجاهات في النص","التمييز بين الأسباب والنتائج","الربط بين حدث أو شخصية أو زمان أو مكان","استنتاج الأفكار الرئيسة والفرعية في النص"],"r":["إبداء الرأي حول فكرة مطروحة في النص مع التعليل","اقتراح عنوان مناسب للنص","التفريق بين الحقيقة والرأي","تقييم دوافع الشخصيات وأفعالها"]}]},"cls":{"mk":6,"lessons":[{"n":"اسم الفاعل واسم المفعول من الفعل الثلاثي","k":["تحديد اسم الفاعل واسم المفعول","تحديد وزن اسم الفاعل (فاعل) واسم المفعول (مفعول)"],"a":["صوغ اسم الفاعل واسم المفعول من فعل ثلاثي"],"r":["التمييز بين اسم الفاعل واسم المفعول في جمل معطاة"]},{"n":"اسم الآلة","k":["تحديد اسم الآلة وأوزانه (مِفعَل، مِفعال، مِفعَلة)"],"a":["صوغ اسم الآلة من فعل معطى"],"r":["تحديد وزن اسم الآلة في كلمات معطاة"]}]},"gram":{"mk":7,"lessons":[{"n":"الأفعال الناسخة (كان وأخواتها)","k":["تحديد الأفعال الناسخة ومعانيها","تحديد اسم الفعل الناسخ وخبره"],"a":["ضبط اسم الفعل الناسخ وخبره","إدخال فعل ناسخ على جملة اسمية وتغيير ما يلزم"],"r":["إعراب اسم الفعل الناسخ وخبره","تصويب الخطأ في ضبط خبر الفعل الناسخ"]},{"n":"الحروف الناسخة (إن وأخواتها)","k":["تحديد الحروف الناسخة ومعانيها","تحديد اسم الحرف الناسخ وخبره"],"a":["ضبط اسم الحرف الناسخ وخبره","إدخال حرف ناسخ على جملة اسمية وتغيير ما يلزم"],"r":["إعراب اسم الحرف الناسخ وخبره","تصويب الخطأ في ضبط اسم الحرف الناسخ"]}]},"style":{"mk":3,"lessons":[{"n":"أسلوب التحذير والإغراء","k":["تحديد أسلوب التحذير","تحديد أسلوب الإغراء"],"a":["التمثيل لأسلوبي التحذير والإغراء في جمل مفيدة"],"r":["التمييز بين التحذير والإغراء","تحويل جملة إلى أسلوب تحذير"]},{"n":"أسلوب المدح والذم (نعم وبئس)","k":["تحديد أسلوب المدح وأسلوب الذم"],"a":["التمثيل لأسلوبي المدح والذم في جمل مفيدة"],"r":["تحديد المخصوص بالمدح أو الذم"]},{"n":"أسلوب التعجب","k":["تحديد أسلوب التعجب (ما أفعله)"],"a":["صوغ التعجب من فعل معطى"],"r":["التمييز بين التعجب والاستفهام"]}]},"spell":{"mk":7,"lessons":[{"n":"همزتا الوصل والقطع وهمزتا (ابن، ابنة)","k":["تحديد همزتي الوصل والقطع","تحديد مواضع حذف همزة (ابن)"],"a":["كتابة (ابن) كتابة صحيحة في جمل معطاة"],"r":["تعليل حذف همزة (ابن) أو إثباتها"]},{"n":"الهمزة المتوسطة","k":["تحديد صورة الهمزة المتوسطة"],"a":["رسم الهمزة المتوسطة رسماً صحيحاً","وصل حروف كلمة فيها همزة متوسطة"],"r":["تعليل رسم الهمزة المتوسطة"]},{"n":"الهمزة المتطرفة","k":["تحديد الهمزة المتطرفة"],"a":["رسم الهمزة المتطرفة رسماً صحيحاً"],"r":["تصويب الخطأ في رسم الهمزة المتطرفة"]}]},"hand":{"mk":4,"lessons":[{"n":"كتابة عبارات بخط النسخ","k":["تحديد قواعد خط النسخ"],"a":["كتابة عبارات بخط النسخ"],"r":["الحكم على صحة كتابة الحروف وفق قواعد خط النسخ"]}]}}}});
/*@@include data/ar_pic.js@@*/
const AR_PIC_ALIAS = {"أسد":"lion","شمس":"sun","بحر":"ocean","جمل":"camel","قلم":"pencil","ممحاة":"eraser","دفتر":"notebook","تاج":"crown","فأر":"mouse","خروف":"sheep","غيمة":"cloud","سحابة":"cloud","مطر":"rain","غابة":"forest","بيت":"house","منزل":"house","فراشة":"butterfly","سلحفاة":"tortoise","تمساح":"crocodile","صخرة":"rock","نهر":"stream","طفل":"baby","أب":"father","أم":"woman","جد":"grandparents","جدة":"grandparents","لعبة":"toy","مظلة":"umbrella","سمكة":"fish","نبات":"plant","إشارة مرور":"traffic-light","خبز":"bread","حليب":"milk","لحم":"meat","مستشفى":"hospital","مكتبة":"library","حاسوب":"computer","هاتف":"phone","قطار":"train","قارب":"boat","حريق":"fire","نار":"fire","تلفاز":"television","نمر":"tiger","تمر":"dates","رطب":"dates","زيت":"olive-oil","إبريق":"teapot","طائرة":"airplane","هاتف محمول":"smartphone","جوال":"smartphone","قمر صناعي":"satellite","نسر":"eagle","جبل":"mountain","حديقة":"garden","رعد":"storm","مطار":"airport","حزام الأمان":"seat-belt","مجلة":"magazine","شارع":"street","لوحة":"painting","كرة":"football","جبن":"cheese","عصير":"orange-juice","عسل":"honey","صحراء":"desert","دراجة":"bicycle","يد":"hand","دقيق":"flour","يقرأ":"read-books","يكتب":"homework"};
// صورة كلمة عربية (لغتي): من مكتبة لغتي، أو من المكتبة العامة بالاسم المقابل — بلا تشكيل وبلا «ال»
const arPicKey = (w) => String(w || '').replace(/[ً-ْٰـ]/g, '').trim();
function arImg(w) {
  const k = arPicKey(w); const k2 = k.replace(/^ال/, '');
  for (const x of [k, k2]) { if (AR_PIC[x]) return AR_PIC[x]; const a = AR_PIC_ALIAS[x]; if (a && PIC_LIB[a]) return PIC_LIB[a]; }
  return '';
}
Object.assign(AR_SPECS, {"p1-1":{"grade":"الأول الابتدائي","subj":"لغتي","comps":{"read":{"mk":15,"lessons":[{"n":"القراءة","k":["تحديد الحروف المدروسة بحركاتها القصيرة والطويلة وبأشكالها المختلفة","ربط الكلمة بالكلمة المماثلة لها أو بالحرف المناسب","ربط الكلمة بالصورة المناسبة"],"a":["تكوين كلمات ذات معنى من الحروف المدروسة","رسم دائرة حول الحروف المعطاة","التمييز بين الأصوات القصيرة والأصوات الطويلة"],"r":["تحليل كلمات دُرست جميع حروفها إلى مقاطع وأصوات","تصنيف كلمات وفق الحرف الأول منها"]}]},"struct":{"mk":13,"lessons":[{"n":"الأساليب والتراكيب اللغوية","k":["تحديد اسمي الإشارة (هذا، هذه)","تحديد الضمائر (أنا، نحن، أنت، أنتِ، هو، هي)","تحديد الجملة الاسمية والجملة الفعلية"],"a":["استخدام اسمي الإشارة (هذا، هذه)","استخدام الضمائر","استخدام الجملة الاسمية والجملة الفعلية","استخدام أسلوب النفي بـ(لا)","استخدام أسلوب النهي بـ(لا)","ترتيب كلمات لتكوين جملة مفيدة"],"r":[]}]},"write":{"mk":12,"lessons":[{"n":"الكتابة","k":[],"a":["إكمال كتابة كلمات تنتهي بتاء مفتوحة أو مربوطة","استخراج الحرف المشترك بين عدة كلمات","ترتيب الحروف المدروسة لتكوين كلمة ذات معنى ثم كتابتها","كتابة الحروف المستهدفة بحركاتها القصيرة والطويلة (خط وإملاء اختباري)","كتابة كلمات مركبة من الحروف المدروسة (إملاء اختباري)"],"r":[]}]}}},"p2-1":{"grade":"الثاني الابتدائي","subj":"لغتي","comps":{"read":{"mk":13,"lessons":[{"n":"الفهم القرائي","k":["الإجابة عن أسئلة مباشرة من النص","تحديد معنى كلمة وضدها من النص","تحديد الشخصيات والأماكن في النص"],"a":["استخراج كلمات من النص تحوي ظواهر صوتية (المد، التنوين، الشدة، ال الشمسية والقمرية)","ترتيب أحداث النص"],"r":["استنتاج القيم من النص","اقتراح عنوان للنص"]}]},"struct":{"mk":13,"lessons":[{"n":"الأساليب والتراكيب اللغوية","k":["تحديد أسلوب النهي والاستفهام والدعاء والتأكيد","تحديد المفرد والمثنى والجمع"],"a":["استخدام الفعل المناسب للضمير","تصنيف الكلمات إلى مفرد ومثنى وجمع","ترتيب كلمات لتكوين جملة مفيدة"],"r":["التمييز بين الأساليب اللغوية في جمل معطاة"]}]},"write":{"mk":14,"lessons":[{"n":"الكتابة والإملاء والخط","k":["تحديد الكتابة الإملائية الصحيحة للكلمة"],"a":["تحليل الكلمات إلى مقاطع ثم تركيبها","كتابة عبارة بخط النسخ","كتابة ما يُملى (التاء المربوطة والمفتوحة، التنوين، ال الشمسية والقمرية)"],"r":[]}]}}},"p3-1":{"grade":"الثالث الابتدائي","subj":"لغتي","comps":{"read":{"mk":13,"lessons":[{"n":"الفهم والاستيعاب","k":["الإجابة عن أسئلة مباشرة من النص","تحديد معنى الكلمة وضدها","تحديد الشخصيات والأماكن"],"a":["استنتاج الفكرة الرئيسة","الربط بين الأحداث وأسبابها"],"r":["استنتاج القيم والسلوكات","الحكم على تصرفات الشخصيات"]}]},"struct":{"mk":13,"lessons":[{"n":"التراكيب اللغوية","k":["تحديد المفرد والمثنى والجمع والمذكر والمؤنث","تحديد أساليب التعجب والاستفهام والتفضيل","تحديد أدوات الاستفهام"],"a":["استخراج كلمات تحوي ظواهر (تاء مربوطة، مد، لام قمرية وشمسية، حرف مضعف)","تحويل الكلمة (مفرد/مثنى/جمع، الماضي إلى مضارع)","تصنيف كلمات حسب نوعها","إكمال جملة بكلمة مناسبة حسب المطلوب"],"r":["تصويب الخطأ في جملة","حذف مفردة من جملة دون تغير المعنى"]}]},"write":{"mk":5,"lessons":[{"n":"التعبير الكتابي","k":[],"a":["ترتيب كلمات لتكوين جملة مفيدة","إكمال جملة بكلمة مناسبة حسب المطلوب"],"r":[]}]},"dict":{"mk":6,"lessons":[{"n":"الإملاء","k":[],"a":["كتابة ما يُملى: التاء المربوطة والمفتوحة، الألف المقصورة والممدودة، التنوين، اللام الشمسية والقمرية"],"r":[]}]},"hand":{"mk":3,"lessons":[{"n":"الخط","k":[],"a":["كتابة عبارة بخط النسخ مع مراعاة قواعده"],"r":[]}]}}}});
const AR_COMP = { read: 'فهم المقروء', cls: 'الصنف اللغوي', gram: 'الوظيفة النحوية', style: 'الأسلوب اللغوي', spell: 'الرسم الإملائي', hand: 'الرسم الكتابي', struct: 'التراكيب اللغوية', write: 'الكتابة', dict: 'الإملاء' };
const AR_LANG = ['cls', 'gram', 'style', 'spell'];
const AR_LVN = { k: 'معرفة', a: 'تطبيق', r: 'استدلال' };
const AR_GRADES = [['p1', 'الأول الابتدائي'], ['p2', 'الثاني الابتدائي'], ['p3', 'الثالث الابتدائي'], ['g4', 'الرابع الابتدائي'], ['g5', 'الخامس الابتدائي'], ['g6', 'السادس الابتدائي'], ['m1', 'الأول المتوسط'], ['m2', 'الثاني المتوسط'], ['m3', 'الثالث المتوسط']];
// محاور الوحدات في كتاب الطالب (لموضوعات نصوص القراءة)
const AR_THEMES = {
  p2: ['أقاربي وصلة الرحم', 'أصدقائي وجيراني', 'وطني السعودية (مكة المكرمة والمدينة المنورة، العلم، اليوم الوطني)', 'محاصيل من بلادي (القمح، النخلة)'],
  p3: ['التعامل مع الآخرين وأخلاق المسلم', 'وسائل الاتصالات والسفر', 'ربوع بلادي (المدن والمصايف والمعالم)', 'العمل والتعاون'],
  g4: ['صحتي وبيئتي (الصحة والغذاء والنظافة)', 'حماية البيئة والتصحر والتلوث', 'رحلة وفوائدها ومشاهدات من الطبيعة'],
  g5: ['أخلاق وفضائل (الصدق والأمانة والوفاء)', 'الصداقة والتعاون وحسن الجوار', 'الرفق بالحيوان وفعل الخير'],
  g6: ['قدوات ومثل عليا من الصحابة والصحابيات', 'أعلام المسلمين وإسهاماتهم', 'قدوات معاصرة في خدمة الوطن'],
  m1: ['القيم الإسلامية (الصدقة، الأخوّة، الأفعال تسبق الأقوال)', 'الأعلام (من أعلام الأمة وعلمائها)', 'الوطن (منجزات الوطن ومعالمه وحبّه)'],
  m2: ['التقنيات الحديثة ووسائل الاتصال وآدابها', 'القيم والأخلاق (الصدق، الأمانة، آداب الضيافة)', 'أعلام سابقون من الصحابة والقادة'],
  m3: ['الحقوق والواجبات (حقوق ذوي الإعاقة، حقوق المرضى)', 'أعلام معاصرون من المملكة', 'الأمن والازدهار والعمل التطوعي'],
};
const AR_MODELS = { A: 'النموذج الأول', B: 'النموذج الثاني — حسب الأسئلة', T: 'النموذج الثاني', C: 'نموذج ٣ صفحات A3' };
const arPrimG = (g) => /^[gp]/.test(g || '');
const arModelOf = (p) => (perOf(p) && !arPrimG(p.agrade) ? 'A' : arPrimG(p.agrade) ? (p.model === 'B' ? 'T' : p.model === 'T' ? 'T' : 'A') : (p.model === 'T' ? 'B' : p.model || 'A'));
const AR_ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
const isArF = (f) => !!f && f.subj === 'ar';
const isAr = () => (EXAM ? isArF(EXAM) : prefs().subject === 'ar');
const aspecKey = (p) => `${p.agrade}-${p.term}`;
// الفتري: درجات المكوّنات تُقلَّص إلى ٢٠ بأكبر باقٍ (مع بقاء درجة واحدة على الأقل لكل مكوّن)
const AR_PER_CACHE = {};
const aspec0 = (p) => {
  const b = AR_SPECS[aspecKey(p)] || null; if (!b || !perOf(p)) return b;
  const PT = perTot(p); const k = aspecKey(p) + '|' + PT; if (AR_PER_CACHE[k]) return AR_PER_CACHE[k];
  const cs = Object.keys(b.comps); const tot = cs.reduce((a, c) => a + b.comps[c].mk, 0); const raw = cs.map((c) => (b.comps[c].mk * PT) / tot);
  const v = raw.map((x) => Math.max(1, Math.floor(x))); let rest = PT - v.reduce((a, x) => a + x, 0);
  const ord = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, c) => c[0] - a[0]); for (let n = 0; rest > 0; n++, rest--) v[ord[n % ord.length][1]]++;
  for (let g = 0; rest < 0 && g < 50; g++) { const i = v.indexOf(Math.max(...v)); v[i]--; rest++; }
  const comps = {}; cs.forEach((c, i) => { comps[c] = { ...b.comps[c], mk: v[i] }; });
  return (AR_PER_CACHE[k] = { ...b, comps });
};
// عدّادات لغتي: يعدّل المعلم درجات المكوّنات (درجة لكل فقرة) والمجموع ثابت؛ النماذج تبني أسئلتها من هذه الدرجات
const ACS = {}; const ACW = {}; // ACW: درجة الفقرة (½ أو ١ أو ٢) لكل مهارة
const acwCur = () => { const k = acKeyDom(); return (ACW[k] = ACW[k] || {}); };
const arWI = (total, w, mk) => (w === 0.5 ? Array.from({ length: total * 2 }, () => mk(0.5)) : w === 2 ? [...Array.from({ length: Math.floor(total / 2) }, () => mk(2)), ...(total % 2 ? [mk(1)] : [])] : Array.from({ length: total }, () => mk(1)));
const acKeyDom = () => `${$('agrade') ? $('agrade').value : ''}-${$('term') ? $('term').value : ''}-${document.querySelector('#ptype .on')?.dataset.v || 'f'}${perKUI().replace(/^\d/, '')}`;
const acOn = (p) => !!p && p.subject === 'ar' && !/^p/.test(p.agrade || '') && ['A', 'T'].includes(arModelOf(p));
const aspecOf = (p) => { const b = aspecOf0(p); const sk = p && p.alsk; if (!b || !sk || !Object.keys(sk).length) return b; const comps = {}; for (const c of Object.keys(b.comps)) { const off = sk[c] || []; const ls = b.comps[c].lessons || []; const keep = ls.filter((_, i) => !off.includes(i)); comps[c] = off.length && keep.length ? { ...b.comps[c], lessons: keep } : b.comps[c]; } return { ...b, comps }; };
const aspecOf0 = (p) => { const b = aspec0(p); if (!b || !p.acm || !acOn(p)) return b; const comps = {}; for (const c of Object.keys(b.comps)) comps[c] = { ...b.comps[c], mk: c in p.acm ? +p.acm[c] : b.comps[c].mk }; return { ...b, comps }; };
const acSum = (m) => Object.values(m).reduce((a, x) => a + (+x), 0);
const acCur = () => { const p = prefs(); const b = aspec0({ ...p, acm: null }); if (!b) return null; const k = acKeyDom(); if (!ACS[k]) ACS[k] = Object.fromEntries(Object.keys(b.comps).map((c) => [c, b.comps[c].mk])); return { m: ACS[k], base: b, tot: perTot(p) }; };
const arSubjName = (g) => (/^m/.test(g) ? 'لغتي الخالدة' : /^g/.test(g) ? 'لغتي الجميلة' : 'لغتي');
const ASECS = ['aread', 'alang', 'aext', 'areview'];
Object.assign(SEC_META, {
  aread: ['النص وفهم المقروء', 'نص جديد وأسئلته', 'fa-book-open'],
  alang: ['الأسئلة اللغوية', 'الصنف والوظيفة والأسلوب والإملاء', 'fa-spell-check'],
  aext: ['الإملاء والخط', 'نص الإملاء وعبارة خط الرقعة', 'fa-pen-nib'],
  areview: ['مراجعة الإجابات', 'التحقق من كل إجابة مرة ثانية', 'fa-magnifying-glass'],
});

// ----- اختيار الأهداف: كل فقرة من درس وهدف ومستوى (دوراناً على دروس المكوّن ومستوياته) -----
const AR_LVSEQ = ['a', 'k', 'a', 'r', 'k', 'a', 'a', 'r', 'k', 'a'];
// ===================== نظام التنويع (ذاكرة لكل حساب) =====================
// يحفظ في جدول exam_history (لكل معلم): آخر نصوص الأسئلة، وعدد مرات استعمال كل هدف وكل «زاوية» سؤال،
// فيُقدَّم الأقل استعمالاً ويُمنع تكرار الصياغة عند إعادة التوليد لنفس المادة والفصل.
const DIV_CACHE = {}; let DIV_K = '';
const divHash = (t) => { let h = 5381; t = String(t); for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const divEmpty = () => ({ stems: [], used: {}, ang: {}, titles: [] });
const divCur = () => (DIV_CACHE[DIV_K] = DIV_CACHE[DIV_K] || ((x) => (x ? { ...divEmpty(), ...x } : divEmpty()))(lsGet('enjaz_div_' + DIV_K)));
async function divLoad(key, seed) {
  DIV_K = key; if (DIV_CACHE[key]) return;
  let d = null;
  try {
    const r = await Promise.race([sb.from('exam_history').select('data').eq('hkey', key).maybeSingle(), new Promise((_, no) => setTimeout(() => no(new Error('t')), 3500))]);
    if (r && r.data && r.data.data) d = r.data.data;
  } catch (e) { /* بلا اتصال: نستعمل نسخة الجهاز */ }
  if (!d) d = lsGet('enjaz_div_' + key);
  d = { ...divEmpty(), ...(d || {}) };
  if (!d.stems.length && seed && seed.length) d.stems = seed.slice(0, 60);
  DIV_CACHE[key] = d;
}
const divStems = (n) => divCur().stems.slice(0, n);
async function divSave() {
  const key = DIV_K; const c = DIV_CACHE[key]; if (!c) return;
  lsSet('enjaz_div_' + key, c);
  try { const { data } = await sb.auth.getSession(); const uid = data && data.session && data.session.user && data.session.user.id; if (uid) await sb.from('exam_history').upsert({ user_id: uid, hkey: key, data: c, updated_at: new Date().toISOString() }); } catch (e) { /* يبقى محفوظًا على الجهاز */ }
}
function divRecord(items, textOf) {
  const c = divCur(); const fresh = [];
  items.forEach((x) => {
    const t = String(textOf(x) || '').replace(/\s+/g, ' ').trim().slice(0, 110); if (t) fresh.push(t);
    if (x.obj) { const k = divHash((x.ch || '') + '|' + x.obj); c.used[k] = (c.used[k] || 0) + 1; }
    if (x.angle) c.ang[x.angle] = (c.ang[x.angle] || 0) + 1;
  });
  c.stems = [...fresh, ...c.stems].slice(0, 150);
  const ks = Object.keys(c.used); if (ks.length > 450) ks.slice(0, ks.length - 450).forEach((k) => delete c.used[k]);
  divSave();
}
// ترتيب الأهداف: الأقل استعمالاً أولاً (بعد الخلط العشوائي، فالتعادل عشوائي)
const divSort = (list, ch) => { const u = divCur().used; return list.map((x, i) => [x, i]).sort((a, b) => ((u[divHash(ch + '|' + a[0].obj)] || 0) - (u[divHash(ch + '|' + b[0].obj)] || 0)) || a[1] - b[1]).map((x) => x[0]); };
const divUsedN = (ch, obj) => divCur().used[divHash(ch + '|' + obj)] || 0;
// زوايا الأسئلة: ما يبدأ بـ * لا يُستعمل في المستويين «سهل جدًا» و«سهل»
const DIV_ANG = {
  math: {
    mcq: ['سؤال مباشر عن الناتج أو القيمة', 'أي الخيارات يمثل العبارة المكتوبة بالكلمات', 'أكمل العبارة الرياضية بالخيار المناسب', 'أي العبارات الآتية صحيحة', 'ما الخيار الذي يحقق الشرط المعطى', '*مسألة قصيرة من واقع الحياة', '*اكتشاف الخطأ في حل مكتوب', '*يُعطى الناتج ويُطلب المعطى الأصلي', '*أي الخيارات الآتية لا يحقق الشرط (نفي)', '*تحديد الخطوة الأولى أو التالية في الحل', '*مقارنة بين قيمتين أو عبارتين', '*التحقق من معقولية الناتج'],
    tf: ['عبارة عن تعريف أو خاصية', 'عبارة عن ناتج عملية بأعداد محددة', 'عبارة عن مثال تطبيقي قصير', 'عبارة تقارن بين شيئين', '*عبارة فيها خطأ شائع في الإشارة أو الترتيب'],
    essay: ['حل مباشر بخطوات', 'أوجد القيمة ثم تحقق من الحل', '*مسألة لفظية تُترجم إلى معادلة', '*حل ثم تفسير النتيجة بجملة', '*بيانات من جدول أو قائمة'],
  },
  sc: {
    mcq: ['تعريف مصطلح', 'تمييز مثال من غير مثال', 'وظيفة أو دور', 'تحديد السبب أو النتيجة', 'موقف من الحياة اليومية', 'ربط مفهوم بمثال من البيئة', '*مقارنة بين مفهومين', '*أي العبارات الآتية غير صحيحة', '*تحليل نتيجة تجربة قصيرة', '*تطبيق المفهوم في موقف جديد'],
    tf: ['عبارة تعريفية', 'عبارة عن علاقة سبب ونتيجة', 'عبارة عن مثال أو تطبيق', '*عبارة غُيّر فيها مصطلح واحد'],
    essay: ['سياق من الحياة اليومية', 'سياق من بيئة المملكة', 'سياق من المختبر أو تجربة', '*موقف جديد يحتاج تفسيرًا'],
    term: ['مصطلح يُستنتج من وصفه', 'مصطلح يُستنتج من وظيفته', 'مصطلح يُستنتج من مثال عليه'],
  },
  ar: {
    mcq: ['جملة من الحياة المدرسية', 'جملة من البيت والأسرة', 'جملة عن الوطن والمجتمع', 'جملة عن الطبيعة والحيوان', 'جملة عن العلم والقراءة', 'جملة عن الصحة والرياضة', 'جملة عن الأخلاق والقيم', '*اختيار الجملة التي فيها الظاهرة', '*اختيار الخطأ'],
    tf: ['عبارة عن القاعدة', 'عبارة عن مثال محدد', 'عبارة من الحياة المدرسية', 'عبارة عن الوطن أو الطبيعة', '*عبارة فيها خطأ دقيق'],
    do: ['جملة من الحياة المدرسية', 'جملة من البيت والأسرة', 'جملة عن الوطن والمجتمع', 'جملة عن الطبيعة والحيوان', 'جملة عن العلم والقراءة'],
  },
};
function divAssign(items, subj, p, re) {
  const c = divCur(); const hard = !['veasy', 'easy'].includes(p.diff); const loc = {};
  items.forEach((it) => {
    const L = (DIV_ANG[subj] || {})[it.kind]; if (!L) return;
    let pool = L.filter((a) => hard || a[0] !== '*').map((a) => a.replace(/^\*/, ''));
    if (re && it.angle && pool.length > 1) pool = pool.filter((a) => a !== it.angle);
    const sc = (a) => (c.ang[a] || 0) + (loc[a] || 0) * 3 + Math.random() * 0.9;
    pool.sort((a, b) => sc(a) - sc(b)); it.angle = pool[0]; loc[pool[0]] = (loc[pool[0]] || 0) + 1;
  });
}
const DIV_SCENES = {
  math: ['مزرعة', 'مدرسة', 'سوق شعبي', 'ملعب كرة', 'رحلة بالسيارة', 'مكتبة', 'مطبخ البيت', 'حديقة عامة', 'مشروع تجاري صغير', 'معرض كتاب', 'رحلة إلى الطائف', 'متجر ألعاب', 'مسابقة مدرسية', 'نادي رياضي', 'مخبز', 'محطة وقود', 'حفل عائلي', 'رحلة بحرية في جدة'],
  sc: ['مختبر المدرسة', 'المطبخ', 'الصحراء', 'ساحل البحر الأحمر', 'الحديقة', 'الملعب', 'السيارة', 'المزرعة', 'المستشفى', 'رحلة برية', 'بيت الأسرة'],
  ar: ['المدرسة', 'البيت', 'الحديقة', 'السوق', 'الملعب', 'المكتبة', 'الرحلة', 'المزرعة', 'المسجد', 'المستشفى', 'العيد', 'الصيف'],
};
const divScenes = (subj, n) => pick(DIV_SCENES[subj] || [], n);
function divNums(p) {
  const prim = /^p/.test(p.mgrade || ''); const low = ['veasy', 'easy'].includes(p.diff);
  const max = prim ? (/^p[12]/.test(p.mgrade) ? 20 : 100) : low ? 30 : 99; const out = new Set();
  while (out.size < 12) out.add(2 + Math.floor(Math.random() * (max - 1)));
  return [...out].map(ARD);
}
function arPicker(spec) {
  const st = {};
  return (comp, kindOk) => {
    const c0 = spec.comps[comp]; if (!c0 || !c0.lessons.length) return { comp, lesson: AR_COMP[comp], obj: AR_COMP[comp], lv: 'a' };
    const fl = comp === 'read' ? c0.lessons.filter((l) => /فهم/.test(l.n)) : []; const c = fl.length ? { ...c0, lessons: fl } : c0;
    const s = st[comp] || (st[comp] = { i: 0, li: Math.floor(Math.random() * c.lessons.length), used: {} });
    for (let t = 0; t < 30; t++) {
      const lv = AR_LVSEQ[(s.i + t) % AR_LVSEQ.length]; const L = c.lessons[(s.li + s.i + t) % c.lessons.length];
      const objs = L[lv] || []; if (!objs.length || (kindOk && !kindOk(lv))) continue;
      const key = L.n + lv; const u = s.used[key] || 0; s.used[key] = u + 1; s.i++;
      const ord = divSort(objs.map((o, i) => ({ obj: o, i })), 'A' + comp + L.n); const o = ord[u % ord.length].obj;
      return { comp, lesson: L.n, obj: o, lv };
    }
    s.i++; const L = c.lessons[s.i % c.lessons.length]; const lv = ['a', 'k', 'r'].find((x) => (L[x] || []).length) || 'a';
    return { comp, lesson: L.n, obj: (L[lv] || [AR_COMP[comp]])[0], lv };
  };
}
// توزيع عدد على المكوّنات بنسبة درجاتها في جدول المواصفات (أكبر الباقي)
function arSplit(spec, comps, n) {
  const w = comps.map((c) => (spec.comps[c] ? spec.comps[c].mk : 0)); const tot = w.reduce((a, b) => a + b, 0) || 1;
  const raw = w.map((x) => (x * n) / tot); const fl = raw.map(Math.floor); let rem = n - fl.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rem > 0) { fl[i]++; rem--; } });
  return Object.fromEntries(comps.map((c, i) => [c, fl[i]]));
}
// ----- مخطط الاختبار حسب النموذج -----
// السؤال: { t: عنوان، skill، mk، parts:[{ kind, head, nopts, items:[spec] }] }
function arPlan(p) {
  if (/^p/.test(p.agrade)) return arPlanP(p);
  const spec = aspecOf(p); if (!spec) return null;
  const pick = arPicker(spec); const S = (comp, kind, mk = 1, nopts) => ({ ...pick(comp, kind === 'tf' || kind === 'mcq' ? null : (lv) => lv !== 'k'), kind, mk, nopts });
  const M = (c) => (spec.comps[c] ? spec.comps[c].mk : 0); const Q = [];
  const AW = (c) => { const v = +((p.acw || {})[c]); if ([0.5, 2].includes(v) && acOn(p)) return v; return perHalf(p) === 'm' && acOn(p) && (p.acw || {})[c] == null ? 0.5 : 1; };
  const readPart = (n, nopts) => ({ kind: 'read', head: 'اقرأ النص الآتي ثم أجب عن الأسئلة التي تليه:', nopts, items: arWI(n, acOn(p) ? AW('read') : 1, (mk) => S('read', 'mcq', mk, nopts)) });
  const model = arModelOf(p);
  const handParts = (mk) => (mk >= 3 ? [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: Array.from({ length: mk - 2 }, () => S('hand', 'tf')) }, { kind: 'hand', head: `اكتب العبارة الآتية بخط ${/^[gp]/.test(p.agrade) ? 'النسخ' : 'الرقعة'}:`, items: [S('hand', 'hand', 2)] }] : [{ kind: 'hand', head: `اكتب العبارة الآتية بخط ${/^[gp]/.test(p.agrade) ? 'النسخ' : 'الرقعة'}:`, items: [S('hand', 'hand', mk)] }]);
  const compParts = (c, nopts) => { const m = M(c); if (!m) return []; if (c === 'hand') return handParts(m); if (c === 'read') return [readPart(m, nopts)]; const nDo = c === 'style' ? (m >= 5 ? 1 : 0) : m >= 7 ? 2 : m >= 3 ? 1 : 0; const parts = [{ kind: 'mcq', head: 'اختر الإجابة الصحيحة:', nopts, items: arWI(m - nDo, AW(c), (mk) => S(c, 'mcq', mk, nopts)) }]; if (nDo) parts.push({ kind: 'do', head: 'أجب حسب المطلوب بين القوسين:', items: Array.from({ length: nDo }, () => S(c, 'do')) }); return parts; };
  if (model === 'T') { // ثلاثة أسئلة (نماذج الرابع–السادس)
    const groups = [['read', 'style'], ['spell', 'cls'], ['gram', 'hand']];
    groups.forEach((g) => { const parts = g.flatMap((c) => compParts(c, 3).map((pt, i) => ({ ...pt, head: i ? pt.head : `${AR_COMP[c]}: ${pt.head}` }))); const mk = g.reduce((a, c) => a + M(c), 0); if (mk) Q.push({ skill: g.filter((c) => M(c)).map((c) => AR_COMP[c]).join(' · '), mk, parts }); });
  } else if (model === 'C') { // نموذج ٣ صفحات A3: ٣٠ اختيار من متعدد (نص + لغة) ثم صح وخطأ ثم الرسم الكتابي
    const m = arSplit(spec, AR_LANG, 20); const its = []; AR_LANG.forEach((c) => { for (let i = 0; i < m[c]; i++) its.push(S(c, 'mcq', 1, 4)); });
    Q.push({ skill: 'اقرأ النص الآتي ثم اختر الإجابة الصحيحة لكل فقرة', mk: 30, parts: [readPart(10, 4), { kind: 'mcq', head: 'اختر الإجابة الصحيحة فيما يلي:', nopts: 4, items: its }] });
    const t = arSplit(spec, AR_LANG, 7); const tf = []; AR_LANG.forEach((c) => { for (let i = 0; i < t[c]; i++) tf.push(S(c, 'tf')); });
    Q.push({ skill: 'صح أم خطأ', mk: 7, parts: [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: tf }] });
    Q.push({ skill: 'الرسم الكتابي', mk: 3, parts: handParts(1).map((pt) => ({ ...pt, items: [{ ...pt.items[0], mk: 3 }] })) });
  } else if (model === 'B') {
    Q.push({ skill: 'فهم المقروء', mk: 10, parts: [readPart(10, 3)] });
    const m = arSplit(spec, AR_LANG, 12); const its = []; AR_LANG.forEach((c) => { for (let i = 0; i < m[c]; i++) its.push(S(c, 'mcq', 1, 3)); });
    Q.push({ skill: 'اختر الإجابة الصحيحة', mk: 12, parts: [{ kind: 'mcq', head: 'اختر الإجابة الصحيحة فيما يلي:', nopts: 3, items: its }] });
    const t = arSplit(spec, AR_LANG, 6); const tf = []; AR_LANG.forEach((c) => { for (let i = 0; i < t[c]; i++) tf.push(S(c, 'tf')); });
    Q.push({ skill: 'صح أم خطأ', mk: 6, parts: [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: tf }] });
    const d = arSplit(spec, ['cls', 'gram', 'style'], 5); const dos = []; ['cls', 'gram', 'style'].forEach((c) => { for (let i = 0; i < d[c]; i++) dos.push(S(c, 'do')); });
    Q.push({ skill: 'أجب حسب المطلوب · الإملاء', mk: 10, parts: [{ kind: 'do', head: 'أجب حسب المطلوب بين القوسين:', items: dos }, { kind: 'dict', head: 'اكتب ما يُملى عليك:', items: [S('spell', 'dict', 5)] }] });
    Q.push({ skill: 'الرسم الكتابي', mk: 2, parts: handParts(2) });
  } else {
    const no = arPrimG(p.agrade) ? 3 : 4;
    ['read', ...AR_LANG, 'hand'].forEach((c) => { const parts = compParts(c, no); if (parts.length) Q.push({ skill: AR_COMP[c], mk: M(c), parts }); });
  }
  Q.forEach((q, qi) => { q.t = `السؤال ${AR_ORD[qi]}`; q.parts.forEach((pt) => pt.items.forEach((it) => { it.q = qi; })); });
  return Q;
}
const arItems = (f) => (f.ar ? f.ar.Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)) : []);
const arSpecOut = (it) => ({ kind: it.kind, comp: AR_COMP[it.comp], lesson: it.lesson, obj: it.obj, lv: it.lv, mk: it.mk, nopts: it.nopts || 0, angle: it.angle || '' });

// ----- التوليد -----
async function arCall(section, items, ctx, p) {
  const spec = aspecOf(p);
  const body = { section, grade: spec ? spec.grade : '', term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { simple: !!p.simple, names: pick(['محمد', 'خالد', 'فهد', 'سعد', 'عبدالله', 'فيصل', 'تركي', 'ناصر', 'سلمان', 'يوسف', 'نورة', 'سارة', 'هند', 'ريم', 'لمى'], 4), scenes: divScenes('ar', 4), diff: p.diff, ...(ctx || {}) } };
  return genInvoke(body);
}
const arT = (s) => String(s ?? '').replace(new RegExp('\u0645\u0648\u0642\u0639\\s*\u0645\u0646\u0647\u062c\u064a|\u0645\u0646\u0647\u062c\u064a\\.?\u0643\u0648\u0645|\u006d\u006e\u0068\u0061\u006a\u0069(\\.com)?', 'gi'), '').replace(/\s+/g, ' ').trim(); // لا أسماء مواقع في الورقة
const AR_HAND = ['الْعِلْمُ نُورٌ وَالْجَهْلُ ظَلَامٌ', 'مَنْ جَدَّ وَجَدَ وَمَنْ زَرَعَ حَصَدَ', 'الصِّدْقُ مَنْجَاةٌ وَالْكَذِبُ مَهْلَكَةٌ', 'الْوَقْتُ كَالسَّيْفِ إِنْ لَمْ تَقْطَعْهُ قَطَعَكَ', 'الْأَمَانَةُ أَسَاسُ الثِّقَةِ بَيْنَ النَّاسِ', 'بِالْعِلْمِ وَالْعَمَلِ تَرْتَقِي الْأُمَمُ', 'الْوَطَنُ غَالٍ وَحُبُّهُ فِي الْقَلْبِ', 'الصَّبْرُ مِفْتَاحُ الْفَرَجِ', 'خَيْرُ الْكَلَامِ مَا قَلَّ وَدَلَّ', 'الْعَمَلُ الصَّالِحُ يَرْفَعُ صَاحِبَهُ'];
function arNorm(raw, spec) {
  if (AR_AI_P.has(spec.kind)) return arNormP(raw, spec);
  const r = raw || {}; const base = { ...spec, warn: false, why: '' };
  if (spec.kind === 'mcq') {
    const n = spec.nopts || 4; let options = (Array.isArray(r.options) ? r.options : []).map(arT).filter(Boolean).slice(0, n);
    const ans0 = options.findIndex((o) => o === arT(r.answer)); const dup = new Set(options).size !== options.length;
    let ans = ans0; if (ans0 >= 0) { const c = options[ans0]; options = shuffle(options); ans = options.indexOf(c); }
    while (options.length < n) options.push('');
    return { ...base, stem: arT(r.q || r.stem), options, ans: Math.max(0, ans), warn: ans0 < 0 || dup || !r.q, why: ans0 < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : dup ? 'خياران متطابقان' : '' };
  }
  if (spec.kind === 'tf') { const a = r.answer === true || String(r.answer).toLowerCase() === 'true' || r.answer === 'صح'; return { ...base, s: arT(r.s), ans: a, fix: arT(r.fix), warn: !r.s }; }
  if (spec.kind === 'do') return { ...base, s: arT(r.s), ins: arT(r.ins || r.instruction).replace(/^\(|\)$/g, ''), answer: arT(r.answer), warn: !r.s || !r.ins };
  if (spec.kind === 'hand') { // عبارة تُنسخ بالخط فقط: لا سؤال ولا مطلوب ولا فراغ
    const got = arT(typeof raw === 'string' ? raw : (r.s || r.text || r.sentence || r.phrase || r.q || r.answer || ''));
    const n = got.split(/\s+/).filter(Boolean).length;
    const ok = got && n >= 3 && n <= 16 && !/[؟?:؛]|\.{2,}|…|_{2,}|(^|\s)(علامة|أعرب|أعربي|ما|ماذا|هات|اذكر|استخرج|صوّب|صوب|ضع|املأ|أكمل|اكتب|هي|هو)(\s|$)/.test(got);
    return { ...base, s: ok ? got : AR_HAND[Math.floor(Math.random() * AR_HAND.length)], warn: false };
  }
  if (spec.kind === 'dict') return { ...base, text: arT(r.text), warn: !r.text };
  return base;
}
const arBookOf = (p) => { const b = AR_BOOK[aspecKey(p)] || null; const off = ((p && p.alsk) || {}).book || []; if (!b || !off.length) return b; const k = b.filter((_, i) => !off.includes(i)); return k.length ? k : b; };
function arBookPick(p, avoidT) { const b = arBookOf(p); if (!b) return null; const av = (avoidT || []).map((x) => String(x || '')); const fresh = b.filter((l) => !av.some((a) => a.includes(l.n))); const pool = fresh.length ? fresh : b; return pool[Math.floor(Math.random() * pool.length)]; }
function arCurr(p) { const b = arBookOf(p); if (!b) return ''; const u = (k) => [...new Set(b.flatMap((l) => l[k]))].join('؛ '); return 'الظواهر اللغوية المدروسة: ' + u('ph') + '. الأساليب والتراكيب المدروسة: ' + u('st') + '.'; }
function arBookDict(p) { const b = arBookOf(p); if (!b) return null; const s = b.flatMap((l) => l.dict); if (!s.length) return null; const a = shuffle(s.slice()); return a.slice(0, 2).join(' '); }
async function arRun(ex, avoid, onProg) {
  const p = ex.meta; const Q = ex.ar.Q; const st = { aread: '', alang: '', aext: '', areview: '' }; onProg && onProg(st);
  divAssign(Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)), 'ar', p);
  const theme = shuffle(AR_THEMES[p.agrade] || ['قيم ومعارف عامة'])[0];
  const errors = [];
  const rd = Q.flatMap((q) => q.parts.filter((pt) => pt.kind === 'read'));
  const dep = (pt) => ['seq', 'qa'].includes(pt.kind) || (pt.kind === 'ext' && !pt.items[0].own);
  const lang = Q.flatMap((q) => q.parts.filter((pt) => ['mcq', 'tf', 'do', 'syl', 'arrw', 'fc', 'sty', 'cl', 'ext'].includes(pt.kind) && !dep(pt)));
  const ext = Q.flatMap((q) => q.parts.filter((pt) => ['dict', 'hand'].includes(pt.kind)));
  const deps = Q.flatMap((q) => q.parts.filter(dep));
  const fill = (pt, r) => { pt.items = pt.items.map((s, j) => arNorm((r.items || [])[j], s)); };
  const job = async (k, fn) => { try { await fn(); st[k] = 'ok'; } catch (e) { st[k] = 'err'; errors.push(e.message); } onProg && onProg(st); };
  await Promise.all([
    job('aread', async () => { const used = []; for (const pt of rd) {
      const bl = arBookPick(p, [...((avoid && avoid.read) || []), ...divCur().titles.slice(0, 20), ...used]);
      if (bl) { used.push(bl.n); pt.title = bl.n; pt.paras = bl.t.slice(); pt.book = true;
        const r = await arCall('arabic_read', pt.items.map(arSpecOut), { theme, nq: pt.items.length, nopts: pt.nopts, passage: [bl.n, ...bl.t].join('\n'), curr: arCurr(p) }, p);
        const d = r.data || {}; pt.items = pt.items.map((s, j) => arNorm((d.mcq || [])[j], s)); continue; }
      const r = await arCall('arabic_read', pt.items.map(arSpecOut), { theme, nq: pt.items.length, nopts: pt.nopts, avoid: [...((avoid && avoid.read) || []), ...divCur().titles.slice(0, 20)] }, p);
      const d = r.data || {}; pt.title = arT(d.title); pt.paras = (Array.isArray(d.paragraphs) ? d.paragraphs : String(d.text || '').split(/\n+/)).map(arT).filter(Boolean);
      pt.items = pt.items.map((s, j) => arNorm((d.mcq || [])[j], s));
    } }),
    job('alang', async () => { await Promise.all(lang.map(async (pt) => { for (let i = 0; i < pt.items.length; i += 10) { const part = pt.items.slice(i, i + 10); const r = await arCall('arabic', part.map(arPSpecOut), { curr: arCurr(p), avoid: [...((avoid && avoid[pt.kind]) || []), ...divStems(50)].slice(0, 90) }, p); part.forEach((s, j) => { pt.items[i + j] = arNorm((r.items || [])[j], s); }); } })); }),
    job('aext', async () => { await Promise.all(ext.map(async (pt) => { const r = await arCall('arabic', pt.items.map(arPSpecOut), { theme, curr: arCurr(p) }, p); fill(pt, r); pt.items.forEach((it) => { if (it.kind === 'dict') { const t = arBookDict(p); if (t) { it.text = t; it.warn = false; } } }); })); }),
  ]);
  if (deps.length) { const ps = rd[0] ? [rd[0].title, ...(rd[0].paras || [])].join('\n') : ''; await job('alang', async () => { await Promise.all(deps.map(async (pt) => { const r = await arCall('arabic', pt.items.map(arPSpecOut), { passage: ps, curr: arCurr(p) }, p); fill(pt, r); })); }); }
  // فقرات ناقصة: تُعاد فوراً
  for (let round = 0; round < 2; round++) {
    const miss = []; Q.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'read' || pt.items.some((x) => x.local) || dep(pt)) return; pt.items.forEach((it, j) => { if (it.warn) miss.push([pt, j]); }); }));
    if (!miss.length) break;
    try { const r = await arCall('arabic', miss.map(([pt, j]) => arPSpecOut(pt.items[j])), {}, p); miss.forEach(([pt, j], k) => { const n = arNorm((r.items || [])[k], pt.items[j]); if (!n.warn) pt.items[j] = n; }); } catch { break; }
  }
  st.areview = 'rev'; onProg && onProg(st);
  await arReview(ex, p);
  st.areview = 'ok'; onProg && onProg(st);
  return errors;
}
const arReviewLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد] ${it.stem} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${o}`).join(' ، ')} | الإجابة المعلَّمة: ${MLET[it.ans]}) ${it.options[it.ans]}`
  : it.kind === 'tf' ? `[صح أم خطأ] ${it.s} | الحكم المعلَّم: ${it.ans ? 'صح (true)' : 'خطأ (false)'}`
    : `[أجب حسب المطلوب] ${it.s} (${it.ins}) | الإجابة المعلَّمة: ${it.answer}`) + ` | المكوّن: ${AR_COMP[it.comp]} | الدرس: ${it.lesson}`;
async function arReview(ex, p) {
  const list = []; ex.ar.Q.forEach((q) => q.parts.forEach((pt) => { if (['mcq', 'tf', 'do'].includes(pt.kind)) pt.items.forEach((it, j) => list.push([pt, j])); }));
  const passage = ex.ar.Q.flatMap((q) => q.parts.filter((pt) => pt.kind === 'read'));
  passage.forEach((pt) => pt.items.forEach((it, j) => list.push([pt, j, pt])));
  const check = async (pairs) => {
    const out = [];
    for (let i = 0; i < pairs.length; i += 12) {
      const part = pairs.slice(i, i + 12);
      const ctxText = part.some((x) => x[2]) ? (passage[0] && [passage[0].title, ...(passage[0].paras || [])].join('\n')) : '';
      try { const r = await arCall('arabic_review', part.map(([pt, j]) => arSpecOut(pt.items[j])), { review: part.map(([pt, j]) => arReviewLine(pt.items[j])), passage: ctxText }, p); part.forEach((x, k) => out.push([x, (r.items || [])[k] || { ok: true }])); } catch { part.forEach((x) => out.push([x, { ok: true, skip: true }])); }
    }
    return out;
  };
  const apply = (res) => res.filter(([[pt, j], v]) => {
    if (v.ok) return false; const it = pt.items[j]; const fix = arT(v.fix);
    if (fix && it.kind === 'mcq') { const k = it.options.findIndex((o) => o === fix) >= 0 ? it.options.findIndex((o) => o === fix) : MLET.indexOf(fix.replace(/[)\s]/g, '')); if (k >= 0 && k < it.options.length) { it.ans = k; return false; } }
    if (fix && it.kind === 'tf' && /^(true|false|صح|خطأ)$/i.test(fix)) { it.ans = /true|صح/i.test(fix); return false; }
    if (fix && it.kind === 'do') { it.answer = fix; return false; }
    it.why = arT(v.why); return true;
  });
  // المراجِع الثاني، ثم حَكَم ثالث مستقل لما يرفضه: تُقبل الفقرة إن وافقها الحَكَم، وإن رفضاها معاً يُعتمد التصويب المتفق عليه
  const check2 = async (pairs) => {
    const r1 = await check(pairs); const rej = r1.filter(([, v]) => !v.ok); if (!rej.length) return r1;
    const m = new Map((await check(rej.map(([x]) => x))).map(([x, v]) => [x, v]));
    return r1.map(([x, v]) => { if (v.ok) return [x, v]; const w = m.get(x) || { ok: true }; if (w.ok) return [x, { ok: true }]; const f1 = arT(v.fix); const f2 = arT(w.fix); return [x, { ok: false, why: w.why || v.why, fix: f1 && f2 ? (f1 === f2 ? f1 : '') : f1 || f2 }]; });
  };
  let bad = apply(await check2(list));
  for (let round = 0; round < 3 && bad.length; round++) {
    const regen = bad.filter(([[pt]]) => pt.kind !== 'read');
    if (regen.length) {
      try {
        const r = await arCall('arabic', regen.map(([[pt, j]]) => arSpecOut(pt.items[j])), { avoid: regen.map(([[pt, j]]) => pt.items[j].stem || pt.items[j].s || '') }, p);
        regen.forEach(([[pt, j]], k) => { const n = arNorm((r.items || [])[k], pt.items[j]); if (!n.warn) pt.items[j] = n; });
      } catch { break; }
    }
    bad = apply(await check2(bad.map(([x]) => x)));
    if (!regen.length) break;
  }
  bad.forEach(([[pt, j]]) => { const it = pt.items[j]; it.warn = true; it.why = 'راجِع هذه الفقرة: ' + (it.why || 'لم تجتز المراجعة الثانية'); });
}
const arText = (it) => it.stem || it.s || it.q || it.text || it.word || '';
function arHistPush(f) { if (!isArF(f)) return; divRecord(arItems(f).filter((x) => x.kind !== 'hand'), arText); const t = f.ar.Q[0] && f.ar.Q[0].parts[0] && f.ar.Q[0].parts[0].title; if (t) { const c = divCur(); c.titles = [t, ...c.titles].slice(0, 20); divSave(); } }
function arSub(p) { const s = aspecOf(p); return `لغتي · ${s ? s.grade : ''} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${AR_MODELS[arModelOf(p)] || ''}`; }
function arNewExam(p, letter) { return { v: 1, subj: 'ar', meta: { ...p, tmpl: 'ar', form: letter }, ar: { Q: arPlan(p) }, mcq: [], tf: [], essay: [] }; }
const arAvoid = (forms) => ({ read: forms.map((F) => (F.ar && F.ar.Q[0] && F.ar.Q[0].parts[0].title) || '').filter(Boolean), mcq: forms.flatMap((F) => arItems(F).filter((x) => x.kind === 'mcq').map((x) => x.stem)).slice(0, 40), tf: forms.flatMap((F) => arItems(F).filter((x) => x.kind === 'tf').map((x) => x.s)).slice(0, 30), do: forms.flatMap((F) => arItems(F).filter((x) => x.kind === 'do').map((x) => x.s)).slice(0, 30) });
async function arGenerate() {
  const p = prefs();
  if (!aspecOf(p)) { toast('لا يتوفر جدول مواصفات لهذا الصف والفصل بعد'); return; }
  if (!acOk(p)) { const c = acCur(); toast('مجموع الدرجات ' + ARD(c ? acSum(c.m) : 0) + ' وليس ' + ARD(perTot(p)) + ': عدّل درجات المهارات أولاً.', 5000); return; }
  savePrefs();
  await divLoad('a:' + aspecKey(p));
  const ex = arNewExam(p, 'A');
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], arSub(p), ASECS);
  await arRun(ex, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await arGenerateForm(letters[i], true, i);
  FORMS.forEach(arHistPush);
  $('genBtn').disabled = false;
  gvFinish();
}
async function arGenerateForm(letter, auto, gi = 0) {
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter }; await divLoad('a:' + aspecKey(p)); const ex = arNewExam(p, letter);
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], arSub(p), ASECS); }
  await arRun(ex, arAvoid(others), (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { arHistPush(ex); gvFinish(); }
}
async function arRegen(section, idx) {
  // section = 'q{qi}p{pi}' ، idx = رقم الفقرة داخل الجزء (أو null للجزء كله)
  const m = /^q(\d+)p(\d+)$/.exec(section); if (!m) return;
  const pt = EXAM.ar.Q[+m[1]].parts[+m[2]]; const p = EXAM.meta;
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section); rgBusy(host);
  try {
    if (pt.items[0] && pt.items[0].local) { pt.items = pt.items.map((x) => ({ ...x, ...p1Local(x.kind, x.n) })); }
    else if (pt.kind === 'read') {
      const theme = shuffle(AR_THEMES[p.agrade] || ['قيم ومعارف عامة'])[0];
      if (idx == null) { const r = await arCall('arabic_read', pt.items.map(arSpecOut), { theme, nq: pt.items.length, nopts: pt.nopts, avoid: [pt.title] }, p); const d = r.data || {}; pt.title = arT(d.title); pt.paras = (d.paragraphs || []).map(arT).filter(Boolean); pt.items = pt.items.map((s, j) => arNorm((d.mcq || [])[j], s)); }
      else { const r = await arCall('arabic_read', [arSpecOut(pt.items[idx])], { theme, nq: 1, nopts: pt.nopts, passage: [pt.title, ...pt.paras].join('\n'), avoid: [pt.items[idx].stem] }, p); const d = r.data || {}; pt.items[idx] = arNorm((d.mcq || [])[0], pt.items[idx]); }
    } else {
      const which = idx == null ? pt.items.map((_, i) => i) : [idx];
      const rd0 = EXAM.ar.Q.flatMap((qq) => qq.parts.filter((x) => x.kind === 'read'))[0];
      const r = await arCall('arabic', which.map((i) => arPSpecOut(pt.items[i])), { avoid: which.map((i) => pt.items[i].stem || pt.items[i].s || ''), passage: rd0 ? [rd0.title, ...(rd0.paras || [])].join('\n') : '' }, p);
      which.forEach((i, j) => { pt.items[i] = arNorm((r.items || [])[j], pt.items[i]); });
    }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

// ----- التحرير -----
function arEditor() {
  const tg = (it) => `<span class="tag" title="${esc(it.obj)}"><b>${esc(AR_COMP[it.comp])}</b> · ${esc(it.lesson)} · ${AR_LVN[it.lv] || ''}${it.mk > 1 ? ` · ${ARD(it.mk)} درجات` : ''}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>`;
  const ar = (path, val, ph = '') => `<input type="text" dir="rtl" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  const opts = (path, it, uid) => `<div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="${uid}" data-ans="${path}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><span class="muted">${MLET[j]})</span><input type="text" dir="rtl" data-p="${path}.options.${j}" value="${esc(o)}"></label>`).join('')}</div>`;
  let h = ''; const nav = [];
  EXAM.ar.Q.forEach((q, qi) => q.parts.forEach((pt, pi) => {
    const sec = `q${qi}p${pi}`; const base = `ar.Q.${qi}.parts.${pi}`; let s = '';
    if (pt.kind === 'read') s += `<label class="f">عنوان النص${ar(base + '.title', pt.title)}</label><label class="f" style="margin-top:6px">النص (كل فقرة في سطر)<textarea dir="rtl" rows="7" data-apara="${base}">${esc((pt.paras || []).join('\n'))}</textarea></label>`;
    pt.items.forEach((it, i) => {
      const P = `${base}.items.${i}`; let b = '';
      if (it.kind === 'mcq') b = `${ar(P + '.stem', it.stem)}${opts(P, it, sec + 'm' + i)}`;
      else if (it.kind === 'tf') b = `${ar(P + '.s', it.s)}<div class="seg tfseg" data-atf="${P}"><button data-v="1"${it.ans ? ' class="on"' : ''}>✓ صح</button><button data-v="0"${!it.ans ? ' class="on"' : ''}>✗ خطأ</button></div>${it.ans ? '' : `<label class="f" style="margin-top:6px">التصويب (في نموذج الإجابة)${ar(P + '.fix', it.fix)}</label>`}`;
      else if (it.kind === 'do') b = `<label class="f">الجملة${ar(P + '.s', it.s)}</label><label class="f" style="margin-top:4px">المطلوب (بين القوسين)${ar(P + '.ins', it.ins)}</label><label class="f" style="margin-top:4px">الإجابة (نموذج الإجابة)${ar(P + '.answer', it.answer)}</label>`;
      else if (it.kind === 'hand') b = `<label class="f">العبارة${ar(P + '.s', it.s)}</label>`;
      else if (AR_AI_P.has(it.kind) || it.local) { if (i && pt.items.length > 1) return; b = `<div class="msheet" style="border:0;padding:4px">${arPartHTML(pt, true) || ''}</div>`; }
      else if (it.kind === 'dict') b = `<label class="f">نص الإملاء (يُقرأ على الطلاب ويظهر في نموذج الإجابة)<textarea dir="rtl" rows="3" data-p="${P}.text">${esc(it.text)}</textarea></label>`;
      s += `<div class="it${it.warn ? ' warn' : ''}" data-sec="${sec}" data-i="${i}"><div class="it-h">${tg(it)}${rbtn(sec, i)}</div>${b}</div>`;
    });
    const mk = pt.items.reduce((a, x) => a + x.mk, 0);
    h += secCard(sec, `${q.t} — ${q.skill}${q.parts.length > 1 ? ` (${'أبجدهوزحطيك'[pi]})` : ''}`, ARD(mk), s || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
    if (!pi) nav.push(`<button data-go="${sec}">${AR_ORD[qi]}</button>`);
  }));
  $('secNav').innerHTML = nav.join('') + '<button data-go="coverage">جدول المواصفات</button>';
  $('edBody').innerHTML = h;
  arCoverage();
}
document.addEventListener('input', (e) => { const el = e.target; if (!EXAM || !isArF(EXAM) || !el.dataset || !el.dataset.apara) return; setPath(el.dataset.apara + '.paras', el.value.split('\n').map(arT).filter(Boolean)); clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-atf] button'); if (!b || !EXAM || !isArF(EXAM)) return;
  const path = b.closest('[data-atf]').dataset.atf; setPath(path + '.ans', b.dataset.v === '1'); saveDraft(); renderEditor();
});
function arCoverage() {
  const f = EXAM; const spec = aspecOf(f.meta); if (!spec) { $('coverage').innerHTML = ''; return; }
  const act = {}; arItems(f).forEach((it) => { act[it.comp] = (act[it.comp] || 0) + it.mk; const k = it.comp + it.lv; act[k] = (act[k] || 0) + it.mk; });
  const rows = Object.entries(spec.comps).map(([c, v]) => `<tr><td>${esc(AR_COMP[c])}</td><td>${ARD(v.mk)}</td><td><b>${ARD(act[c] || 0)}</b></td><td class="muted">${['k', 'a', 'r'].map((l) => ARD(act[c + l] || 0)).join(' · ')}</td></tr>`).join('');
  $('coverage').innerHTML = `<h3 style="margin:0 0 8px">جدول المواصفات</h3><div class="muted" style="font-size:12px;margin-bottom:8px">${esc(spec.grade)} · الفصل ${f.meta.term === '2' ? 'الثاني' : 'الأول'} · ${esc(AR_MODELS[arModelOf(f.meta)] || '')}</div>
    <table class="cov"><tr><th>المكوّن</th><th>المطلوب</th><th>المحقق</th><th>معرفة · تطبيق · استدلال</th></tr>${rows}<tr><th>المجموع</th><th>${ARD(perTot(f.meta))}</th><th>${ARD(arItems(f).reduce((a, x) => a + x.mk, 0))}</th><th></th></tr></table>
    ${arModelOf(f.meta) === 'B' ? '<div class="muted" style="font-size:12px;margin-top:6px">النموذج الثاني يتبع توزيع الأسئلة في القالب (١٠ + ١٢ + ٦ + ١٠ + ٢)، وتُوزَّع فقراته اللغوية على المكوّنات بنسبة درجاتها في جدول المواصفات.</div>' : ''}`;
}

// ----- الورقة -----
function arHeaderHTML(m, ka) {
  if (arModelOf(m) === 'C') return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverAny() ? coverHTML() : '';
  if (coverAny()) return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverHTML();
  const spec = aspecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const tm = perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : arPrimG(m.agrade) ? 'ساعتان ونصف' : 'ساعتان';
  const Q = (EXAM.ar && EXAM.ar.Q) || [];
  return `${ka ? '<div class="mkey">نموذج الإجابة</div>' : ''}<table class="mh"><tr>
  <td style="width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>${esc(mDir(m))}<br>${hasAr(m.school) ? esc(m.school) : 'مدرسة ..................'}</td>
  <td class="c" style="width:28%"><img src="${LOGO}" alt="" style="height:58px"></td>
  <td style="width:36%">المادة : ${esc(arSubjName(m.agrade))}<br>الصف : ${esc(spec.grade || '')}<br>الزمن : ${esc(tm)}<br>التاريخ : &nbsp;&nbsp; / &nbsp;&nbsp; / ${yr}هـ</td></tr>
  <tr><td colspan="3" class="c">${perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`}</td></tr></table>
    ${perOf(m) ? perStuHTML(m) : `<table class="mh mn"><tr><td style="width:14%">اسم الطالب :</td><td style="width:50%"></td><td style="width:14%">رقم الجلوس :</td><td></td></tr></table>
  <table class="mh ag"><tr><th style="width:6%">س</th><th>${arModelOf(m) === 'A' ? 'المهارة' : 'السؤال'}</th><th style="width:9%">الدرجة</th><th style="width:11%">الدرجة بالأرقام</th><th style="width:17%">الدرجة بالأحرف</th><th style="width:11%">المصحح</th><th style="width:11%">المراجع</th><th style="width:11%">المدقق</th></tr>
  ${Q.map((q, i) => `<tr><td class="c">${ARD(i + 1)}</td><td>${arModelOf(m) === 'A' ? esc(q.skill) : q.t}</td><td class="c">${ARD(q.mk)}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
  <tr><td colspan="2" class="c"><b>المجموع النهائي</b></td><td class="c"><b>${ARD(perTot(m))}</b></td><td></td><td></td><td></td><td></td><td></td></tr></table>`}`;
}
const arOptCell = (it, j, ka) => `<td class="o${ka && it.ans === j ? ' ok' : ''}"><b>${MLET[j]})</b> ${esc(it.options[j] || '')}</td>`;
function arMcqTable(items, n0, ka) {
  return items.map((it, i) => {
    const n = it.options.length; const long = it.options.some((o) => String(o).length > (n === 3 ? 26 : 20));
    const cells = it.options.map((_, j) => arOptCell(it, j, ka));
    const rows = long && n === 4 ? `<tr>${cells[0]}${cells[1]}</tr><tr>${cells[2]}${cells[3]}</tr>` : `<tr>${cells.join('')}</tr>`;
    const pic = it.pic && typeof SC_PIC !== 'undefined' && SC_PIC.img[it.pic] ? `<img class="qpic" src="${scImg(it)}" alt="">` : '';
    return `<table class="mq"><tr><td class="st" colspan="${long && n === 4 ? 2 : n}">${pic}${ARD(n0 + i + 1)}- ${esc(it.stem)}</td></tr>${rows}</table>`;
  }).join('');
}
function arBody(ka) {
  const m = EXAM.meta; let h = arHeaderHTML(m, ka); const C3 = arModelOf(m) === 'C';
  if (C3) h += '<div class="arc3">';
  EXAM.ar.Q.forEach((q, qi) => {
    if (C3 && qi === 1 && !ka) h += '<div class="keypage pgb"></div>';
    h += mQH(`${q.t} : ${q.skill}`, mDeg(q.mk)); let n0 = 0;
    q.parts.forEach((pt, pi) => {
      const L = q.parts.length > 1 && !C3 ? `${'أبجدهوزحطيك'[pi]}) ` : '';
      if (pt.kind === 'read') {
        h += `<div class="ahd">${L}${pt.head}</div><div class="apas">${pt.title ? `<div class="t">${esc(pt.title)}</div>` : ''}${(pt.paras || []).map((x) => `<p>${esc(x)}</p>`).join('')}</div>`;
        h += arMcqTable(pt.items, n0, ka); n0 += pt.items.length;
      } else if (pt.kind === 'mcq') { h += `<div class="ahd">${L}${pt.head}</div>${arMcqTable(pt.items, n0, ka)}`; n0 += pt.items.length; }
      else if (pt.kind === 'tf') h += `<div class="ahd">${L}${pt.head}</div><table class="mtf">${pt.items.map((t, i) => `<tr><td class="n">${ARD(i + 1)}-</td><td>${esc(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${esc(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? '✓' : '✗') : ''}</td></tr>`).join('')}</table>`;
      else if (pt.kind === 'do') h += `<div class="ahd">${L}${pt.head}</div>${pt.items.map((it, i) => `<div class="ado"><div>${ARD(i + 1)}- ${esc(it.s)} <b class="ains">( ${esc(it.ins)} )</b></div>${ka ? `<div class="mka">${esc(it.answer)}</div>` : '<div class="aln"></div>'}</div>`).join('')}`;
      else if (pt.kind === 'dict') h += `<div class="keep"><div class="ahd">${L}${pt.head}</div>${ka ? `<div class="mka adict">${esc(pt.items[0].text)}</div>` : '<div class="aln"></div>'.repeat(5)}</div>`;
      else if (pt.kind === 'hand') h += `<div class="keep"><div class="ahd">${L}${pt.head}</div><div class="ahand">${esc(pt.items[0].s)}</div>${'<div class="aln"></div>'.repeat(3)}</div>`;
      else { const x = arPartHTML(pt, ka); if (x != null) h += `<div class="keep"><div class="ahd">${L}${pt.head}</div>${x}</div>`; }
    });
  });
  h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
  if (C3) h += '</div>';
  if (ka) h += arReference();
  return h;
}
function arReference() {
  const rows = []; let n = 0;
  EXAM.ar.Q.forEach((q, qi) => q.parts.forEach((pt) => pt.items.forEach((it, i) => { n++; rows.push(`<tr><td class="c">س${ARD(qi + 1)} - ${ARD(i + 1)}</td><td>${esc(AR_COMP[it.comp])}</td><td>${esc(it.lesson)}</td><td class="c">${AR_LVN[it.lv] || ''}</td><td class="c">${ARD(it.mk)}</td><td>${esc(it.obj)}</td></tr>`); })));
  return `<div class="mref"><div class="mreft">المرجعية : جدول المواصفات ومصدر كل فقرة</div><table class="mrt"><tr><th>الفقرة</th><th>المكوّن</th><th>الدرس</th><th>المستوى</th><th>الدرجة</th><th>الهدف (من جدول المواصفات)</th></tr>${rows.join('')}</table></div>`;
}
// ===================== لغتي: الأول والثاني والثالث الابتدائي =====================
// الأول: أسئلة بالصور والحروف المدروسة (تولّدها الأداة من معجم كلمات الكتاب) + جمل يكتبها الذكاء الاصطناعي.
// الثاني والثالث: نص وأسئلة فهم + استخراج من النص + مقاطع + أساليب + تصنيف + ترتيب + خط وإملاء.
const P1_LETTERS = ['م', 'ب', 'ل', 'د', 'ن', 'ر', 'ص', 'ف', 'س', 'ق', 'ت', 'ح', 'أ', 'ط', 'ز', 'و', 'ج', 'ش'];
const AR_NONJOIN = new Set(['ا', 'أ', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و', 'ؤ', 'ة']);
// كلمات الصف الأول المصوّرة (كل حروفها مدروسة في الفصل الأول) — [المفتاح، مشكولة، الجنس]
const P1_LEX = [['مسجد', 'مَسْجِدٌ', 'm'], ['حمامة', 'حَمَامَةٌ', 'f'], ['شجرة', 'شَجَرَةٌ', 'f'], ['سلة', 'سَلَّةٌ', 'f'], ['صياد', 'صَيَّادٌ', 'm'], ['بالون', 'بَالُونٌ', 'm'], ['مسطرة', 'مِسْطَرَةٌ', 'f'], ['مبراة', 'مِبْرَاةٌ', 'f'], ['صندوق', 'صُنْدُوقٌ', 'm'], ['إطار', 'إِطَارٌ', 'm'], ['بطة', 'بَطَّةٌ', 'f'], ['تين', 'تِينٌ', 'm'], ['مدرسة', 'مَدْرَسَةٌ', 'f'], ['أرنب', 'أَرْنَبٌ', 'm'], ['ريشة', 'رِيشَةٌ', 'f'], ['دب', 'دُبٌّ', 'm'], ['جرس', 'جَرَسٌ', 'm'], ['حصان', 'حِصَانٌ', 'm'], ['توت', 'تُوتٌ', 'm'], ['زر', 'زِرٌّ', 'm'], ['بنت', 'بِنْتٌ', 'f'], ['أنف', 'أَنْفٌ', 'm'], ['شمس', 'شَمْسٌ', 'f'], ['بحر', 'بَحْرٌ', 'm'], ['جمل', 'جَمَلٌ', 'm'], ['تاج', 'تَاجٌ', 'm'], ['فأر', 'فَأْرٌ', 'm'], ['مطر', 'مَطَرٌ', 'm'], ['بيت', 'بَيْتٌ', 'm'], ['سلحفاة', 'سُلَحْفَاةٌ', 'f'], ['تمساح', 'تِمْسَاحٌ', 'm'], ['طفل', 'طِفْلٌ', 'm'], ['قلم', 'قَلَمٌ', 'm'], ['دفتر', 'دَفْتَرٌ', 'm'], ['قطار', 'قِطَارٌ', 'm'], ['موز', 'مَوْزٌ', 'm'], ['قارب', 'قَارِبٌ', 'm'], ['تمر', 'تَمْرٌ', 'm'], ['نمر', 'نِمْرٌ', 'm'], ['جبل', 'جَبَلٌ', 'm'], ['حديقة', 'حَدِيقَةٌ', 'f'], ['ولد', 'وَلَدٌ', 'm'], ['حليب', 'حَلِيبٌ', 'm'], ['لحم', 'لَحْمٌ', 'm']];
const arDia = /[ً-ْٰ]/;
// تقسيم كلمة مشكولة إلى حروف (كل حرف مع حركاته)
function arUnits(w) { const u = []; for (const ch of String(w || '')) { if (arDia.test(ch) && u.length) u[u.length - 1] += ch; else u.push(ch); } return u; }
const arBase = (u) => u.replace(/[ً-ْٰ]/g, '');
const P1_VOW = { fa: 'َ', da: 'ُ', ka: 'ِ' };
function p1Pick(n, filt) { return shuffle(P1_LEX.filter((x) => arImg(x[0]) && (!filt || filt(x)))).slice(0, n); }
function p1Letter(n, excl) { return shuffle(P1_LETTERS.filter((l) => !(excl || []).includes(l))).slice(0, n); }
// أشكال الحرف: أول الكلمة، وسطها، آخرها متصلاً، آخرها منفصلاً
function arForms(l) { const nj = AR_NONJOIN.has(l); return nj ? [l, 'ـ' + l, 'ـ' + l, l] : [l + 'ـ', 'ـ' + l + 'ـ', 'ـ' + l, l]; }
// ----- بناء الفقرات المحلية للصف الأول -----
function p1Local(kind, n) {
  if (kind === 'lshape') return { letters: p1Letter(n, ['أ', 'ة']) };
  if (kind === 'sl') return { letters: p1Letter(n, ['أ']) };
  if (kind === 'picm') return { words: p1Pick(n).map((x) => x[0]), perm: shuffle([...Array(n).keys()]) };
  if (kind === 'first') return { rows: p1Pick(n).map((x) => { const f = arBase(arUnits(x[1])[0]); const opts = shuffle([f, ...p1Letter(2, [f, 'أ'])]); return { w: x[0], v: x[1], opts, ans: opts.indexOf(f) }; }) };
  if (kind === 'miss') return { rows: p1Pick(n, (x) => arUnits(x[1]).length >= 3).map((x) => { const u = arUnits(x[1]); const ok = u.map((c, i) => i).filter((i) => i < u.length - 1 && !/[اوية]/.test(arBase(u[i])) && P1_LETTERS.includes(arBase(u[i]))); const i = ok.length ? shuffle(ok)[0] : 0; return { w: x[0], v: x[1], i, letter: arBase(u[i]) }; }) };
  if (kind === 'common') { const out = []; const used = new Set(); for (const l of shuffle(P1_LETTERS.filter((x) => x !== 'أ'))) { if (out.length >= n) break; const ws = shuffle(P1_LEX.filter((x) => arUnits(x[1]).some((u) => arBase(u) === l) && !used.has(x[0]))).slice(0, 3); if (ws.length < 3) continue; ws.forEach((x) => used.add(x[0])); out.push({ letter: l, words: ws.map((x) => x[1]) }); } return { rows: out }; }
  if (kind === 'arrl') return { rows: p1Pick(n, (x) => { const k = arUnits(x[1]).filter((u) => !/ٌ|ٍ|ً/.test(u) || true).length; return k >= 3 && k <= 5; }).map((x) => { const u = arUnits(x[1].replace(/[ًٌٍ]/g, '')).map(arBase); let sh = shuffle(u); for (let t = 0; t < 6 && sh.join('') === u.join(''); t++) sh = shuffle(u); return { w: x[0], v: x[1], letters: sh, answer: x[1].replace(/[ًٌٍ]/g, '') }; }) };
  if (kind === 'dem') {
    const rows = [];
    const objs = p1Pick(Math.max(2, n - 2), (x) => !['ولد', 'بنت', 'أسرة', 'طفل'].includes(x[0]));
    objs.forEach((x) => rows.push({ w: x[0], s: `...... ${x[1]}`, opts: ['هَذَا', 'هَذِهِ'], ans: x[2] === 'f' ? 1 : 0 }));
    if (n > rows.length) rows.push({ w: 'ولد', s: '...... يَلْعَبُ فِي الْحَدِيقَةِ', opts: ['هُوَ', 'هِيَ'], ans: 0 });
    if (n > rows.length) rows.push({ w: 'بنت', s: '...... تَرْسُمُ وَرْدَةً', opts: ['هُوَ', 'هِيَ'], ans: 1 });
    return { rows: shuffle(rows).slice(0, n) };
  }
  if (kind === 'p1dict') { const ls = p1Letter(5, ['أ']); const vv = ['fa', 'da', 'ka']; return { short: ls.map((l, i) => l + P1_VOW[vv[i % 3]]), long: p1Letter(5, ['أ', 'و']).map((l, i) => [l + 'َ' + 'ا', l + 'ُ' + 'و', l + 'ِ' + 'ي'][i % 3]), words: p1Pick(5).map((x) => x[1].replace(/[ًٌٍ]/g, '')) }; }
  return {};
}
// ----- مخطط الصفوف الأولية -----
function arPlanP(p) {
  const spec = aspecOf(p); if (!spec) return null;
  const pick = arPicker(spec); const g = p.agrade; const model = arModelOf(p);
  const T = (comp, kind, mk, extra) => ({ ...pick(comp, null), kind, mk, ...(extra || {}) });
  const L = (comp, kind, n, mk, head) => ({ kind, head, items: [{ ...T(comp, kind, mk), local: 1, n, ...p1Local(kind, n) }] });
  const A = (comp, kind, n, head, extra) => ({ kind, head, items: Array.from({ length: n }, () => T(comp, kind, 1, extra)) });
  const G = (comp, kind, mk, head, extra) => ({ kind, head, items: [T(comp, kind, mk, extra)] });
  const R = (n, nopts) => ({ kind: 'read', head: 'اقرأ النص الآتي ثم أجب عن الأسئلة التي تليه:', nopts, items: Array.from({ length: n }, () => ({ ...pick('read', null), kind: 'mcq', mk: 1, nopts })) });
  const Q = []; const q = (skill, parts) => Q.push({ skill, mk: parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0), parts });
  const STY1 = ['جُمْلَةٌ اسْمِيَّةٌ', 'جُمْلَةٌ فِعْلِيَّةٌ', 'أُسْلُوبُ نَفْيٍ', 'أُسْلُوبُ نَهْيٍ'];
  const STY2 = ['أُسْلُوبُ نَهْيٍ', 'أُسْلُوبُ اسْتِفْهَامٍ', 'أُسْلُوبُ دُعَاءٍ', 'أُسْلُوبُ تَأْكِيدٍ'];
  const EXT2 = ['الْمَدُّ بِالْأَلِفِ', 'التَّنْوِينُ بِالْكَسْرِ', 'الْمَدُّ بِالْيَاءِ', 'الشَّدَّةُ بِالْفَتْحِ', 'فِعْلٌ', 'ال الْقَمَرِيَّةُ'];
  const EXT2B = ['مَدٌّ بِالْأَلِفِ', 'تَنْوِينٌ بِالْفَتْحِ', 'مَدٌّ بِالْيَاءِ', 'كَلِمَةٌ مُشَدَّدَةٌ', 'فِعْلٌ', 'ال الْقَمَرِيَّةُ', 'هَاءٌ آخِرَ الْكَلِمَةِ', 'مَدٌّ بِالْوَاوِ', 'تَنْوِينُ كَسْرٍ', 'مَقْطَعٌ سَاكِنٌ'];
  const CL3 = ['تَاءٌ مَرْبُوطَةٌ', 'تَنْوِينُ فَتْحٍ', 'مَدٌّ بِالْوَاوِ', 'ال شَمْسِيَّةٌ', 'أَلِفٌ مَقْصُورَةٌ', 'تَاءٌ مَفْتُوحَةٌ'];
  if (g === 'p1') {
    if (model === 'T') {
      q('القراءة والكتابة', [L('read', 'first', 4, 2, 'أَضَعُ دَائِرَةً عَلَى الْحَرْفِ الْأَوَّلِ مِنَ الْكَلِمَةِ:'), L('read', 'picm', 4, 2, 'أَصِلُ بَيْنَ الصُّورَةِ وَالْكَلِمَةِ الْمُنَاسِبَةِ:'), L('read', 'sl', 4, 4, 'أَكْتُبُ الْحُرُوفَ بِأَصْوَاتِهَا الْقَصِيرَةِ وَالطَّوِيلَةِ:'), L('read', 'common', 2, 2, 'أُلَاحِظُ الْحَرْفَ الْمُشْتَرَكَ بَيْنَ الْكَلِمَاتِ وَأَكْتُبُهُ:'), L('write', 'miss', 4, 2, 'أَكْتُبُ الْحَرْفَ النَّاقِصَ فِي الْكَلِمَةِ:'), L('write', 'miss', 4, 2, 'أُلَاحِظُ الْكَلِمَةَ ثُمَّ أَخْتَارُ الْحَرْفَ الْمُنَاسِبَ وَأَكْتُبُهُ:'), L('write', 'arrl', 2, 2, 'أُرَتِّبُ الْحُرُوفَ لِأُكَوِّنَ كَلِمَةً:'), A('struct', 'arrw', 1, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:', { letters: P1_LETTERS }), A('read', 'syl', 3, 'أُحَلِّلُ الْكَلِمَاتِ إِلَى مَقَاطِعَ وَأَصْوَاتٍ:', { letters: P1_LETTERS })]);
      q('التراكيب والخط والإملاء', [L('struct', 'dem', 5, 5, 'أَكْتُبُ الضَّمِيرَ أَوِ اسْمَ الْإِشَارَةِ الْمُنَاسِبَ:'), G('write', 'hand', 5, 'أَنْسَخُ الْكَلِمَاتِ وَالْجُمْلَةَ بِخَطٍّ جَمِيلٍ:', { letters: P1_LETTERS }), L('write', 'p1dict', 5, 10, 'إِمْلَاءٌ اخْتِبَارِيٌّ:')]);
    } else {
      q('القراءة', [L('read', 'lshape', 2, 2, 'أَكْتُبُ الْحَرْفَ بِالرَّسْمِ الصَّحِيحِ وَبِأَشْكَالِهِ الْمُخْتَلِفَةِ:'), L('read', 'first', 4, 2, 'أَضَعُ دَائِرَةً عَلَى الْحَرْفِ الْأَوَّلِ مِنَ الْكَلِمَةِ:'), L('read', 'picm', 5, 2, 'أَصِلُ الْكَلِمَةَ بِالصُّورَةِ الْمُنَاسِبَةِ:'), L('read', 'sl', 2, 2, 'أَكْتُبُ الْحَرْفَ بِالصَّوْتِ الْقَصِيرِ أَوْ بِالصَّوْتِ الطَّوِيلِ:'), L('read', 'common', 2, 2, 'أَضَعُ دَائِرَةً حَوْلَ الْحَرْفِ الْمُشْتَرَكِ فِي كُلِّ كَلِمَةٍ:'), L('write', 'miss', 4, 2, 'أُكْمِلُ الْحَرْفَ النَّاقِصَ فِي الْكَلِمَاتِ:'), L('write', 'arrl', 2, 2, 'أُرَتِّبُ الْحُرُوفَ لِأُكَوِّنَ كَلِمَةً ثُمَّ أَكْتُبُهَا:'), A('struct', 'arrw', 2, 'أُعِيدُ تَرْتِيبَ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:', { letters: P1_LETTERS }), A('read', 'syl', 4, 'أُحَلِّلُ الْكَلِمَاتِ إِلَى مَقَاطِعَ ثُمَّ أَكْتُبُهَا:', { letters: P1_LETTERS })]);
      q('التراكيب والخط والإملاء', [L('struct', 'dem', 2, 2, 'أُكْمِلُ الْفَرَاغَ بِالْكَلِمَةِ الْمُنَاسِبَةِ:'), G('struct', 'sty', 3, 'أَصِلُ الْجُمَلَ بِمَا يُنَاسِبُهَا:', { cats: STY1.slice(0, 3), letters: P1_LETTERS }), G('write', 'hand', 5, 'أَرْسُمُ بِخَطٍّ جَمِيلٍ:', { letters: P1_LETTERS }), L('write', 'p1dict', 5, 10, 'إِمْلَاءٌ:')]);
    }
  } else if (g === 'p2') {
    if (model === 'T') {
      q('القراءة والفهم', [R(4, 3), G('read', 'ext', 5, 'أَسْتَخْرِجُ مِنَ النَّصِّ كَلِمَاتٍ تَحْتَوِي عَلَى مَا يَلِي:', { cats: EXT2B }), A('read', 'mcq', 2, 'أَخْتَارُ الْمَعْنَى أَوِ الضِّدَّ الصَّحِيحَ:', { nopts: 2 }), G('read', 'seq', 2, 'أُرَتِّبُ الْجُمَلَ التَّالِيَةَ بِوَضْعِ الرَّقْمِ أَمَامَهَا:')]);
      q('التراكيب اللغوية', [G('struct', 'sty', 4, 'أَصِلُ الْجُمَلَ التَّالِيَةَ بِمَا يُنَاسِبُهَا:', { cats: STY2 }), G('struct', 'cl', 6, 'أُصَنِّفُ الْكَلِمَاتِ الْآتِيَةَ:', { cats: ['مُفْرَدٌ', 'مُثَنًّى', 'جَمْعٌ'] }), A('struct', 'fc', 3, 'أُكْمِلُ الْفَرَاغَ بِاخْتِيَارِ الْإِجَابَةِ الصَّحِيحَةِ:')]);
      q('الكتابة والخط والإملاء', [A('write', 'syl', 2, 'أُحَلِّلُ الْكَلِمَاتِ الْآتِيَةَ إِلَى مَقَاطِعَ ثُمَّ أَكْتُبُهَا:'), A('write', 'arrw', 3, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً ثُمَّ أَكْتُبُهَا:'), G('write', 'hand', 3, 'أَكْتُبُ بِخَطٍّ جَمِيلٍ مَعَ مُرَاعَاةِ قَوَاعِدِ خَطِّ النَّسْخِ:'), G('dict', 'dict', 6, 'أَكْتُبُ مَا يُمْلَى عَلَيَّ:')]);
    } else {
      q('القراءة والفهم', [R(7, 3), G('read', 'ext', 4, 'أَسْتَخْرِجُ مِنَ النَّصِّ كَلِمَاتٍ تَحْتَوِي عَلَى مَا يَلِي:', { cats: EXT2.slice(0, 4) }), G('read', 'seq', 2, 'أُرَتِّبُ الْجُمَلَ التَّالِيَةَ بِوَضْعِ الرَّقْمِ أَمَامَهَا:')]);
      q('التراكيب اللغوية', [A('struct', 'fc', 3, 'أُكْمِلُ الْفَرَاغَ بِاخْتِيَارِ الْإِجَابَةِ الصَّحِيحَةِ:'), G('struct', 'sty', 4, 'أَصِلُ الْجُمَلَ بِمَا يُنَاسِبُهَا:', { cats: STY2 }), G('struct', 'cl', 6, 'أُصَنِّفُ الْكَلِمَاتِ الْآتِيَةَ:', { cats: ['مُفْرَدٌ', 'مُثَنًّى', 'جَمْعٌ'] })]);
      q('الكتابة', [A('write', 'syl', 2, 'أُحَلِّلُ الْكَلِمَاتِ الْآتِيَةَ إِلَى مَقَاطِعَ ثُمَّ أَكْتُبُهَا:'), A('write', 'arrw', 3, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً ثُمَّ أَكْتُبُهَا:'), G('write', 'hand', 3, 'أَرْسُمُ بِخَطٍّ جَمِيلٍ:'), G('write', 'dict', 6, 'إِمْلَاءٌ:')]);
    }
  } else if (g === 'p3') {
    if (model === 'T') {
      q('الفهم والاستيعاب', [R(13, 3)]);
      q('التراكيب اللغوية', [G('write', 'ext', 6, 'أَسْتَخْرِجُ مِنَ الْفِقْرَةِ السَّابِقَةِ:', { cats: ['كَلِمَةٌ بِهَا تَاءٌ مَرْبُوطَةٌ', 'كَلِمَةٌ بِهَا مَدٌّ بِالْيَاءِ', 'كَلِمَةٌ بِهَا لَامٌ قَمَرِيَّةٌ', 'كَلِمَةٌ بِهَا مَدٌّ بِالْوَاوِ', 'كَلِمَةٌ بِهَا مَدٌّ بِالْأَلِفِ', 'كَلِمَةٌ بِهَا حَرْفٌ مُضَعَّفٌ'], own: 1 }), A('struct', 'mcq', 7, 'أَخْتَارُ الْإِجَابَةَ الصَّحِيحَةَ:', { nopts: 3 })]);
      q('التعبير الكتابي', [A('struct', 'arrw', 2, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:'), A('struct', 'do', 3, 'أُكْمِلُ كُلَّ جُمْلَةٍ بِكَلِمَةٍ مُنَاسِبَةٍ حَسَبَ الْمَطْلُوبِ:')]);
      q('الإملاء', [G('dict', 'dict', 6, 'أَكْتُبُ مَا يُمْلَى عَلَيَّ:')]);
      q('الخط', [G('hand', 'hand', 3, 'أَكْتُبُ مَا يَلِي بِخَطٍّ جَمِيلٍ مُرَاعِيًا قَوَاعِدَ الْخَطِّ:')]);
    } else {
      q('الفهم القرائي', [R(13, 4)]);
      q('التراكيب اللغوية', [A('struct', 'do', 2, 'أُجِيبُ حَسَبَ الْمَطْلُوبِ بَيْنَ الْقَوْسَيْنِ:'), G('write', 'cl', 6, 'أُصَنِّفُ الْكَلِمَاتِ التَّالِيَةَ حَسَبَ نَوْعِهَا فِي الْجَدْوَلِ:', { cats: CL3 }), A('struct', 'fc', 5, 'أَخْتَارُ الْإِجَابَةَ الصَّحِيحَةَ مِمَّا بَيْنَ الْقَوْسَيْنِ:')]);
      q('التعبير الكتابي', [A('struct', 'arrw', 2, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:'), A('struct', 'do', 3, 'أُكْمِلُ كُلَّ جُمْلَةٍ بِكَلِمَةٍ مُنَاسِبَةٍ حَسَبَ الْمَطْلُوبِ:')]);
      q('الإملاء والخط', [G('dict', 'dict', 6, 'أَكْتُبُ مَا يُمْلَى عَلَيَّ:'), G('hand', 'hand', 3, 'أَكْتُبُ الْعِبَارَةَ التَّالِيَةَ بِخَطٍّ جَمِيلٍ:')]);
    }
  }
  Q.forEach((qq, qi) => { qq.t = `السؤال ${AR_ORD[qi]}`; qq.parts.forEach((pt) => pt.items.forEach((it) => { it.q = qi; })); });
  return Q;
}
// ----- تطبيع فقرات الأنواع الجديدة -----
function arNormP(r, spec) {
  r = r || {}; const base = { ...spec, warn: false, why: '' };
  if (spec.kind === 'syl') { const syl = (Array.isArray(r.syl) ? r.syl : String(r.syl || '').split(/[-–،,\s]+/)).map(arT).filter(Boolean); return { ...base, word: arT(r.word), syl, warn: !r.word || syl.length < 2 }; }
  if (spec.kind === 'arrw') { const s = arT(r.s).replace(/[.!؟?]+$/, ''); const w = s.split(' ').filter(Boolean); let sh = shuffle(w); for (let t = 0; t < 6 && sh.join(' ') === w.join(' '); t++) sh = shuffle(w); return { ...base, answer: s + '.', words: sh, warn: w.length < 3 }; }
  if (spec.kind === 'fc') { const opts = (Array.isArray(r.options) ? r.options : []).map(arT).filter(Boolean).slice(0, 3); const ans = opts.indexOf(arT(r.answer)); return { ...base, stem: arT(r.q || r.stem), options: opts, ans: Math.max(0, ans), warn: ans < 0 || !/_{2,}|\.{4,}|…/.test(String(r.q || '')) }; }
  if (spec.kind === 'qa') return { ...base, qq: arT(r.q), answer: arT(r.answer), warn: !r.q };
  if (spec.kind === 'ext') { const ans = (Array.isArray(r.answers) ? r.answers : []).map(arT); return { ...base, s: arT(r.s), answers: spec.cats.map((_, i) => ans[i] || ''), warn: ans.filter(Boolean).length < spec.cats.length - 1 }; }
  if (spec.kind === 'seq') { const ss = (Array.isArray(r.sents) ? r.sents : []).map(arT).filter(Boolean).slice(0, Math.max(2, spec.mk)); let perm = shuffle([...ss.keys()]); for (let t = 0; t < 6 && perm.every((x, i) => x === i); t++) perm = shuffle([...ss.keys()]); return { ...base, sents: ss, perm, warn: ss.length < 2 }; }
  if (spec.kind === 'sty') { const rows = (Array.isArray(r.rows) ? r.rows : []).map((x) => ({ s: arT(x && x.s), style: arT(x && x.style) })).filter((x) => x.s).slice(0, spec.mk); return { ...base, rows, perm: shuffle([...spec.cats.keys()]), warn: rows.length < spec.mk }; }
  if (spec.kind === 'cl') { const words = (Array.isArray(r.words) ? r.words : []).map((x) => ({ w: arT(x && x.w), cat: arT(x && x.cat) })).filter((x) => x.w).slice(0, spec.mk); return { ...base, words: shuffle(words), warn: words.length < spec.mk }; }
  return null;
}
const AR_AI_P = new Set(['syl', 'arrw', 'fc', 'qa', 'ext', 'seq', 'sty', 'cl']);
const arPSpecOut = (it) => ({ ...arSpecOut(it), cats: it.cats || [], n: it.n || 0, letters: it.letters || [], own: it.own ? 1 : 0 });
// ----- عرض الأنواع الجديدة في الورقة -----
const arPImg = (w, h = 70) => { const src = arImg(w); return src ? `<img src="${src}" alt="" style="max-height:${h}px;max-width:100%">` : '<span class="apnoimg"></span>'; };
const arDots = '<span class="adt">..........</span>';
function arPartHTML(pt, ka) {
  const it = pt.items[0]; const K = (t) => `<span class="mka">${t}</span>`;
  switch (pt.kind) {
    case 'lshape': return `<table class="atb"><tr><th>الْحَرْفُ</th><th>فِي بِدَايَةِ الْكَلِمَةِ</th><th>فِي وَسَطِ الْكَلِمَةِ</th><th>فِي آخِرِ الْكَلِمَةِ (مُتَّصِلٌ)</th><th>فِي آخِرِ الْكَلِمَةِ (مُنْفَصِلٌ)</th></tr>${it.letters.map((l) => `<tr><td class="big">${l}</td>${arForms(l).map((f) => `<td>${ka ? K(f) : arDots}</td>`).join('')}</tr>`).join('')}</table>`;
    case 'sl': return `<table class="atb"><tr><th rowspan="2">الْحَرْفُ</th><th colspan="3">الصَّوْتُ الْقَصِيرُ</th><th colspan="3">الصَّوْتُ الطَّوِيلُ</th></tr><tr><th>َ</th><th>ُ</th><th>ِ</th><th>ا</th><th>و</th><th>ي</th></tr>${it.letters.map((l) => `<tr><td class="big">${l}</td>${[l + 'َ', l + 'ُ', l + 'ِ', l + 'َا', l + 'ُو', l + 'ِي'].map((f) => `<td class="big">${ka ? K(f) : arDots}</td>`).join('')}</tr>`).join('')}</table>`;
    case 'picm': return `<table class="atb pic"><tr>${it.words.map((w, i) => `<td>${arPImg(w)}<div class="n">${ARD(i + 1)}</div></td>`).join('')}</tr><tr>${it.perm.map((k) => `<td class="big">${esc((P1_LEX.find((x) => x[0] === it.words[k]) || [0, it.words[k]])[1])}<div>( ${ka ? K(ARD(k + 1)) : '&nbsp;&nbsp;&nbsp;'} )</div></td>`).join('')}</tr></table>`;
    case 'first': return `<table class="atb pic"><tr>${it.rows.map((r) => `<td>${arPImg(r.w, 60)}<div class="big">${esc(r.v)}</div><div class="opts3">${r.opts.map((o, j) => `<span class="${ka && j === r.ans ? 'circ' : ''}">${o}</span>`).join(' - ')}</div></td>`).join('')}</tr></table>`;
    case 'miss': { const box = shuffle(it.rows.map((r) => r.letter)).join(' - '); return `<div class="abox">${box}</div><table class="atb pic"><tr>${it.rows.map((r) => `<td>${arPImg(r.w, 60)}<div class="big">${arUnits(r.v).map((u, i) => (i === r.i ? (ka ? K(u) : '....') : u)).join('')}</div></td>`).join('')}</tr></table>`; }
    case 'common': return `<table class="atb">${it.rows.map((r) => `<tr>${r.words.map((w) => `<td class="big">${esc(w)}</td>`).join('')}<td class="big">${ka ? K(r.letter) : arDots}</td></tr>`).join('')}</table>`;
    case 'arrl': return `<table class="atb">${it.rows.map((r) => `<tr><td class="big">${r.letters.join(' - ')}</td><td class="big">${ka ? K(esc(r.answer)) : arDots + arDots}</td></tr>`).join('')}</table>`;
    case 'dem': return `<table class="atb pic"><tr>${it.rows.map((r) => `<td>${arPImg(r.w, 60)}<div class="abox sm">${r.opts.join(' - ')}</div><div class="big">${ka ? esc(r.s).replace('......', K(r.opts[r.ans])) : esc(r.s)}</div></td>`).join('')}</tr></table>`;
    case 'p1dict': return `<table class="atb"><tr><th>أَصْوَاتٌ قَصِيرَةٌ</th>${it.short.map((x) => `<td class="big">${ka ? K(x) : ''}</td>`).join('')}</tr><tr><th>أَصْوَاتٌ طَوِيلَةٌ</th>${it.long.map((x) => `<td class="big">${ka ? K(x) : ''}</td>`).join('')}</tr><tr><th>كَلِمَاتٌ</th>${it.words.map((x) => `<td class="big">${ka ? K(esc(x)) : ''}</td>`).join('')}</tr></table>${ka ? '<div class="muted" style="font-size:10pt">يُملي المعلم ما بالأحمر.</div>' : ''}`;
    case 'syl': return `<table class="atb"><tr><th>الْكَلِمَةُ</th><th colspan="4">التَّحْلِيلُ</th><th>التَّرْكِيبُ</th></tr>${pt.items.map((x) => `<tr><td class="big">${esc(x.word)}</td>${[0, 1, 2, 3].map((j) => `<td>${ka ? K(esc(x.syl[j] || '')) : (j < Math.max(2, x.syl.length) ? arDots : '')}</td>`).join('')}<td>${ka ? K(esc(x.word)) : arDots}</td></tr>`).join('')}</table>`;
    case 'arrw': return pt.items.map((x, i) => `<div class="ado"><div>${ARD(i + 1)}- <b>${x.words.map(esc).join(' - ')}</b></div>${ka ? `<div class="mka">${esc(x.answer)}</div>` : '<div class="aln"></div>'}</div>`).join('');
    case 'fc': return pt.items.map((x, i) => `<div class="ado">${ARD(i + 1)}- ${(ka ? esc(x.stem).replace(/_{2,}|\.{4,}|…+/, K(esc(x.options[x.ans] || ''))) : esc(x.stem).replace(/_{2,}|\.{4,}|…+/, '..................'))} &nbsp; <b>( ${x.options.map(esc).join(' - ')} )</b></div>`).join('');
    case 'qa': return pt.items.map((x, i) => `<div class="ado">${ARD(i + 1)}- ${esc(x.qq)}${ka ? `<div class="mka">${esc(x.answer)}</div>` : '<div class="aln"></div>'}</div>`).join('');
    case 'ext': return `${it.s ? `<div class="apas sm">${esc(it.s)}</div>` : ''}<table class="atb"><tr>${it.cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${it.answers.map((a) => `<td>${ka ? K(esc(a)) : arDots}</td>`).join('')}</tr></table>`;
    case 'seq': return `<table class="atb">${it.perm.map((k) => `<tr><td style="width:12%">${ka ? K(ARD(k + 1)) : ''}</td><td>${esc(it.sents[k])}</td></tr>`).join('')}</table>`;
    case 'sty': return `<table class="atb">${it.rows.map((r, i) => `<tr><td>${ARD(i + 1)}- ${esc(r.s)}</td><td style="width:14%">${ka ? K(ARD(it.cats.indexOf(r.style) + 1 || 0)) : ''}</td><td>${ARD(i + 1) && ''}${(() => { const c = it.cats[it.perm[i]]; return c ? `(${ARD(it.perm[i] + 1)}) ${c}` : ''; })()}</td></tr>`).join('')}</table>`;
    case 'cl': return `<div class="abox">${it.words.map((x) => esc(x.w)).join(' - ')}</div><table class="atb"><tr>${it.cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${it.cats.map((c) => `<td>${ka ? K(it.words.filter((x) => x.cat === c).map((x) => esc(x.w)).join('، ')) : arDots + '<br>' + arDots}</td>`).join('')}</tr></table>`;
  }
  return null;
}
const AR_P_CSS = `
.msheet table.atb{margin:4px 0 8px}.msheet table.atb th{background:#eee;font-size:11pt;text-align:center}.msheet table.atb td{text-align:center;font-size:12.5pt;height:34px}
.msheet table.atb td.big,.msheet table.atb .big{font-size:16pt}
.msheet table.atb.pic td{vertical-align:bottom;padding:6px 4px}.msheet table.atb.pic img{display:block;margin:0 auto 4px}
.msheet .apnoimg{display:inline-block;width:60px;height:56px;border:1px dashed #999}
.msheet .abox{border:1.5px solid #000;border-radius:8px;display:table;margin:4px auto 6px;padding:3px 16px;font-size:14pt;font-weight:700}.msheet .abox.sm{font-size:12pt;padding:1px 10px;margin:2px auto}
.msheet .opts3{font-size:15pt;margin-top:2px}.msheet .opts3 .circ{border:2px solid #c00000;border-radius:50%;padding:0 6px}
.msheet .adt{color:#444}.msheet .apas.sm{font-size:12.5pt}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + AR_P_CSS + '</style>');
// ----- Word للأنواع الجديدة -----
function arPartDocx(D, pt, ka, h) {
  const { T, P, C, Tb, R, W } = h; const it = pt.items[0]; const CEN = D.AlignmentType.CENTER;
  const cell = (t, o = {}) => C(P([T(String(t ?? ''), { red: o.red, b: o.b, size: o.size || 26 })], { align: CEN, after: 0 }), { fill: o.fill });
  const img = (w, sz = 70) => { const src = arImg(w); return src ? C([docxImg(D, src, sz, sz), P('', { after: 0 })]) : cell(''); };
  const blank = (x) => (ka ? cell(x, { red: true }) : cell('..........'));
  const eq = (n) => Array(n).fill(Math.floor(W / n));
  switch (pt.kind) {
    case 'lshape': return [Tb(eq(5), [R(['الحرف', 'بداية الكلمة', 'وسط الكلمة', 'آخرها متصلاً', 'آخرها منفصلاً'].map((x) => cell(x, { b: true, fill: 'EEEEEE', size: 20 }))), ...it.letters.map((l) => R([cell(l, { b: true, size: 34 }), ...arForms(l).map((f) => blank(f))], { h: 520 }))])];
    case 'sl': return [Tb(eq(7), [R(['الحرف', 'فتحة', 'ضمة', 'كسرة', 'مد بالألف', 'مد بالواو', 'مد بالياء'].map((x) => cell(x, { b: true, fill: 'EEEEEE', size: 20 }))), ...it.letters.map((l) => R([cell(l, { b: true, size: 34 }), ...[l + 'َ', l + 'ُ', l + 'ِ', l + 'َا', l + 'ُو', l + 'ِي'].map((f) => blank(f))], { h: 520 }))])];
    case 'picm': return [Tb(eq(it.words.length), [R(it.words.map((w, i) => C([docxImg(D, arImg(w), 70, 70), P([T(ARD(i + 1), { b: true })], { align: CEN, after: 0 })]))), R(it.perm.map((k) => cell(((P1_LEX.find((x) => x[0] === it.words[k]) || [0, it.words[k]])[1]) + (ka ? `  (${ARD(k + 1)})` : '  (     )'), { red: ka, size: 28 })))])];
    case 'first': return [Tb(eq(it.rows.length), [R(it.rows.map((r) => C([docxImg(D, arImg(r.w), 60, 60), P([T(r.v, { b: true, size: 30 })], { align: CEN, after: 0 }), P(r.opts.map((o, j) => T((j ? ' - ' : '') + o, { red: ka && j === r.ans, b: true, size: 30 })), { align: CEN, after: 0 })])))])];
    case 'miss': return [P([T(shuffle(it.rows.map((r) => r.letter)).join(' - '), { b: true, size: 30 })], { align: CEN, after: 60 }), Tb(eq(it.rows.length), [R(it.rows.map((r) => C([docxImg(D, arImg(r.w), 60, 60), P(arUnits(r.v).map((u, i) => (i === r.i ? T(ka ? u : '....', { red: ka, b: true, size: 32 }) : T(u, { b: true, size: 32 }))), { align: CEN, after: 0 })])))])];
    case 'common': return [Tb(eq(4), it.rows.map((r) => R([...r.words.map((w) => cell(w, { size: 30 })), blank(r.letter)], { h: 480 })))];
    case 'arrl': return [Tb([W / 2, W / 2], it.rows.map((r) => R([cell(r.letters.join(' - '), { size: 30 }), blank(r.answer)], { h: 480 })))];
    case 'dem': return [Tb(eq(it.rows.length), [R(it.rows.map((r) => C([docxImg(D, arImg(r.w), 60, 60), P([T(r.opts.join(' - '), { b: true })], { align: CEN, after: 0 }), P([T(ka ? r.s.replace('......', r.opts[r.ans]) : r.s, { red: ka, size: 28 })], { align: CEN, after: 0 })])))])];
    case 'p1dict': return [Tb(eq(6), [['أصوات قصيرة', it.short], ['أصوات طويلة', it.long], ['كلمات', it.words]].map(([t, a]) => R([cell(t, { b: true, fill: 'EEEEEE', size: 20 }), ...a.map((x) => (ka ? cell(x, { red: true, size: 28 }) : cell('')))], { h: 560 })))];
    case 'syl': return [Tb(eq(6), [R(['الكلمة', 'التحليل', '', '', '', 'التركيب'].map((x) => cell(x, { b: true, fill: 'EEEEEE', size: 20 }))), ...pt.items.map((x) => R([cell(x.word, { b: true, size: 30 }), ...[0, 1, 2, 3].map((j) => (ka ? cell(x.syl[j] || '', { red: true }) : cell(j < Math.max(2, x.syl.length) ? '..........' : ''))), blank(x.word)], { h: 480 }))])];
    case 'arrw': return pt.items.flatMap((x, i) => [P([T(`${ARD(i + 1)}- ${x.words.join(' - ')}`, { b: true })], { keep: true, after: 40 }), ka ? P([T(x.answer, { red: true, b: true })], { after: 100 }) : P(''.padEnd(110, '.'), { after: 140 })]);
    case 'fc': return pt.items.map((x, i) => { const parts = String(x.stem || '').split(/_{2,}|\.{4,}|…+/); return P([T(`${ARD(i + 1)}- ${parts[0] || ''}`), T(ka ? (x.options[x.ans] || '') : '..................', { red: ka, b: ka }), T(parts.slice(1).join('') + '   '), T(`( ${x.options.join(' - ')} )`, { b: true })], { after: 80 }); });
    case 'qa': return pt.items.flatMap((x, i) => [P([T(`${ARD(i + 1)}- ${x.qq}`)], { keep: true, after: 40 }), ka ? P([T(x.answer, { red: true, b: true })], { after: 100 }) : P(''.padEnd(110, '.'), { after: 140 })]);
    case 'ext': return [...(it.s ? [P([T(it.s, { b: true })], { align: CEN, after: 60 })] : []), Tb(eq(it.cats.length), [R(it.cats.map((c) => cell(c, { b: true, fill: 'EEEEEE', size: 18 }))), R(it.answers.map((a) => blank(a)), { h: 500 })])];
    case 'seq': return [Tb([1200, W - 1200], it.perm.map((k) => R([ka ? cell(ARD(k + 1), { red: true }) : cell(''), C(P([T(it.sents[k])], { after: 0 }))], { h: 460 })))];
    case 'sty': return [Tb([W * 0.5, W * 0.14, W * 0.36].map(Math.floor), it.rows.map((r, i) => R([C(P([T(`${ARD(i + 1)}- ${r.s}`)], { after: 0 })), ka ? cell(ARD(it.cats.indexOf(r.style) + 1), { red: true }) : cell(''), cell(it.cats[it.perm[i]] ? `(${ARD(it.perm[i] + 1)}) ${it.cats[it.perm[i]]}` : '', { size: 22 })], { h: 460 })))];
    case 'cl': return [P([T(it.words.map((x) => x.w).join(' - '), { b: true })], { align: CEN, after: 60 }), Tb(eq(it.cats.length), [R(it.cats.map((c) => cell(c, { b: true, fill: 'EEEEEE', size: 20 }))), R(it.cats.map((c) => (ka ? cell(it.words.filter((x) => x.cat === c).map((x) => x.w).join('، '), { red: true }) : cell('..........'))), { h: 700 })])];
  }
  return null;
}

const AR_SHEET_CSS = `
.msheet table.ag{margin-top:8px}.msheet table.ag th,.msheet table.ag td{font-size:11pt;height:26px;text-align:right}.msheet table.ag th{background:#eee;text-align:center}
.msheet .ahd{font-weight:700;margin:8px 0 6px}
.msheet .arc3{font-size:12.5px}.msheet .arc3 .mqh{margin:8px 0 4px}.msheet .arc3 .ahd{margin:5px 0 4px}.msheet .arc3 .apas{line-height:1.7;padding:6px 10px;margin-bottom:6px}.msheet .arc3 table.mq td.st{padding:3px 8px}.msheet .arc3 table.mq td.o{padding:2px 8px}.msheet .arc3 .mtf td{padding-top:5px;padding-bottom:5px}
.msheet .apas{border:1.5px solid #000;padding:8px 12px;margin:0 0 8px;line-height:1.85;text-align:justify}.msheet .apas .t{text-align:center;font-weight:800;margin-bottom:4px}.msheet .apas p{margin:0 0 4px;text-indent:24px}
.msheet .ado{margin:6px 0 8px;break-inside:avoid}.msheet .ado .ains{font-weight:700}.msheet .aln{border-bottom:1.2px dotted #000;height:30px;margin:0 6px}
.msheet .ahand{text-align:center;font-size:20pt;font-weight:700;margin:6px 0 10px}
.msheet .adict{line-height:2;font-size:13pt;padding:6px 10px}
/* ضغط المسافات عند تحديد عدد الصفحات */
.cmpx{line-height:1.38 !important}.cmpx .aln{height:21px !important}.cmpx .ahd,.cmpx .mqh,.cmpx .pqh{margin-top:5px !important;margin-bottom:4px !important}
.cmpx table.mtf td,.cmpx table.ptf td{height:23px !important}.cmpx .pop{min-height:25px !important;padding:2px 4px !important}.cmpx .apas{line-height:1.5 !important;padding:4px 9px !important;margin-bottom:5px !important}
.cmpx table.atb td{height:25px !important}.cmpx .pq,.cmpx .ado{margin-bottom:3px !important;margin-top:3px !important}.cmpx .ahand{margin:3px 0 5px !important}.cmpx .pfl{margin:4px 6px 6px !important;line-height:1.7 !important}
.cmpx .pi{margin-top:0 !important;margin-bottom:0 !important}.cmpx .q{margin-top:6px !important}.cmpx .dots,.cmpx .xdl{height:20px !important}.cmpx table.xq td{padding-top:1px !important;padding-bottom:1px !important}
.msheet .mreft{text-align:center;font-weight:800;font-size:14pt;margin:4px 0 8px}
.msheet table.mrt{margin-top:6px}.msheet table.mrt th,.msheet table.mrt td{font-size:9.5pt;padding:3px 5px}.msheet table.mrt th{background:#eee}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + AR_SHEET_CSS + '</style>');

// ----- Word -----
function arDocx(D, ka) {
  const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const T = (t, o = {}) => new D.TextRun({ text: String(t ?? ''), font: 'Arial', size: o.size || 24, bold: o.b, color: o.red ? 'C00000' : undefined, rightToLeft: true });
  const P = (runs, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before || 0, after: o.after ?? 60 }, border: o.border, children: Array.isArray(runs) ? runs : [T(runs, o)] });
  const C = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || ALL, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 } });
  const Tb = (cols, rows) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows });
  const R = (cells, o = {}) => new D.TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined });
  const CEN = D.AlignmentType.CENTER; const m = EXAM.meta; const spec = aspecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const W = 10700;
  const k = []; const gap = (n = 100) => k.push(P('', { after: n }));
  if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 }));
  const lines = (arr) => arr.map((l) => P([T(l, { b: true })], { after: 20 }));
  k.push(Tb([3850, 3000, 3850], [
    R([C(lines(['المملكة العربية السعودية', 'وزارة التعليم', mDir(m), hasAr(m.school) ? m.school : 'مدرسة ..................'])), C([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 116, 62)] })]), C(lines([`المادة : ${arSubjName(m.agrade)}`, `الصف : ${spec.grade || ''}`, `الزمن : ${perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان'}`, `التاريخ :      /      / ${yr}هـ`]))]),
    R([C(P([T(perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`, { b: true })], { align: CEN, after: 0 }), { span: 3 })]),
  ]));
  gap(80);
  const B = (t, o = {}) => C(P([T(t, { b: true, size: 20 })], { align: CEN, after: 0 }), o); const E = () => C(P('', { after: 0 }));
  const Q = EXAM.ar.Q;
  if (perOf(m)) { k.push(Tb([1500, 5200, 1500, 1400], [R([B('اسم الطالب :'), E(), B('الدرجة'), B(`/ ${ARD(perTot(m))}`)], { h: 520 })])); } else {
  k.push(Tb([1500, 5400, 1500, 2300], [R([B('اسم الطالب :'), E(), B('رقم الجلوس :'), E()], { h: 420 })]));
  gap(80);
  k.push(Tb([600, 2900, 900, 1150, 1650, 1150, 1150, 1200], [R(['س', arModelOf(m) === 'A' ? 'المهارة' : 'السؤال', 'الدرجة', 'الدرجة بالأرقام', 'الدرجة بالأحرف', 'المصحح', 'المراجع', 'المدقق'].map((x) => B(x, { fill: 'EEEEEE' }))), ...Q.map((q, i) => R([B(ARD(i + 1)), C(P([T(arModelOf(m) === 'A' ? q.skill : q.t, { size: 20 })], { after: 0 })), B(ARD(q.mk)), E(), E(), E(), E(), E()], { h: 380 })), R([C(P([T('المجموع النهائي', { b: true, size: 20 })], { align: CEN, after: 0 }), { span: 2 }), B(ARD(perTot(m))), E(), E(), E(), E(), E()], { h: 380 })]));
  }
  if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); } else if (arModelOf(m) === 'C') { k.length = 0; if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 })); }
  const qhead = (t, mk) => { gap(160); k.push(Tb([8500, 1100, 1100], [R([C(P([T(t, { b: true })], { after: 0, keep: true }), { borders: NONE }), C(P('', { after: 0 })), C(P([T(mk, { b: true })], { align: CEN, after: 0 }))])])); gap(60); };
  const mcqs = (items, n0 = 0) => items.forEach((it, i) => {
    const n = it.options.length; const cw = Math.floor(W / n);
    k.push(Tb(Array(n).fill(cw), [R([C(P([T(`${ARD(n0 + i + 1)}- ${it.stem}`, { b: true })], { after: 0, keep: true }), { span: n })]), R(it.options.map((o, j) => C(P([T(`${MLET[j]}) `, { b: true }), T(o, { red: ka && it.ans === j, b: ka && it.ans === j })], { after: 0 }), { fill: ka && it.ans === j ? 'FDE8E8' : undefined })))]));
  });
  Q.forEach((q, qi) => {
    if (arModelOf(m) === 'C' && qi === 1 && !ka) k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    qhead(`${q.t} : ${q.skill}`, mDeg(q.mk)); let n0 = 0;
    q.parts.forEach((pt, pi) => {
      const L = q.parts.length > 1 && arModelOf(m) !== 'C' ? `${'أبجدهوزحطيك'[pi]}) ` : '';
      k.push(P([T(L + pt.head, { b: true })], { keep: true, after: 60 }));
      if (pt.kind === 'read') {
        const thick = { style: D.BorderStyle.SINGLE, size: 12, color: '000000' };
        k.push(Tb([W], [R([C([...(pt.title ? [P([T(pt.title, { b: true })], { align: CEN, after: 40 })] : []), ...(pt.paras || []).map((x) => new D.Paragraph({ bidirectional: true, alignment: D.AlignmentType.JUSTIFIED, spacing: { after: 60, line: 340 }, indent: { firstLine: 360 }, children: [T(x)] }))], { borders: { top: thick, bottom: thick, left: thick, right: thick } })])]));
        gap(60); mcqs(pt.items, n0); n0 += pt.items.length;
      } else if (pt.kind === 'mcq') { mcqs(pt.items, n0); n0 += pt.items.length; }
      else if (pt.kind === 'tf') k.push(Tb([700, 8600, 1400], pt.items.map((t, i) => R([B(`${ARD(i + 1)}-`), C(P([T(t.s), ...(ka && !t.ans && t.fix ? [T(`  ( الصواب: ${t.fix} )`, { red: true })] : [])], { after: 0 })), C(P([T(ka ? (t.ans ? '✓' : '✗') : '(        )', { red: ka, b: true })], { align: CEN, after: 0 }))], { h: 420 }))));
      else if (pt.kind === 'do') pt.items.forEach((it, i) => { k.push(P([T(`${ARD(i + 1)}- ${it.s}  `), T(`( ${it.ins} )`, { b: true })], { keep: true, after: 40 })); k.push(ka ? P([T(it.answer, { red: true, b: true })], { after: 100 }) : P(''.padEnd(120, '.'), { after: 140 })); });
      else if (pt.kind === 'dict') { if (ka) k.push(P([T(pt.items[0].text, { red: true, b: true })], { after: 100 })); else for (let i = 0; i < 5; i++) k.push(P(''.padEnd(120, '.'), { after: 200, keep: i < 4 })); }
      else if (pt.kind === 'hand') { k.push(P([T(pt.items[0].s, { b: true, size: 34 })], { align: CEN, after: 120, keep: true })); for (let i = 0; i < 3; i++) k.push(P(''.padEnd(120, '.'), { after: 200, keep: i < 2 })); }
      else { const x = arPartDocx(D, pt, ka, { T, P, C, Tb, R, W }); if (x) { k.push(...x); gap(60); } }
    });
  });
  { const tch = m.teacher && hasAr(m.teacher) ? m.teacher : '';
    k.push(new D.Paragraph({ alignment: CEN, bidirectional: true, children: [T('انتهت الأسئلة      مع تمنياتي لكم بالتوفيق والنجاح', { b: true }), ...(tch ? [new D.TextRun({ text: 'المعلم: ' + tch, bold: true, rightToLeft: true, break: 1, font: 'Arial', size: 24 })] : [])],
      frame: { type: 'alignment', width: 9000, height: tch ? 700 : 400, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } } })); }
  if (ka) {
    k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    k.push(P([T('المرجعية : جدول المواصفات ومصدر كل فقرة', { b: true, size: 28 })], { align: CEN, after: 100 }));
    const S = (t, o = {}) => C(P([T(String(t), { size: 18, b: o.b })], { align: o.al || CEN, after: 0 }), { fill: o.fill });
    const rows = [R(['الفقرة', 'المكوّن', 'الدرس', 'المستوى', 'الدرجة', 'الهدف'].map((x) => S(x, { b: true, fill: 'EEEEEE' })))];
    Q.forEach((q, qi) => q.parts.forEach((pt) => pt.items.forEach((it, i) => rows.push(R([S(`س${ARD(qi + 1)} - ${ARD(i + 1)}`), S(AR_COMP[it.comp]), S(it.lesson, { al: D.AlignmentType.RIGHT }), S(AR_LVN[it.lv] || ''), S(ARD(it.mk)), S(it.obj, { al: D.AlignmentType.RIGHT })])))));
    k.push(Tb([1000, 1500, 2600, 900, 700, 4000], rows));
  }
  return k;
}

