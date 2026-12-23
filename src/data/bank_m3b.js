// بنك حقائق علوم ثالث متوسط (الفصل الدراسي الثاني): من كتاب الطالب. الفحص: node tools/banks/check.js
SC_BANKS['m3-2'] = scBankMake({
  def: true,
  a: ((module) => { /*@@include data/bank_m3b/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_m3b/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_m3b/c.js@@*/
    return module.exports; })({}),
  p: [((module) => { /*@@include data/bank_m3b/p.js@@*/
    return module.exports; })({})],
  num: ((module) => { /*@@include data/bank_m3b/num.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'cloud nucl electr level;period group;noble halog alkal;ion ionic;ionic coval metalb polar nonpol double triple;coval polar nonpol double triple;molec comp;formu equat;physc chemc react;reacta produ;equat balan coeff;balan mcons;exo endo;activ rate;inhib catal enzym;dist displ refp;speed avgsp insts veloc accel;massk weigh inert;inert momen newt1;momen pcons;force netf balf weigh;frict fstat fslid froll airres;newt1 newt2 newt3;freef wless;airres termv;charge static;condu insul semic superc;efield induc;curr circ dc ac;volt batt resis;ohm epow;series parall;fuse breakr;poles mfield domain;mfield msph;elmag motor gener transf;ammet voltm;dc ac;insts termv',
  // أفكار يكشف نص إحداها إجابة الأخرى
  hint: 'cloud electr nucl;electr neutra ion;level maxel fill;fill dot;period group;group noble halog alkal;noble stab;stab bond;ion ionic;ionic coval metalb;coval molec double triple polar nonpol;comp formu formr;physc chemc signs react;reacta produ equat;equat balan coeff;mcons balan;exo endo burn coldp;activ collis;rate measr;tempr conc surf;inhib catal enzym conver;motion refp;dist displ;speed timed avgsp insts veloc;veloc curve accway;dtgr vtgr;accel accst posneg accway vtgr;massk weigh;inert newt1;momen momc pcons predc coltyp pext;force netf balf;balf newt1;frict fstat fslid froll;newt2 n2f;weigh gravd;fdir centr;airres termv;newt3 pairf react3 rocket earthm;freef wless;charge static eforce;static disch;condu insul semic;efield induc;disch lightn;curr circ;curr units11 resis volt;volt batt;ohm ohmi;series parall;fuse breakr;epow kwh units11;safel lightn;magnet poles;mfield mlines;domain msrc;earthf msph compas;msph auror;elmag emuse wiref msrc;ammet voltm units11;motor gener;gener dc ac;transf hvolt;superc mri',
});
