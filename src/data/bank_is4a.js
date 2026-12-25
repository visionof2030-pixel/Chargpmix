// بنك حقائق الدراسات الإسلامية رابع ابتدائي (الفصل الدراسي الأول). الفحص: node tools/banks/check.js
SC_BANKS['is4-1'] = scBankMake({
  def: true, wt: true,
  a: ((module) => { /*@@include data/bank_is4a/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_is4a/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_is4a/c.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_is4a/w.js@@*/
    return module.exports; })({}),
  p: [],
  num: {},
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'tawhid4 fitra;tawhid4 uluhiya;tawhid4 rububiya;tawhid4 asmasifat;ibada4 zahira;ibada4 batina;ibada4 rajaa;batina rajaa;ibada4 ikhlas4;sunan tayamun;najis rakid;aisha4 abuhurayra4;tartib tayamun',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'tawhid4 anwatawhid illattarabut ismuluhiya;anwatawhid asmasifat;tasnifayat mithaltawhid;rububiya mithaltawhid;uluhiya ismuluhiya mithaltawhid farqtawhid;rububiya farqtawhid;fitra dalilfitra;iqrar istidlalrububiya illatiqrar mawqifmushrikin illathukm;istidlaluluhiya mawqifuluhiya;ahamiya istidlalahamiya yabudun;hukmsarf illathukm;ibada4 amthilabatina;arkanibada dalilarkan mawqifarkan rajaa;zahira batina tasnifibada4 amthilabatina aqwalamal;shurutqabul4 ikhlas4 mutabaa4 dalilshart mawqifshart illatqabul;asmanabi illatamin4;nasab4 tartnasab kafala;rawibara awsafkhalqiya bain tasnifawsaf;dalailmahabba khalil mujizat;fadailnabi illatafdal;shafaa nailshafaa;rawisayyid mushaffa sayyid shafaa;abuhurayra4 illathifz;zuhd shukr;sifatbayt athathbayt qanaa;khadija4 fadailkhadija istintajhafsa;zawajkhadija illatkhadija;aisha4 fadailaisha istintajhafsa istinbataisha;hafsa4 fadailhafsa istintajhafsa;almuhammad illathubal;namadhijzawj mawafiqzawj dalilkhidma;liahlih rawikhayrukum ahl;ahl khidmatahl;rawianas uff qatt;qaimun rawianas;istintajrifq taamulummal;maddsaa illatisraf;maddsaa saa;aqsammaa tahur najis masadirtahur;khalittahir maraq illatkhalit;najis awsafnajasa;rakid daim illattalwith;tahur masadirtahur amthilanajis muqaranamaa;khalittahir illatkhalit;najis amthilanajis muqaranamaa;rakid illattalwith;adabhaja tasnifadab illatadab duakhala;hukmwudu tasnifhukm;shurutwudu illatshart tasnifhukm;furudwudu tartfurud fardsunna hududaadaa mawdiayah;tartib muwalat mawqiffurud mawdiayah;furudwudu mawqiffurud;sunan fardsunna tayamun illatsunan siwak;tartwudu bidayawudu tartfurud;nawaqid tasnifnawaqid mawqifnaqid illatnaqid;khuff jawrab sihhatmash;shurutmash sihhatmash illatmash;hukmmash illatmash;muddamash hisabmudda;mubtilatmash hisabmudda',
});
