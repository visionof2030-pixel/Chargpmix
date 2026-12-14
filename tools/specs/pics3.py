# صور الثالث الثانوي (الفصل الأول): كيمياء ٣ (E01–E24) · فيزياء ٣ (P01–P36)
# يولّد: src/data/sc_pic_sec3.js (أسماء + ربط بالدروس) · sec3_image_prompts.md · ملفات الصور الفارغة
import json,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from pics2 import style
CHEM=[
("E01","محلول متجانس (ماء وملح)","a clear glass beaker of transparent salt water with a spoon, a pinch of white salt beside it"),
("E02","معلق (ماء وطين)","a tall glass of muddy water with sediment settling at the bottom, sand grains visible"),
("E03","الغروي وظاهرة تندال","two glass beakers side by side lit from the side by a narrow beam of light: the left one with clear salt solution (beam invisible), the right one with a colloid like diluted milk (beam clearly visible)"),
("E04","الطلاء الكهربائي","a metal spoon being silver-plated in an electroplating bath with a power supply and two electrodes, simple apparatus"),
("E05","مخلوط غير متجانس (زيت وماء)","a glass of oil floating on water forming two separate layers"),
("E06","تحضير محلول بتركيز معلوم","a volumetric flask next to an analytical balance with a weighing boat of white solid, laboratory scene"),
("E07","تخفيف محلول","a pipette transferring a deep blue concentrated solution into a volumetric flask partly filled with water, next to a lighter blue diluted flask"),
("E08","محلول مشبع (راسب)","a beaker of water with undissolved white crystals settled at the bottom and a stirring rod"),
("E09","محلول فوق مشبع (أسيتات الصوديوم)","crystals instantly growing from a supersaturated sodium acetate solution poured onto a plate, forming a white crystal tower"),
("E10","ذائبية الغاز (مشروب غازي)","a bottle of soda being opened with carbon dioxide bubbles rising and foam at the top"),
("E11","أثر الحرارة في الذوبان","two beakers side by side: sugar cubes dissolving quickly in hot steaming water and slowly in cold water with ice, no text"),
("E12","ملح على طريق متجمد","road salt being spread on an icy road with melting ice, close-up of salt grains on ice"),
("E13","أحماض شائعة","everyday acidic substances: lemon halves, a bottle of vinegar, a tomato and an orange on a table"),
("E14","قواعد شائعة","everyday basic substances: a bar of soap, a box of baking soda, a bottle of household ammonia cleaner, milk of magnesia"),
("E15","ورق عباد الشمس وكاشف pH","blue and red litmus paper strips and pH test strips dipped in a test tube solution"),
("E16","الكاشف العام (سلّم pH)","a row of test tubes with universal indicator showing a color gradient from red through orange, yellow, green, blue to violet"),
("E17","جهاز قياس pH","a digital pH meter with a glass electrode dipped into a beaker of solution, laboratory bench"),
("E18","المعايرة","a titration setup: a burette on a stand dripping into a conical flask with a pink-colored solution at the endpoint"),
("E19","مضاد حموضة","an antacid tablet fizzing in a glass of water"),
("E20","صدأ الحديد","rusty iron nails and an old rusty iron chain, reddish-brown corrosion"),
("E21","احتراق المغنيسيوم","a magnesium ribbon burning with a brilliant white flame held by tongs"),
("E22","الخلية الجلفانية","a galvanic cell: two beakers with a zinc electrode and a copper electrode, a salt bridge between them, wires connected to a voltmeter, simple clear apparatus, no numbers"),
("E23","أنواع البطاريات","three batteries: a cutaway AA alkaline cell, a car lead-acid battery, and a lithium-ion phone battery pack, side by side"),
("E24","التحليل الكهربائي للماء","a Hofmann electrolysis apparatus for water with two electrodes and gas collecting in the two tubes, hydrogen twice the volume of oxygen, wires to a battery"),
]
PHY=[
("P01","المكبس الهيدروليكي","a hydraulic press with a small piston and a large piston connected by a fluid-filled tube, cutaway view, no text"),
("P02","جسم مغمور في إناء فائض","a metal block hanging in an overflow can while displaced water runs into a small cup beside it"),
("P03","سفينة طافية وغواصة","a large ship floating on the sea and a submarine submerged just below the surface, cutaway side view"),
("P04","ضغط الماء مع العمق","a tall plastic bottle full of water with three holes at different heights and jets of water shooting out, the lowest jet reaching farthest"),
("P05","التوتر السطحي (مشبك على الماء)","a paper clip floating on the surface of water in a glass dish, close-up with small ripples"),
("P06","الخاصية الشعرية","a paper towel strip with its end in colored water, the color rising up the strip; plus a thin glass tube with water rising"),
("P07","تدفق مائع في أنبوب متغير المقطع","a transparent pipe that narrows in the middle with water flowing through, small particles showing the faster flow in the narrow part, no text"),
("P08","جناح الطائرة","an airplane wing cross-section in a wind tunnel with streamlines of smoke flowing faster over the top surface"),
("P09","بخّاخ (مرذاذ)","a perfume atomizer spray bottle spraying a fine mist, cutaway showing the tube and air bulb"),
("P10","وصلة تمدد في جسر","a steel bridge expansion joint with interlocking metal fingers in the roadway, close-up"),
("P11","الشريط ثنائي المعدن","a bimetallic strip made of two different metals bending when heated over a flame, a second straight strip beside it"),
("P12","نابض وكتلة معلقة","a coil spring hanging from a stand with a mass attached, stretched, ruler beside it without numbers"),
("P13","بندول بسيط","a simple pendulum: a string with a small metal bob hanging from a stand, shown swinging with faint ghost positions"),
("P14","موجة مستعرضة على حبل","a rope held by a person with a transverse wave traveling along it, clear crests and troughs"),
("P15","موجة طولية في نابض","a slinky coil spring stretched on a table showing compressions and rarefactions of a longitudinal wave"),
("P16","موجات الماء الدائرية","circular ripples spreading from a drop in a water tank, top view"),
("P17","موجة موقوفة على وتر","a stretched string vibrating in a standing wave pattern with clear nodes and loops fixed at both ends, strobe-like image"),
("P18","تداخل موجات الماء","two sources creating overlapping circular ripples on water with a visible interference pattern of bright and dark lines radiating, top view"),
("P19","شوكة رنانة","a metal tuning fork on a wooden resonance box being struck with a small mallet, faint sound waves"),
("P20","عدسة مقعرة","a concave lens with parallel light rays diverging after passing through it, simple optics bench illustration, no text"),
("P21","أثر دوبلر (سيارة إسعاف)","an ambulance driving with sound waves bunched up in front and spread out behind it as concentric arcs"),
("P22","أنبوب الرنين","a tall glass cylinder partly filled with water with a vibrating tuning fork held over its mouth, resonance tube experiment"),
("P23","وتر العود/الجيتار","a guitar neck with strings being plucked, close-up of a vibrating string and the soundhole"),
("P24","استضاءة سطح من مصباح","a light bulb hanging above a table lighting a surface, with the light visibly dimmer on a farther surface, light cone rays"),
("P25","مرشحان مستقطبان","two polarizing filters in a row with a beam of light passing through the first and being blocked by the second rotated at right angle, plus polarized sunglasses"),
("P26","الصورة في مرآة مستوية","a girl standing in front of a plane mirror looking at her reflection"),
("P27","المرآة المقعرة","a concave mirror with parallel rays converging to a focal point, simple optics diagram with a candle as the object, no text"),
("P28","المرآة المحدبة (سيارة)","a convex side mirror on a car showing a wide reflected view of the road behind"),
("P29","انكسار الضوء (قلم في ماء)","a pencil in a glass of water appearing bent at the water surface"),
("P30","الألياف الضوئية","a bundle of optical fibers glowing with light inside, bright tips, and a laser beam bouncing inside a curved glass rod by total internal reflection"),
("P31","عدسة مكبرة","a magnifying glass over a printed page enlarging the letters, hand holding it, no readable words"),
("P32","المجهر والتلسكوب","a compound microscope and a refracting telescope on a tripod side by side"),
("P33","العين وعيوب الإبصار","a cross-section of a human eye showing cornea, lens, retina and optic nerve, realistic illustration, no labels"),
("P34","فقاعة صابون (تداخل الأغشية)","a large soap bubble with swirling rainbow interference colors against a dark background"),
("P35","قرص CD (حيود)","a CD disc reflecting rainbow colors of diffracted light, tilted"),
("P36","نمط الشقين (يونج)","a laser beam passing through a double slit and forming a pattern of bright and dark vertical fringes on a screen, simple lab illustration, no numbers"),
]
MC={"1-0":["E01","E02","E03","E05"],"1-1":["E06","E07"],"1-2":["E08","E09","E10","E11"],"1-3":["E12","E11"],
    "2-0":["E13","E14","E15"],"2-1":["E15","E16","E13","E14"],"2-2":["E16","E17"],"2-3":["E18","E19","E13"],
    "3-0":["E20","E21"],"3-1":["E20","E21"],"4-0":["E22"],"4-1":["E23"],"4-2":["E24","E04"]}
