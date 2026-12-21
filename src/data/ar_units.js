// ربط دروس لغتي بوحدات الكتاب (من «دليل الوحدة» في كل كتاب): book = فهارس نصوص AR_BOOK، les = فهارس الدروس في جدول المواصفات لكل مكوّن
const AR_UNITS = {
  "m1-1": [
    { t: "الوحدة ١: القيم الإسلامية", book: [0], les: { cls: [0, 1], gram: [0], style: [0], spell: [0], hand: [0] } },
    { t: "الوحدة ٢: الأعلام", book: [1], les: { cls: [2, 3], gram: [1], style: [1], spell: [1], hand: [1] } },
    { t: "الوحدة ٣: الوطن", book: [2, 3], les: { cls: [4], gram: [2], style: [2], spell: [2], hand: [2] } }
  ],
  "m1-2": [
    { t: "الوحدة ٤: الحياة الاجتماعية", book: [0], les: { cls: [1], gram: [0], style: [0], spell: [0], hand: [0] } },
    { t: "الوحدة ٥: البيئة والصحة", book: [1], les: { cls: [0], gram: [1], style: [1], spell: [1, 2], hand: [1] } },
    { t: "الوحدة ٦: حرف وهوايات", book: [2], les: { cls: [2], gram: [2], style: [2], spell: [3, 4], hand: [2] } }
  ],
  "m2-1": [
    { t: "الوحدة ١: تقنيات", book: [0], les: { cls: [0], gram: [0], style: [0], spell: [0], hand: [0] } },
    { t: "الوحدة ٢: نوادر وقيم", book: [1], les: { cls: [1], gram: [1], style: [1], spell: [1], hand: [0] } },
    { t: "الوحدة ٣: أعلام سابقون", book: [], les: { cls: [2], gram: [2], style: [2], spell: [2], hand: [1] } }
  ],
  "m2-2": [
    { t: "الوحدة ٤: حب الوطن", book: [0, 1, 2], les: { cls: [0], gram: [0], style: [0], spell: [0], hand: [0] } },
    { t: "الوحدة ٥: قضايا الشباب", book: [3, 4, 5], les: { cls: [1], gram: [1], style: [1], spell: [1], hand: [1] } },
    { t: "الوحدة ٦: البيئة الصحية", book: [6, 7], les: { cls: [2], gram: [2], style: [2], spell: [2], hand: [2] } }
  ],
  "m3-1": [
    { t: "الوحدة ١: حقوق وواجبات", book: [], les: { cls: [0], gram: [0], style: [0], spell: [0], hand: [0] } },
    { t: "الوحدة ٢: أعلام معاصرون", book: [0], les: { cls: [1], gram: [1], style: [1], spell: [1], hand: [1] } },
    { t: "الوحدة ٣: أمن وازدهار", book: [1], les: { cls: [2], gram: [2], style: [2], spell: [2], hand: [2] } }
  ],
  "m3-2": [
    { t: "الوحدة ٤: قضايا العمل", book: [0, 1], les: { cls: [0], gram: [0], style: [0], spell: [0], hand: [0] } },
    { t: "الوحدة ٥: سموم قاتلة", book: [2], les: { cls: [1], gram: [1], style: [1], spell: [1], hand: [1] } },
    { t: "الوحدة ٦: الثورة المعلوماتية", book: [3, 4], les: { cls: [2], gram: [2], style: [2], spell: [2], hand: [2] } }
  ]
};
