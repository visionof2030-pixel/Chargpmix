# صور علوم الأرض والفضاء (الثالث الثانوي، الجزء الأول): G01–G48 في ٤ لوحات
# يولّد: src/data/sc_pic_ess3.js (أسماء + ربط بالدروس) · ess3_image_prompts.md · ملفات الصور الفارغة
import json,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from pics2 import style
G=[
("G01","الانفجار العظيم","an artistic depiction of the Big Bang: a bright burst expanding outward into the cosmos with glowing clouds of matter"),
("G02","مجرة حلزونية","a spiral galaxy seen face-on with glowing core and curved arms full of stars"),
("G03","سديم (مهد النجوم)","a colorful nebula with glowing gas and dust clouds and newly forming bright stars"),
("G04","مستعر أعظم","a supernova explosion with a bright expanding shell of gas and a small dense core, deep space"),
("G05","مدارات الكواكب حول الشمس","the Sun and the eight planets of the solar system in orbit seen from above, thin orbit rings, planets with their characteristic colors"),
("G06","مدار إهليلجي","a planet moving on an elongated elliptical orbit around the Sun placed off-center, with the planet drawn at two positions on the orbit"),
("G07","إطلاق صاروخ","a rocket lifting off from a launch pad with a bright flame and smoke plume, clear sky"),
("G08","قمر اصطناعي يدور حول الأرض","a satellite with solar panels orbiting around the Earth, Earth visible below"),
("G09","محطة الفضاء الدولية","the International Space Station with large solar arrays orbiting above the Earth"),
("G10","أقمار الملاحة","several navigation satellites in orbit around the Earth connected by faint signal beams to a receiver on the ground"),
("G11","بلورات الكوارتز","a cluster of transparent hexagonal quartz crystals on a rock base"),
("G12","بلورات الهاليت (ملح الطعام)","cubic white halite salt crystals clustered on a dark rock"),
("G13","اختبار الصلادة (الخدش)","a hand scratching a mineral sample with a steel nail to test hardness, close-up"),
("G14","لوح المخدش","a mineral being rubbed on a white unglazed porcelain streak plate leaving a colored powder line"),
("G15","الانفصام في الميكا","a mica mineral book splitting into thin flat sheets, close-up"),
("G16","الذهب الخام","native gold nuggets with a metallic yellow luster on a dark stone"),
("G17","الكالسيت","transparent and white rhombohedral calcite crystals, close-up"),
("G18","الجالينا والهيماتيت","a cube-shaped metallic gray galena specimen beside a reddish-brown hematite specimen"),
("G19","صخر الجرانيت","a polished piece of granite showing coarse crystals of pink feldspar, quartz and black mica"),
("G20","صخر البازلت","a dark fine-grained basalt rock sample with a small vesicles, beside basalt columns"),
("G21","الأوبسيديان (زجاج بركاني)","a shiny black obsidian volcanic glass sample with curved conchoidal fracture"),
("G22","الخفاف","a light gray pumice stone full of tiny holes floating on water"),
("G23","الحجر الرملي المتطبق","layered reddish sandstone cliff showing clear horizontal bedding layers"),
("G24","الحجر الجيري بالأحافير","a limestone slab with shell fossils embedded"),
("G25","الكونغلوميرات","a conglomerate rock with rounded pebbles cemented in finer sand matrix, close-up"),
("G26","الفحم","a pile of shiny black coal lumps"),
("G27","الرخام","a polished white marble block with gray veins"),
("G28","النايس (صخر ورقي)","a gneiss rock sample with clear alternating light and dark parallel bands, close-up"),
("G29","الإردواز","a flat gray slate slab splitting into thin sheets"),
("G30","دورة الصخور","a landscape scene showing a volcano, eroding mountain, river carrying sediments, layered sediments and deep metamorphosed rock, illustrating the rock cycle without arrows"),
("G31","التجوية (تقشر الصخور)","a large granite boulder weathering with flaking outer layers and cracks, desert background"),
("G32","الترسيب عند مصب نهر","a river delta with sediments being deposited as the river meets the sea, aerial view"),
("G33","تطابق القارات","a world map globe view where the coasts of South America and Africa fit together like puzzle pieces, simple colored continents"),
("G34","أحافير تدل على الانجراف","fossil skeletons of Mesosaurus and a fern leaf fossil on rock, textbook style"),
("G35","حيد وسط المحيط","a cutaway view of a mid-ocean ridge on the sea floor with magma rising and new dark rock forming, ocean water above"),
("G36","منطقة الغوص (أخدود)","a cross-section where the oceanic plate dives beneath a continental plate forming a deep trench and volcanoes, cutaway, no labels"),
("G37","تيارات الحمل في الوشاح","a cross-section of the Earth's mantle with large convection currents rising and sinking, colored layers, no labels"),
("G38","صدع سان أندرياس","an aerial view of a long straight fault line crossing a dry landscape with offset stream channels"),
("G39","جبال الهيمالايا","snow-capped Himalayan mountain range under blue sky, high folded peaks"),
("G40","الأخدود الصدعي (البحر الأحمر)","a rift valley with steep fault cliffs on both sides and a sea inlet in the middle, aerial view"),
("G41","ثوران بركاني","a volcano erupting at night with glowing lava fountains and an ash plume"),
("G42","مقطع في بركان","a cutaway cross-section of a volcano showing magma chamber, conduit, crater and lava flows, no labels"),
("G43","بركان درعي","a broad gently sloping shield volcano with lava flowing down the flank, wide landscape"),
("G44","بركان مركب","a tall steep stratovolcano with a snowy cone and ash cloud rising from the summit"),
("G45","تدفق الحمم","a river of red-hot lava flowing across dark rocks, close-up"),
("G46","السيزموغراف","a seismograph drum recorder with a pen tracing a jagged earthquake record on paper"),
("G47","أضرار زلزال","a collapsed building with cracked walls and rubble after an earthquake, no people"),
("G48","طبقات الأرض الداخلية","a cutaway of the Earth showing crust, mantle, liquid outer core and solid inner core as colored layers, no labels"),
]
M={"1-0":["G01"],"1-1":["G02","G03","G04"],"2-0":["G05","G06"],"2-1":["G07","G08","G09","G10"],
   "3-0":["G11","G12","G17"],"3-1":["G13","G14","G15","G16","G18","G11"],
   "4-0":["G30","G19","G20"],"4-1":["G19","G20","G21","G22"],"4-2":["G31","G32","G23"],"4-3":["G23","G24","G25","G26"],"4-4":["G27","G28","G29"],
   "5-0":["G33","G34"],"5-1":["G35","G37"],"5-2":["G36","G37","G38","G39","G40"],
   "6-0":["G41","G42"],"6-1":["G43","G44","G45","G41"],"6-2":["G48","G46"],"6-3":["G46"],"6-4":["G47"]}
