// بنك حقائق الدراسات الاجتماعية ثالث متوسط (الفصل الدراسي الثاني). الفحص: node tools/banks/check.js
SC_BANKS['so3-2'] = scBankMake({
  def: true, wt: true,
  a: ((module) => { /*@@include data/bank_so3b/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_so3b/b.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_so3b/w.js@@*/
    return module.exports; })({}),
  p: [],
  num: {},
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'usus dini tarikhi tanmawi duwalsaudia;hawiya muqawimatmith intima intimawala;tasis yawmwatani yawmalam duwalsaudia asimaawal;awsima darajat awsimamajal;kharita jawiya farqkh tubu3;tabiiya3 bashariya3 tubu3 tasnifkh;jawiya raasiya maila istishar;tawjih ittijah;raf tawqi;ilmmisaha raf tawqi mustawiya;mustawiya tafsiliya;amal intaj;iqtisad amal intaj;ard talab ardtalab;bitala3 haykaliya ikhtiyariya muqannaa wazifiya anwabitala;masuliya dhatiya ijtimaiya3 wataniya3 tasnifmas;muwatinsalih intimawala wataniya3;tatawu mutatawi fardi muassasi tasniftat;ithar sifatmith;takatuf kunawna waqar itam baramijmith muassasi;itqan usamal;ijtimaiya3 tatawu',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'usus dini tarikhi tanmawi;asimaawal tarikhi duwalsaudia tasis;hawiya muqawimatmith;muhaddidat muhaddidatmith;yawmwatani asbabwatani;tankis wajibalam;darajat awsima;tabiiya3 bashariya3 tasnifkh;miqyas3 hisabmiqyas naqs;ittijah tawjih;raasiya maila;farqkh jawiya;aqsamgps gps;raf tawqi;jiodisi mustawiya;mubadara injaz;khutuwatinjaz awamilinjaz;itqan usamal;iqtisad awamiliqt;ard talab ardtalab;naftdakhl atharnaft;bitala3 sababbitala atharbitala;haykaliya ikhtiyariya muqannaa wazifiya anwabitala;tadakhum hulultadakhum;dhatiya ijtimaiya3 wataniya3 tasnifmas;huquqwajib muqimun himayaintima;intimawala fawaidintima himayaintima;dhawq sulukdhawq usdhawq;laihadhawq dhawq athardhawq;tatawu mutatawi;ithar sifatmith;dawabittat athartat;fawaidtat athartat;fardi muassasi tasniftat;kunawna waqar itam takatuf baramijmith;majalattat mubadarattat',
});
