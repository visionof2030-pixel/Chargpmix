# صور الثاني الثانوي (الفصل الأول): أحياء ٢ (D01–D36) · كيمياء ٢ (K01–K36) · فيزياء ٢ (Y01–Y24)
# يولّد: src/data/sc_pic_sec2.js (أسماء + ربط بالدروس) · الملف الإرشادي sec2_image_prompts.md · ملفات الصور الفارغة
import json,os
BIO=[
("D01","نجم البحر","a starfish (sea star) seen from above, five arms, orange, with tiny tube feet texture"),
("D02","قنفذ البحر","a purple sea urchin with long spines"),
("D03","خيار البحر","a sea cucumber lying on sand, brown elongated body with small bumps"),
("D04","النجم الهش","a brittle star with five thin snake-like arms"),
("D05","دولار الرمل","a sand dollar, round flat shell with a five-petal pattern"),
("D06","الأسقيدية (الحبليات الذيلية)","a sea squirt tunicate, vase-shaped body attached to a rock underwater"),
("D07","الأمفيوكسس (الرأس حبليات)","an amphioxus lancelet, small fish-like translucent animal half buried in sand"),
("D08","سمكة القرش","a shark side view, gray, with fins and gill slits"),
("D09","سمكة عظمية (سلمون)","a bony fish (salmon) side view with scales, fins and a gill cover"),
("D10","اللامبري (سمك عديم الفكوك)","a lamprey eel-like jawless fish with a round sucker mouth with teeth"),
("D11","تشريح الخياشيم في السمكة","a fish head showing open gill cover and red feathery gills, simple diagram"),
("D12","القلب في السمكة","simple heart of a fish: one atrium and one ventricle, realistic anatomy illustration, no labels"),
("D13","الضفدع","a green frog sitting on a rock with webbed hind feet"),
("D14","السلمندر","a spotted salamander with a long tail on wet leaves"),
("D15","السيسيليا (برمائي عديم الأطراف)","a caecilian, limbless worm-like amphibian with ringed skin"),
("D16","مراحل حياة الضفدع","four stages of frog metamorphosis in a row: eggs, tadpole, tadpole with legs, adult frog"),
("D17","الزواحف: ثعبان","a coiled snake with scaly skin"),
("D18","سحلية","a lizard on a rock"),
("D19","سلحفاة","a tortoise with a domed shell"),
("D20","تمساح","a crocodile on a river bank with open mouth"),
("D21","البيضة الأمنيونية (قطع)","cross-section of an amniotic egg showing shell, yolk sac, amnion with embryo, allantois, no labels"),
("D22","ريش الطيور: ريشة كنتورية","a contour feather of a bird, detailed"),
("D23","ريش الزغب","a fluffy down feather"),
("D24","هيكل الطائر","a bird skeleton showing hollow light bones, side view"),
("D25","طائر الجارح (صقر)","a falcon with a hooked beak and talons"),
("D26","ثديي بيضي: خلد الماء","a platypus swimming in a stream"),
("D27","ثديي كيسي: كنغر مع صغيره","a kangaroo with a joey in its pouch"),
("D28","ثديي مشيمي: خفاش","a bat in flight with spread wings"),
("D29","حوت","a whale breaching the sea surface"),
("D30","جمجمة آكل لحوم","a skull of a carnivorous mammal (dog) showing large canines and sharp premolars"),
("D31","جمجمة آكل عشب","a skull of a herbivorous mammal (horse) showing flat grinding molars"),
("D32","حزازيات","moss growing on a rock with small capsules on thin stalks"),
("D33","سرخس","a fern plant with fronds and spore clusters underneath a frond"),
("D34","مخروط الصنوبر","a pine branch with a pine cone and needles"),
("D35","زهرة (مقطع طولي)","a longitudinal section of a flower showing petals, sepals, stamen with anther, pistil with stigma, style and ovary, no labels"),
("D36","جذر وساق وورقة ", "a young plant with roots, stem and leaves growing from a seed in soil, side cross-section of soil"),
]
CHEM=[
("K01","موجة ضوئية: طول موجي وتردد","a drawing of a light wave pattern with crests and troughs, rainbow colors, no axes no numbers"),
("K02","طيف الضوء المرئي","a prism splitting white light into a rainbow spectrum"),
("K03","طيف الانبعاث الخطي","a black strip with a few thin bright colored emission lines (hydrogen emission spectrum), no numbers"),
("K04","الظاهرة الكهروضوئية","a metal plate with light beam hitting it and small electrons flying off, simple illustration, no text"),
("K05","اختبار اللهب","a Bunsen burner flame colored by a metal salt on a wire loop, green flame"),
("K06","أفلاك s و p","three-dimensional atomic orbitals: a spherical s orbital and a dumbbell-shaped p orbital in blue and red"),
("K07","أفلاك d","a set of 3D d orbitals with cloverleaf shapes in blue and red"),
("K08","مستويات الطاقة (سلّم)","an energy level ladder with several horizontal levels and an electron jumping between them with a small wavy arrow of light"),
("K09","وعاء مُنتِج للمعادن: فلزات","shiny metal samples: copper wire, aluminum foil, iron nails, a gold bar"),
("K10","لا فلزات","non-metal element samples: yellow sulfur powder, black carbon charcoal, red phosphorus, liquid bromine in a sealed vial"),
("K11","أشباه الفلزات","a shiny gray silicon crystal chunk and a silicon wafer"),
("K12","الغازات النبيلة في أنابيب مضيئة","glowing neon tubes of different colors"),
("K13","شبكة بلورية لكلوريد الصوديوم","a crystal lattice model of sodium chloride: alternating purple and green spheres in a cubic arrangement"),
("K14","بلورات الملح","sodium chloride salt crystals, cubic, close-up"),
("K15","بحر الإلكترونات (الرابطة الفلزية)","metal cations arranged in a lattice surrounded by a sea of small mobile electrons, simple diagram, no text"),
("K16","سبيكة (فولاذ)","a polished steel alloy bar next to iron filings"),
("K17","كبريتات النحاس المائية","blue crystals of copper(II) sulfate pentahydrate on a watch glass"),
("K18","تسخين ملح مائي","blue copper sulfate crystals turning white while heated in a test tube over a flame, steam condensing at the tube"),
("K19","جزيء الماء (كرات وعصي)","ball-and-stick model of a water molecule, bent shape, red oxygen and two white hydrogen"),
("K20","جزيء ثاني أكسيد الكربون (خطي)","ball-and-stick model of CO2, linear molecule, a black carbon and two red oxygen"),
("K21","جزيء الأمونيا (هرمي)","ball-and-stick model of NH3, trigonal pyramidal, blue nitrogen and three white hydrogen"),
("K22","جزيء الميثان (رباعي الأوجه)","ball-and-stick model of CH4, tetrahedral, a black carbon with four white hydrogen"),
("K23","جزيء BF3 (مثلث مستوٍ)","ball-and-stick model of boron trifluoride, trigonal planar, a pink boron and three green fluorine"),
("K24","الماء في حالاته الثلاث (جسيمات)","three panels showing water particles as solid, liquid and gas with different spacing, no text"),
("K25","تجربة قانون بويل (محقنة)","a gas syringe with a plunger sealed at the tip, a pressure gauge nearby, no numbers"),
("K26","بالون يتمدد بالحرارة","a balloon expanding over a flask heated in hot water, and a balloon shrinking in ice water, two side by side"),
("K27","خزان غاز مضغوط","a metal compressed gas cylinder with a valve and a pressure regulator"),
("K28","غاز في دورق متصل بمانومتر","a manometer U-tube connected to a gas flask"),
("K29","انتشار غازين (برومين)","a gas jar with brown bromine vapor spreading upward to fill the jar, side by side with a clear jar"),
("K30","التبخر والتكثف","a glass of water in the sun with vapor rising and droplets condensing on a cold lid above"),
("K31","التسامي (يود)","iodine crystals heated in a flask turning into purple vapor"),
("K32","التوتر السطحي","a water strider insect standing on the water surface, and a water droplet beading on a leaf"),
("K33","الخاصية الشعرية","three thin glass tubes of different widths standing in colored water with water rising to different heights"),
("K34","اللزوجة","honey slowly pouring from a spoon into a jar next to water pouring from a glass"),
("K35","مادة صلبة بلورية وغير بلورية","a quartz crystal beside a piece of glass, on a plain table"),
("K36","ألماس وجرافيت","a clear diamond gem next to a dark graphite pencil lead"),
]
PHY=[
("Y01","مدار كوكب حول الشمس","a diagram of the Sun at the center and a planet on an elliptical orbit around it, no text"),
("Y02","قمر صناعي حول الأرض","an artificial satellite orbiting the Earth, seen from space"),
("Y03","التفاحة والجاذبية","an apple falling from a tree toward the ground"),
("Y04","رائد فضاء في انعدام الوزن","an astronaut floating inside a space station"),
("Y05","قرص دوّار (حركة دورانية)","a spinning disc or merry-go-round with a child on it, top view"),
("Y06","مفتاح ربط وعزم القوة","a hand turning a wrench on a hex bolt"),
("Y07","الأرجوحة المتزنة (سيسو)","a see-saw with two children of different sizes balanced"),
("Y08","متزلج يضم ذراعيه","a figure skater spinning with arms drawn in"),
("Y09","اصطدام كرتي بلياردو","two billiard balls colliding on a green table, motion blur"),
("Y10","وسادة هوائية في السيارة","a crash test dummy with an inflated airbag in a car"),
("Y11","صاروخ ينطلق","a rocket launching with flame and smoke"),
("Y12","لاعب غولف يضرب الكرة","a golfer hitting a golf ball at the moment of impact"),
("Y13","رافعة (ذراع)","a lever with a fulcrum, a rock being lifted with a bar"),
("Y14","بكرة ثابتة","a fixed pulley with a rope and a bucket being lifted"),
("Y15","مستوى مائل","a ramp with a box being pushed up the incline"),
("Y16","إسفين وبرغي","a wedge splitting a log and a screw going into wood side by side"),
("Y17","عجلة ومحور","a wheel and axle like a windlass hand crank for a well"),
("Y18","قطار الملاهي (طاقة الوضع والحركة)","a roller coaster car at the top of a hill and another at the bottom"),
("Y19","بندول","a pendulum bob swinging, shown at the highest point and the lowest point"),
("Y20","نابض مضغوط","a coil spring compressed by a weight, next to the same spring relaxed"),
("Y21","مقياس حرارة وماء مغلي","a thermometer in a beaker of boiling water on a hot plate"),
("Y22","المسعر الحراري","a laboratory calorimeter with a thermometer and stirrer"),
("Y23","انتقال الحرارة: توصيل وحمل وإشعاع","three panels: a metal rod heated by a flame (conduction), a pot of water with rising currents (convection), the Sun radiating to Earth (radiation)"),
("Y24","محرك حراري (بخاري)","a simple steam engine piston and cylinder with a boiler, no text"),
]
# ربط الدروس «فصل-رقم الدرس من صفر» (فصل ١…)
MB={"1-0":["D01","D02","D03","D04","D05"],"1-1":["D06","D07"],"2-0":["D08","D09","D10","D11","D12"],"2-1":["D13","D14","D15","D16"],"3-0":["D17","D18","D19","D20","D21"],"3-1":["D22","D23","D24","D25"],"4-0":["D30","D31","D29"],"4-1":["D26","D27","D28","D29"],"5-0":["D32"],"5-1":["D33"],"5-2":["D34","D35"],"6-0":["D36"],"6-1":["D36","D35"],"7-0":["D35"],"7-1":["D35","D34"],"8-0":["D36"],"9-1":["D36"]}
MC={"1-0":["K01","K02"],"1-1":["K03","K04","K08","K05"],"1-2":["K06","K07","K08"],"2-1":["K09","K10","K11","K12"],"2-2":["K09","K10","K11","K12"],"3-1":["K13","K14"],"3-2":["K13","K14"],"3-3":["K15","K16"],"4-0":["K19","K20","K21","K22","K23"],"4-2":["K19","K20","K21","K22","K23"],"4-3":["K19","K20","K21","K22","K23"],"5-1":["K17","K18"],"5-2":["K17","K18"],"6-0":["K27","K28","K25","K29"],"6-1":["K32","K33","K34"],"6-2":["K35","K36","K32","K33","K34"],"6-3":["K24","K30","K31"],"7-0":["K25","K26","K27"],"7-1":["K26","K25","K28"],"7-2":["K27","K28"]}
MP={"1-0":["Y01","Y02"],"1-1":["Y02","Y03","Y04"],"2-0":["Y05"],"2-1":["Y06","Y07"],"2-2":["Y07","Y06"],"3-0":["Y09","Y10","Y11","Y12"],"3-1":["Y09","Y11"],"4-0":["Y12","Y06"],"4-1":["Y13","Y14","Y15","Y16","Y17"],"5-0":["Y18","Y19","Y20"],"5-1":["Y18","Y19"],"6-0":["Y21","Y22","Y23"],"6-1":["Y23","Y24","Y21"]}
ALL=BIO+CHEM+PHY
def js():
    names={i:n.strip() for i,n,_ in ALL}
    f=lambda m:{k:{"d":[],"t":v} for k,v in m.items()}
    return ("// أسماء صور الثاني الثانوي وربطها بالدروس؛ الصور نفسها في pics-bio2.js وpics-chem2.js وpics-phys2.js (تُحمَّل عند اختيار العلوم)\n"
      "Object.assign(SC_PIC.names, "+json.dumps(names,ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['b2-1'] = SC_PIC.map['b2-1'] || {}, "+json.dumps(f(MB),ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['c2-1'] = SC_PIC.map['c2-1'] || {}, "+json.dumps(f(MC),ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['x2-1'] = SC_PIC.map['x2-1'] || {}, "+json.dumps(f(MP),ensure_ascii=False)+");\n")
def style(sub): return f"Scientific textbook illustration set for a high school {sub} exam, clean realistic colored drawings with soft shading, pure white background, each subject centered in its own equal square cell with generous white space around it, no text, no numbers, no letters, no labels, no arrows, consistent style across all cells."
def md():
    o=["# برومتات صور الثاني الثانوي — الفصل الأول (٩٦ صورة في ٨ لوحات)\n","## طريقة العمل\n- لكل لوحة ١٢ صورة (٤ أعمدة × ٣ صفوف) بترتيب ثابت من اليسار إلى اليمين صفًّا صفًّا. **الترتيب مهم**.\n- بلا أي كتابة أو أرقام أو أسهم، وخلفية بيضاء.\n- أنشئ كل لوحة مرتين: **ملوّنة** ثم **بالأبيض والأسود** (`same subjects as the colored board, black and white pen-and-ink engraving line art with fine hatching, white background`).\n- أرسل اللوحات مع ذكر اسم اللوحة (مثل: أحياء ٢ — A) وأنا أقصّها وأضيفها.\n"]
    for title,lst,sub,pre in (("الأحياء ٢",BIO,"biology","bio2"),("الكيمياء ٢",CHEM,"chemistry","chem2"),("الفيزياء ٢",PHY,"physics","phys2")):
        o.append(f"\n# {title}\n\n### الأسلوب الموحّد\n```\n{style(sub)}\n```\n")
        for b in range(len(lst)//12):
            t="ABC"[b]; o.append(f"\n## {title} — اللوحة {t} (شبكة 4×3)\n\n```\n[الأسلوب الموحّد] A 4-column by 3-row grid, 12 separate subjects in this exact order, left to right, top row first:")
            for k,(i,n,d) in enumerate(lst[b*12:(b+1)*12]): o.append(f"{k+1}. {d}")
            o.append("```\n\n| # | المعرّف | الاسم |\n|---|---|---|")
            for k,(i,n,d) in enumerate(lst[b*12:(b+1)*12]): o.append(f"| {k+1} | {i} | {n.strip()} |")
    return "\n".join(o)+"\n"
if __name__=="__main__":
    root=os.path.join(os.path.dirname(__file__),"..","..")
    open(os.path.join(root,"src/data/sc_pic_sec2.js"),"w").write(js())
    open(os.path.join(root,"sec2_image_prompts.md"),"w").write(md())
    for f in ("pics-bio2.js","pics-chem2.js","pics-phys2.js","pics-bio2-bw.js","pics-chem2-bw.js","pics-phys2-bw.js"):
        fp=os.path.join(root,f)
        if not os.path.exists(fp): open(fp,"w").write("/* صور الثاني الثانوي: تُضاف هنا بعد استلام اللوحات */\n")
