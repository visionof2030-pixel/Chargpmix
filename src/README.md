# مصادر exam-test.html

الملف الذي يُرفع (`exam-test.html`) **يُبنى** من هذه المصادر ولا يُحرَّر يدويًا.

```
python3 build.py          # يبني exam-test.html
python3 build.py --check  # يتحقق أن الناتج يطابق الملف الحالي
```

- `template.html` — هيكل الصفحة (HTML)
- `css/main.css` — الأنماط
- `js/boot.js` — سكربت الإقلاع (الدخول والصيانة…)
- `js/app.js` — فهرس يضمّ وحدات `js/app/*.js` بالترتيب (الترتيب مهم: السكربت واحد بنطاق واحد):
  `00-core` ثم `01-auth-status-feedback` ثم `02-variety-review` ثم `03-generation-screen-midterm` ثم `04-settings-cover-setup`
  ثم `05-coverage-generate-edit` ثم `06-paper-autograde` ثم `07-export-word-download` ثم `08-gender-misc`
  ثم `09-english-primary` ثم `10-arabic` (لغتي) ثم `11-science` ثم `12-math-core` ثم `13-math-checks` (الفحوص الآلية)
  ثم `14-math-edit-paper-export` ثم `15-math-graphs` (الرسوم) ثم `16-primary-math` (الصفوف الأولية)
- `data/*.js` — المناهج والمواصفات والصور المضمّنة (`pic_lib` و`ar_pic` و`sc_pic` و`cov_img`)

أي تعليق `/*@@include مسار@@*/` يُستبدل بمحتوى الملف حرفيًا عند البناء.