MP={"1-0":["P01","P02","P03","P04"],"1-1":["P05","P06"],"1-2":["P07","P08","P09","P04"],"1-3":["P10","P11"],
    "2-0":["P12","P13"],"2-1":["P14","P15","P16"],"2-2":["P17","P18","P16"],
    "3-0":["P19","P21"],"3-1":["P22","P23","P17"],"4-0":["P24"],"4-1":["P25"],
    "5-0":["P26"],"5-1":["P27","P28"],"6-0":["P29","P30"],"6-1":["P31","P20"],"6-2":["P32","P33","P31","P20"],
    "7-0":["P34","P18","P36"],"7-1":["P35","P36"]}
ALL=CHEM+PHY
def js():
    names={i:n.strip() for i,n,_ in ALL}
    f=lambda m:{k:{"d":[],"t":v} for k,v in m.items()}
    return ("// أسماء صور الثالث الثانوي وربطها بالدروس؛ الصور نفسها في pics-chem3.js وpics-phys3.js (تُحمَّل عند اختيار العلوم)\n"
      "Object.assign(SC_PIC.names, "+json.dumps(names,ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['c3-1'] = SC_PIC.map['c3-1'] || {}, "+json.dumps(f(MC),ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['x3-1'] = SC_PIC.map['x3-1'] || {}, "+json.dumps(f(MP),ensure_ascii=False)+");\n")
def md():
    o=["# برومتات صور الثالث الثانوي — الفصل الأول (٦٠ صورة في ٥ لوحات)\n","## طريقة العمل\n- لكل لوحة ١٢ صورة (٤ أعمدة × ٣ صفوف) بترتيب ثابت من اليسار إلى اليمين صفًّا صفًّا. **الترتيب مهم**.\n- بلا أي كتابة أو أرقام أو أسهم، وخلفية بيضاء.\n- أنشئ كل لوحة مرتين: **ملوّنة** ثم **بالأبيض والأسود** (`same subjects as the colored board, black and white pen-and-ink engraving line art with fine hatching, white background`).\n- أرسل اللوحات مع ذكر اسم اللوحة (مثل: كيمياء ٣ — A) وأنا أقصّها وأضيفها.\n- الرياضيات لا تحتاج صوراً: الأداة ترسم أشكالها بنفسها.\n"]
    for title,lst,sub in (("الكيمياء ٣",CHEM,"chemistry"),("الفيزياء ٣",PHY,"physics")):
        o.append(f"\n# {title}\n\n### الأسلوب الموحّد\n```\n{style(sub)}\n```\n")
        for b in range(len(lst)//12):
            t="ABC"[b]; o.append(f"\n## {title} — اللوحة {t} (شبكة 4×3)\n\n```\n[الأسلوب الموحّد] A 4-column by 3-row grid, 12 separate subjects in this exact order, left to right, top row first:")
            for k,(i,n,d) in enumerate(lst[b*12:(b+1)*12]): o.append(f"{k+1}. {d}")
            o.append("```\n\n| # | المعرّف | الاسم |\n|---|---|---|")
            for k,(i,n,d) in enumerate(lst[b*12:(b+1)*12]): o.append(f"| {k+1} | {i} | {n.strip()} |")
    return "\n".join(o)+"\n"
if __name__=="__main__":
    root=os.path.join(os.path.dirname(__file__),"..","..")
    open(os.path.join(root,"src/data/sc_pic_sec3.js"),"w").write(js())
    open(os.path.join(root,"sec3_image_prompts.md"),"w").write(md())
    for f in ("pics-chem3.js","pics-phys3.js","pics-chem3-bw.js","pics-phys3-bw.js"):
        fp=os.path.join(root,f)
        if not os.path.exists(fp): open(fp,"w").write("/* صور الثالث الثانوي: تُضاف هنا بعد استلام اللوحات */\n")
