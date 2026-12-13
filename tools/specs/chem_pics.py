# صور الكيمياء ١: الاسم العربي + وصف البرومت الإنجليزي + ربط بالدروس (فصل-رقم الدرس من صفر)
import json,os
P=[
# لوحة A: أدوات المختبر
("C01","كأس زجاجية (دورق مخروطي مفتوح)","a glass laboratory beaker with a blue liquid and volume markings, no numbers"),
("C02","دورق مخروطي (إرلنماير)","a glass Erlenmeyer conical flask with a light liquid"),
("C03","مخبار مدرّج","a glass graduated cylinder with a colored liquid and unlabeled tick marks"),
("C04","أنابيب اختبار في حامل","a rack holding five test tubes with liquids of different colors"),
("C05","موقد بنزن","a Bunsen burner with a blue flame"),
("C06","ميزان إلكتروني","a digital laboratory balance with a small sample dish, display blank"),
("C07","سحّاحة (بيوريت) على حامل","a burette clamped on a stand above a flask, with a blue liquid"),
("C08","ماصّة مع مصّاصة مطاطية","a glass pipette with a red rubber bulb, next to a small beaker"),
("C09","ترشيح بقمع وورق ترشيح","a filtration setup: glass funnel with filter paper over a flask, muddy mixture being filtered"),
("C10","جهاز التقطير","a laboratory distillation apparatus: flask on heater, condenser tube with water hoses, collecting flask"),
("C11","قمع فصل","a separatory funnel on a stand holding two separated liquid layers, oil above water"),
("C12","ميزان حرارة زجاجي","a glass laboratory thermometer with red liquid, unlabeled scale"),
# لوحة B: المادة وتغيراتها
("C13","حالات المادة: صلب وسائل وغاز (نموذج الجسيمات)","three side by side panels showing particles: tightly packed ordered particles (solid), loosely packed particles (liquid), widely spread particles (gas), in a plain diagram"),
("C14","ذوبان مكعب ثلج","an ice cube melting into a small puddle of water"),
("C15","ماء يغلي","a glass pot of boiling water with steam and bubbles"),
("C16","ذوبان الملح في الماء (محلول)","a glass of clear water with salt crystals dissolving, a spoon beside it"),
("C17","مخلوط الرمل والماء","a glass beaker of muddy water with sand settled at the bottom"),
("C18","طبقتا الزيت والماء","a clear glass of water with a layer of yellow oil floating on top"),
("C19","مسمار حديد صدئ","a rusty iron nail with reddish brown corrosion"),
("C20","شمعة مشتعلة","a burning candle with a flame and melted wax"),
("C21","قرص فوّار في الماء","an effervescent tablet dissolving in a glass of water with many gas bubbles rising"),
("C22","تكوّن راسب أصفر في أنبوب","a test tube with a bright yellow precipitate forming at the bottom of a clear solution"),
("C23","تمزيق ورقة","hands tearing a sheet of white paper in two"),
("C24","فصل برادة الحديد بمغناطيس","a magnet attracting iron filings out of a pile of sand"),
# لوحة C: الذرة والعناصر
("C25","نموذج دالتون (كرة مصمتة)","a solid smooth sphere representing Dalton's atomic model, plain diagram"),
("C26","نموذج تومسون (البودينغ بالزبيب)","Thomson plum pudding atomic model: a large positive sphere with small negative electrons embedded"),
("C27","تجربة رذرفورد (رقاقة الذهب)","Rutherford gold foil experiment diagram: alpha particle source, thin gold foil, and a curved fluorescent screen, most particles passing straight and a few deflected"),
("C28","نموذج رذرفورد النووي","Rutherford nuclear atom model: a tiny dense nucleus in the center with electrons orbiting far away, mostly empty space"),
("C29","نموذج بور (مدارات)","Bohr atomic model: a nucleus with several circular electron orbits and electrons on them"),
("C30","نموذج السحابة الإلكترونية","quantum electron cloud model: a small nucleus surrounded by a fuzzy cloud of dots"),
("C31","أنبوب الأشعة المهبطية","a cathode ray tube glass apparatus with a glowing beam and electrodes"),
("C32","رمز الإشعاع (التحذير)","the radiation hazard trefoil warning symbol, yellow and black"),
("C33","عدّاد جايغر","a Geiger counter handheld detector with a probe, display blank"),
("C34","عيّنات من المول (كتل مختلفة)","four small piles of different substances on a laboratory table: salt, sugar, copper pieces and sulfur powder"),
("C35","عناصر: نحاس وكبريت وألمنيوم وحديد","four pure element samples shown together: shiny copper, yellow sulfur powder, aluminum foil and an iron nail"),
("C36","نموذج جزيء الماء (كرات وعصي)","ball-and-stick molecular model of a water molecule, one red oxygen sphere and two white hydrogen spheres"),
]
# ربط: «فصل-درس» → معرّفات
M={
"1-1":["C01","C02","C03","C04","C06","C12"],
"1-2":["C05","C06","C07","C12"],
"1-3":["C01","C03","C06"],
"2-0":["C13","C14","C15","C19","C20","C24"],
"2-1":["C14","C15","C19","C20","C21","C22","C23"],
"2-2":["C09","C10","C11","C16","C17","C18","C24"],
"2-3":["C35","C36"],
"3-0":["C25"],
"3-1":["C26","C27","C28","C29","C30","C31"],
"3-2":["C29","C30"],
"3-3":["C32","C33"],
"4-0":["C19","C20","C21"],
"4-1":["C21","C22"],
"4-2":["C16","C22"],
"5-0":["C34","C06"],
"5-1":["C06","C34"],
"5-2":["C36"],
}
def js():
    names={i:n for i,n,_ in P}
    mp={k:{"d":[],"t":v} for k,v in M.items()}
    return ("// أسماء صور الكيمياء ١ وربطها بالدروس؛ الصور نفسها في pics-chem.js (تُحمَّل عند اختيار العلوم)\n"
      "Object.assign(SC_PIC.names, "+json.dumps(names,ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['c1-1'] = SC_PIC.map['c1-1'] || {}, "+json.dumps(mp,ensure_ascii=False)+");\n")
STYLE=("Scientific textbook illustration set for a high school chemistry exam, clean realistic colored drawings with soft shading, pure white background, each subject centered in its own equal square cell with generous white space around it, no text, no numbers, no letters, no labels, no arrows, consistent style across all cells.")
def md():
    o=["# برومتات صور الكيمياء ١ — الأول الثانوي (٣٦ صورة في ٣ لوحات)\n",
"## طريقة العمل\n- لكل لوحة ١٢ صورة (٤ أعمدة × ٣ صفوف) بترتيب ثابت من اليسار إلى اليمين صفًّا صفًّا. **الترتيب مهم**.\n- بلا أي كتابة أو أرقام أو أسهم، وخلفية بيضاء.\n- أنشئ كل لوحة مرتين: **ملوّنة**، ثم **بالأبيض والأسود** (نسخة رسم بالحبر: `same subjects as the colored board, black and white pen-and-ink engraving line art with fine hatching, white background`).\n- أرسل لي اللوحات الست وأنا أقصّها وأضيفها لملفي `pics-chem.js` و`pics-chem-bw.js`.\n",
"### الأسلوب الموحّد (يُلصق في أول كل برومت)\n```\n"+STYLE+"\n```\n"]
    for b,t in enumerate("ABC"):
        o.append(f"\n---\n\n## اللوحة {t} (شبكة 4×3)\n\n```\n[الأسلوب الموحّد] A 4-column by 3-row grid, 12 separate subjects in this exact order, left to right, top row first:")
        for k,(i,n,d) in enumerate(P[b*12:(b+1)*12]): o.append(f"{k+1}. {d}")
        o.append("```\n\n| # | المعرّف | الاسم |\n|---|---|---|")
        for k,(i,n,d) in enumerate(P[b*12:(b+1)*12]): o.append(f"| {k+1} | {i} | {n} |")
    return "\n".join(o)+"\n"
root=os.path.join(os.path.dirname(__file__),"..","..")
open(os.path.join(root,"src/data/sc_pic_chem.js"),"w").write(js())
open(os.path.join(root,"chemistry_image_prompts_c1.md"),"w").write(md())
open(os.path.join(root,"pics-chem.js"),"w").write("/* صور الكيمياء ١ (الأول الثانوي): تُضاف هنا بعد استلام اللوحات */\n")
open(os.path.join(root,"pics-chem-bw.js"),"w").write("/* صور الكيمياء ١ — خطوط (أبيض وأسود): تُضاف هنا بعد استلام اللوحات */\n")
