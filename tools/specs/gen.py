import json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import bio1,chem1,math1,bio2,chem2,phys2,math2,chem3,phys3,math3,ess3
d={**bio1.build(),**chem1.build(),**bio2.build(),**chem2.build(),**phys2.build(),**chem3.build(),**phys3.build(),**ess3.build()}
open(os.path.join(os.path.dirname(__file__),"..","..","src/data/sc_specs_sec.js"),"w").write("// مقررات المرحلة الثانوية (نظام المسارات) — تُولَّد من tools/specs/*.py (python3 tools/specs/gen.py)\nObject.assign(SC_SPECS, "+json.dumps(d,ensure_ascii=False)+");\n")
m={**math1.build(),**math2.build(),**math3.build()}
open(os.path.join(os.path.dirname(__file__),"..","..","src/data/math_specs_sec.js"),"w").write("// مقررات رياضيات المرحلة الثانوية (نظام المسارات) — تُولَّد من tools/specs/math1.py\nObject.assign(MATH_SPECS, "+json.dumps(m,ensure_ascii=False)+");\n")
