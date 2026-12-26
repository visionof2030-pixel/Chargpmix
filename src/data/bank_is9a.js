// بنك حقائق الدراسات الإسلامية أول ابتدائي (الفصل الدراسي الأول). الفحص: node tools/banks/check.js
SC_BANKS['is9-1'] = scBankMake({
  def: true, wt: true, w: ' ',
  a: ((module) => { /*@@include data/bank_is9a/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_is9a/b.js@@*/
    return module.exports; })({}),
  p: [((module) => { /*@@include data/bank_is9a/p.js@@*/
    return module.exports; })({})],
  num: {},
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'rabbi9 khaliq9;rabbi9 razzaq9;rabbi9 munim9;nabiyyi9 sadiqamin;sayyiban9 manasayyib;hamdtaam shukr9;kalamallah mushaf9;istiadha9 duadukhul9;abunabi jaddnabi;tahiyaislam radd9;walidan9 afdalamal;rijlyusra yadyusra9;qadammaksura rahimun9;kalamallah ajrharf;ayn9 udhun9 munim9;maasabun nadhafaiman;istiadha9 basmala9;dini9 nadhafaiman',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'maa31 niamsura;maa31 niam9;salah31 amthilaibada9;salah31 budun9;niamsura ayn9;niamsura udhun9;niamsura niam9;rabbi9 dini9 nabiyyi9 umurthalatha saada9 ayyusual yajibmarifa;khaliq9 samaard khalqhayawan dalilkhaliq;razzaq9 rizqtayr dalilrizq yarzuqman;munim9 ayn9 udhun9 niam9;ardbaadmatar ardbilamatar;yunzilmatar maatahur9;sayyiban9 manasayyib;limadhakhuliqna budun9;amthilaibada9 laysatibada;istiadha9 basmala9 tartibtilawa;abunabi jaddnabi;sadiqamin limadhasadiq;ashr9 ishrun9 thalathun9 aktharajr;tahiyaislam dukhulfasl;tariqjanna awsatabwab;afdalamal awwalafdal;amthilabirr9 tasnifbirr;duadukhul9 ghufranak9 rijlyusra rijlyumna qarindukhul tartibhaja;ansit9 tasniftilawa;baqayataam tasnifniam;tiflyabath tasnifmushaf;huquqmuallim tasniffasl;musaadaumm amthilabirr9',
});
