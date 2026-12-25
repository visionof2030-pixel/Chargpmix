// بنك حقائق الدراسات الاجتماعية رابع ابتدائي (الفصل الدراسي الأول). الفحص: node tools/banks/check.js
SC_BANKS['so4-1'] = scBankMake({
  def: true, wt: true,
  a: ((module) => { /*@@include data/bank_so4a/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_so4a/b.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_so4a/w.js@@*/
    return module.exports; })({}),
  p: [],
  num: ((module) => { /*@@include data/bank_so4a/num.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'huwiya thaqafa watan;hukuma nizamasasi;alam yawmalam shiar;tasis watani;watani wahda;tarikh muarrikh dirasat;adilla masadir awwalia thanawia;jughrafia jughrafi tabiiya bashariya;makan unwan khariita;bia fitriya mahmiya;takayyuf tadil;istirad tasdir haraka tabadul;nashat intaj sila daruriya;mawarid bashariyam tabiiyam rasmal;muntij bashariyam;tabadul muqayada;iddikhar tarshid;mustahlik nashat;jughrafia dirasat',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'dirasat furu nisbasual takhassus;tarikh asilatarikh nisbasual;jughrafia asilajughrafi nisbasual;thaqafa mukawwinathaqafa;asasdawla wasfmakan;hukuma khadamat istintajhukm;nizamhukm qiyada;alam ihtiramalam illattankis rumuzwatania shiar;tasis watani yawmalam rumuzwatania tarikhahdath aqdam tartahdath;istirdad tarikhahdath tartahdath aqdam faraqsanawat tahlilhadath;adilla muarrikhshurta muarrikh;awwalia thanawia amthilaawwalia tamyizmasdar diqqamasdar kitabaqadima masadir;ishaa mawqifishaa diqqamasdar;sabab natija sababnatija tasnifsabab;wahda nataijtawhid tasnifsabab illattawhid watani;khatzamani fawaidkhat illattartib;tabiiya bashariya tasnifjughrafia jughrafia;asliya fariya tasnifjihat;khariita kharitajoogle mawqifqibla;unwan wasfmakan;haramain wasfmakan;takayyuf tadil takayyuftadil;mahmiya illatmahmiya fitriya;tasahhur taamulbia;istirad tasdir sadirat tasnifharaka qarinsadir;haraka tasnifharaka;sila daruriya tasnifsila;intaj tasnifintaj;mawarid bashariyam tabiiyam rasmal tasnifmawarid;muntij mustahlik illattarshid;iddikhar tarshid mawqifmal illattarshid hisabiddikhar;tabadul muqayada amthilatabadul muntajwatani;umla bankmarkazi wasaildaf;muntajwatani illatmuntaj;qaraat mawqialam'
});
