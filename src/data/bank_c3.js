// بنك حقائق كيمياء 3 (الفصل الأول): الأفكار والصياغات المُراجَعة والقوالب الحسابية. الفحص: node tools/banks/check.js
SC_BANKS['c3-1'] = scBankMake({
  a: ((module) => { /*@@include data/bank_c3/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_c3/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_c3/c.js@@*/
    return module.exports; })({}),
  p: [((module) => { /*@@include data/bank_c3/p.js@@*/
    return module.exports; })({})],
  x: [((module) => { /*@@include data/bank_c3/x.js@@*/
    return module.exports; })({})],
  def: true, nd: 'rust lead lith drycell alum nacl water',
  num: ((module) => { /*@@include data/bank_c3/num.js@@*/
    return module.exports; })({}),
  v: [((module) => { /*@@include data/bank_c3/v1.js@@*/
    return module.exports; })({}), ((module) => { /*@@include data/bank_c3/v2.js@@*/
    return module.exports; })({}), ((module) => { /*@@include data/bank_c3/v3.js@@*/
    return module.exports; })({})],
  fx: ((module) => { /*@@include data/bank_c3/fx.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'isredox oxid reduc oxnum;rust oxid;second lead lith primary drycell;galv fuel drycell lead;protic strong arrh bl lewis;weak ka strong;oxid redag anode;reduc oxag cathode;boil freeze vapor osmo collig;henry solub;homog solv solvation;tyndall coll brown;susp homog coll;conc molarity molality molfrac pctmass;elyt nacl water plating alum;titr equiv indic;neut salthyd;ph poh kw;saturated unsat supersat',
  // أفكار يكشف نص إحداها إجابة الأخرى: لا تجتمعان في اختبار ما دام غيرهما متاحًا
  hint: 'agwhy oxag redag;chsum halfE;whocath anode cathode;battuse lith;recharge second;saltpred salthyd;ebal couple;ka kaexp;tyndall classmix;collstable classmix',
  // أهداف جدول المواصفات التي تقيسها كل فكرة (k معرفة، a تطبيق، r استدلال + ترتيب الهدف في الدرس)
  ob: 'homog k0,a0;susp k1,a0;coll k1,a0;tyndall k1;brown k1,r0;collstable r0;solv a1;classmix a0;conc k0;molarity k1,a0;molality k1,r0;molfrac k1;pctmass k0;nMol a0;dilution a1;MvsTemp r0;saturated k0,a0;unsat k0,a0;supersat k0,a0;solub k0,a0;henry k1,a1;gasT r0,k1;solidT r0,k1,a0;rate k1;like k0;solvation k0;collig k1;vapor k0;boil k0,a1;freeze k0,a1;osmo k0;electro r0,k1;arrh k0;bl k0,a0;lewis k0,a0;conj k1,a0;conjbase a0,k1;ampho r0,a0;abprop k0;protic k0,a1;strong k0;weak k0;strongbase k0;ka k0,a1;kaexp a0;kacmp a1;acidconj r0,k1;strvscon k0;kw k0,a0;ph k1,a0;phscale k1;poh k1,a0;tenfold r0;phstrong a1;hfromph a0;neut k0;titr k1,a0;equiv k1,a0;indic k1,a1;buffer k2;salthyd r0,k2;oxid k0,a1;reduc k0,a1;oxnum k1,a0;oxcalc a0;oxag k2,a1;redag k2,a1;agents a1;couple r0;isredox a1;half k0;halfO a1,k0;halfH a1,k0;halfE a1,k0;basic k0;electrons a1;oxmethod a0,k0;balcheck r0;galv k0;anode k0,a1;cathode k0,a1;bridge k0;eflow k0;sred k1;ecell a0;notation a1;spont r0;activity r0,k1;primary k0,a0;second k0,a0;drycell k1;lead k1,a1;lith k1,r0;fuel k0,r0;elyt k0,r0,a1;signs a1,a0;water k1,a0;nacl k1,a0;plating k1,a0;alum k1;purify k1,a0;agwhy r0,k2;rust a1;oxrule k1;chsum r0;ebal a1,k0;whocath a1,k1;battuse r0;recharge r0,a1;saltpred r0,k2',
});
