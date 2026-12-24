// بنك حقائق الدراسات الاجتماعية أول متوسط (الفصل الدراسي الأول). الفحص: node tools/banks/check.js
SC_BANKS['so1-1'] = scBankMake({
  def: true, wt: true,
  a: ((module) => { /*@@include data/bank_so1a/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_so1a/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_so1a/c.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_so1a/w.js@@*/
    return module.exports; })({}),
  p: [((module) => { /*@@include data/bank_so1a/p.js@@*/
    return module.exports; })({})],
  num: {},
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'kawn majar tabban;shams kawkab;shuhub nayzk;kuwyk kawkab;qutbi istiwa;tul greenw;ard istwa sartan jady;tul ard shabka;yawmia sanawia;inqshit inqsayf itidalr;qarrah muhit sath;nabat rafid misr seen;rafid sumer akkad ashur kald hamur;misr hiro;wizara imara;baytmal zimam kharaj diwan;jund kharaj mazalim zimam diwan;asas shurta;tafsir hadith fiqh;tarikh jugh;takht jadwal awlaw;majus hanif hubal;kahana tiyara;hadira badiya;halima khadija;fudul aqaba1 aqaba2 wathiqa hudayb;ghazwa sariya badr uhud khandaq;hudayb fath wufud;muakhat wathiqa;wadaa fath wufud;ghish itqan;tawadu rifq;wahy aqaba1',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'tarteeb akbar ardrt kawkab khasai;qutbi istiwa abaad;yawmia sanawia nataij;fusul sanawia;nisf inqshit inqsayf itidalr taamud;nisab qarrah muhit akbr;istwa sartan jady harara taamud;tul greenw zaman mintzmn;diwan nashdiw jund kharaj;barid baridtat;kafala mawlid walidah;badiyah2 halima;wahy khadija awail;aqaba1 aqaba2;badr uhud rumat tartghaz nisba khandaq mashwara;hudayb fath afw;wadaa asmaa tartib2;ukaz muallaq;takht ahdaf natayij;hijra fawaidh yathrib sira tartdawa;ziraa tanaw;tijara nashr',
});
