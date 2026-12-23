// بنك حقائق فيزياء 2 (الفصل الأول): البنية نفسها لبنك كيمياء 3، وأهداف كل فكرة مكتوبة معها. الفحص: node tools/banks/check.js
SC_BANKS['x2-1'] = scBankMake({
  a: ((module) => { /*@@include data/bank_x2/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_x2/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_x2/c.js@@*/
    return module.exports; })({}),
  v: [((module) => { /*@@include data/bank_x2/v.js@@*/
    return module.exports; })({})],
  p: [((module) => { /*@@include data/bank_x2/p.js@@*/
    return module.exports; })({})],
  x: [((module) => { /*@@include data/bank_x2/x.js@@*/
    return module.exports; })({})],
  def: true, nd: 'Gconst gsurf vorb recoil',
  num: ((module) => { /*@@include data/bank_x2/num.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'extf intf;extf isol;favg impth impul;recoil explo;kep1 kep2 kep3 focus;kep2 winter;univ Gconst equalF weigh gsurf gfield;gfield gsurf;acen fcen ucm perio;perio rpm;vorb escv;wless weigh;angd radian;omega alpha rpm vtan vorb;alpha n2rot;torque lever n2rot;inert imass;inert n2rot;angmom angcon mom conmom;equil stabeq unstab neutr;com cog;stabeq neutr unstab;mom impul impth;impul conmom;conmom isol closed;isol closed sysE;elasc inelc explo;work power watt joule energy;weth work kinet;impth weth;smach leverm pulley wedge screw whax incl compm;incl wedge screw;mecad ima effic;gpe refl epe mechE;therm5 thermE temp heatq;chemE nucE radE energy;consE law1 consM;consM mechE;weth consM;acen vtan;fcen weigh;mechE kinet;mom kinet;angcon conmom;vtan vorb;consE energy;temp eqth kelv absz;kelv absz;spech heatq latent;condu convec radi;fusion vapor latent;meltp boilp fusion;law1 law2 entropy;hengine fridge;calor eqth;heatq thermE energy therm5',
  // أفكار يكشف نص إحداها إجابة الأخرى: لا تجتمعان في اختبار ما دام غيرهما متاحًا
  hint: 'extf intf isol;kep1 focus;vtan angd;mom momke;impth impul;therm5 lost;consE law1;screw incl;weth joule;kep3 kepT kepR;kep2 winter;univ Fgrav Fscale;gsurf gscale;cut planet;vorb Torb;angd rider;vtan rider;omega rpm;torque lever door torang;inert ramp;angcon skate;equil eqF seesaw;stabeq unstab neutr eqtyp;cog stabi lean;impth dpnum;favg airbag crump hamm;dpnum bncf;isol earths;conmom stick coll2;recoil gun kickm pushoff;gun walkb;elasc inelc keloss equalm;work workang perp negw;weth wfin stopd;momke kinet;mecad levF ima;nomult effic incl;gpe peh refl;mechE kepe;kepetr halfway consM;fallv slope pendu;fric lost open5;coast riseh;chemE conv;spech waterc whyhc;heatq dT;mixw calm calor;condu therme;fusion icewat;vapor evapc;law1 law1b;law2 spont mixhot no100;hengine no100;entropy mixhot;eqth spont',
});