def js():
    names={i:n.strip() for i,n,_ in G}
    f={k:{"d":[],"t":v} for k,v in M.items()}
    return ("// أسماء صور علوم الأرض والفضاء (الثالث الثانوي) وربطها بالدروس؛ الصور نفسها في pics-ess3.js (تُحمَّل عند اختيار العلوم)\n"
      "Object.assign(SC_PIC.names, "+json.dumps(names,ensure_ascii=False)+");\n"
      "Object.assign(SC_PIC.map['e3-1'] = SC_PIC.map['e3-1'] || {}, "+json.dumps(f,ensure_ascii=False)+");\n")
def md():
    o=["# برومتات صور علوم الأرض والفضاء — الثالث الثانوي، الجزء الأول (٤٨ صورة في ٤ لوحات)\n","## طريقة العمل\n- لكل لوحة ١٢ صورة (٤ أعمدة × ٣ صفوف) بترتيب ثابت من اليسار إلى اليمين صفًّا صفًّا. **الترتيب مهم**.\n- بلا أي كتابة أو أرقام أو أسهم، وخلفية بيضاء.\n- ولّد كل لوحة مرتين: ملوّنة، ثم أبيض وأسود (خطوط سوداء على أبيض للطباعة).\n"]
    o.append(f"\n### الأسلوب الموحّد\n```\n{style('earth science and astronomy')}\n```\n")
    for b in range(4):
        t="ABCD"[b]; o.append(f"\n## اللوحة {t} (شبكة 4×3)\n\n```\n[الأسلوب الموحّد] A 4-column by 3-row grid, 12 separate subjects in this exact order, left to right, top row first:")
        for k,(i,n,d) in enumerate(G[b*12:(b+1)*12]): o.append(f"{k+1}. {d}")
        o.append("```\n\n| # | المعرّف | الاسم |\n|---|---|---|")
        for k,(i,n,d) in enumerate(G[b*12:(b+1)*12]): o.append(f"| {k+1} | {i} | {n.strip()} |")
    return "\n".join(o)+"\n"
if __name__=="__main__":
    root=os.path.join(os.path.dirname(__file__),"..","..")
    open(os.path.join(root,"src/data/sc_pic_ess3.js"),"w").write(js())
    open(os.path.join(root,"ess3_image_prompts.md"),"w").write(md())
    for f in ("pics-ess3.js","pics-ess3-bw.js"):
        fp=os.path.join(root,f)
        if not os.path.exists(fp): open(fp,"w").write("/* صور علوم الأرض والفضاء: تُضاف هنا بعد استلام اللوحات */\n")
