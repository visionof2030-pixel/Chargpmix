import json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import bio1,chem1,math1
d={**bio1.build(),**chem1.build()}
open(os.path.join(os.path.dirname(__file__),"..","..","src/data/sc_specs_sec.js"),"w").write("// مقررات المرحلة الثانوية (نظام المسارات) — تُولَّد من tools/specs/*.py (python3 tools/specs/gen.py)\nObject.assign(SC_SPECS, "+json.dumps(d,ensure_ascii=False)+");\n")
m=math1.build()
open(os.path.join(os.path.dirname(__file__),"..","..","src/data/math_specs_sec.js"),"w").write("// مقررات رياضيات المرحلة الثانوية (نظام المسارات) — تُولَّد من tools/specs/math1.py\nObject.assign(MATH_SPECS, "+json.dumps(m,ensure_ascii=False)+");\n")
