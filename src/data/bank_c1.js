// بنك حقائق كيمياء 1 (الفصل الأول): البنية نفسها لبنك كيمياء 2. الفحص: node tools/banks/check.js
SC_BANKS['c1-1'] = scBankMake({
  a: ((module) => { /*@@include data/bank_c1/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_c1/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_c1/c.js@@*/
    return module.exports; })({}),
  v: [((module) => { /*@@include data/bank_c1/v.js@@*/
    return module.exports; })({})],
  p: [((module) => { /*@@include data/bank_c1/p.js@@*/
    return module.exports; })({})],
  x: [((module) => { /*@@include data/bank_c1/x.js@@*/
    return module.exports; })({})],
  def: true, nd: 'demo arist strat thom avog1',
  num: ((module) => { /*@@include data/bank_c1/num.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'ozone strat cfc;massw weigh1;chem matter;scim observ hyp conclu;hyp theo slaw;theo model;qual quan;qual observ;indep depen contr;basicr applr techd;phyp phych;chemp chch;chch creac;inten phyp chemp exten;solid liquid gas vaporg;phasec phych subli;gas vaporg;mixt homo hetm;homo aqso;filt disti crys chrom subli;elem comp pure;elem atom;metal nonm semim;demo arist dalt atom;defp multp;elec cray betap;atom elem;prot nucl neut atno;thom ruth bohr cloud1;atno mano isot;amu avgm mano;radio decay nreac;alphap betap gammar;nreac creac;consma dalt;reactt prodt;synth decom combu singr doubr creac;fullion netion spect;aqso homo;precp prodt;mole avog1 reppar;reppar molec1 funit;convf avog1;molm amu avgm;cform empf1 molf1;pcomp1 empf1;molec1 cform molf1;orgch bioch inorg analy physc;safe lablab',
  // أفكار يكشف نص إحداها إجابة الأخرى: لا تجتمعان في اختبار ما دام غيرهما متاحًا
  hint: 'ozone ozloss;cfc ozloss weighr;massw massr weigh1;pvc1 phyp chemp;contr judge;indep eval12;depen eval12;hyp scim;ident densc;ident mpid;consma whymass;openc whymass;filt whysep;disti diswhy;chrom diswhy;comp whycomp;mixt cmpmx;daltm dalt;foil ruth;foil nucl;cathr cray;atno isoid;isot isoid;avgm whydec;avgc abund;penet alphap gammar;coeff subsc;balan wordeq;consma whybal;actser willr;spect whyspec;netion netw;precp preci drivf;partn molen;mole avog1;samemol mole;samemass gtoa;molm mmel;mtog gtom;gtoa atog;cmm cgtom;cgtom cgtop;pfrom pcomp2;pcomp1 cmpp;empf1 empd;molf1 empd;daltw dalt;coeff chemeq whybal;conclu scim;whybal daltm;radio decay nreac;balan synth creac combu;avog1 convf partn;bohr cloud1;consma daltm;molf1 cform;combu synth decom',
});
