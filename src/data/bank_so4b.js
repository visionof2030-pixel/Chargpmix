// بنك حقائق الدراسات الاجتماعية رابع ابتدائي (الفصل الدراسي الثاني). الفحص: node tools/banks/check.js
SC_BANKS['so4-2'] = scBankMake({
  def: true, wt: true,
  a: ((module) => { /*@@include data/bank_so4b/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_so4b/b.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_so4b/w.js@@*/
    return module.exports; })({}),
  p: [],
  num: ((module) => { /*@@include data/bank_so4b/num.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'shaklard shamsiya;yabisa qarra;jabal hadba;hadba sahl;sahl sahra;waha sahra;jazira shibhjazira;qamar sanaqamariya;kusuf khusuf;kharita raqmiya;ittijah miftah;usra mujtama;huquq masuliya;masuliya salih;baida baqiya;athar hadara mathaf;isra miraj;muhajirun ansar;wathiqa ansar',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'shamsiya tartkawakib;shaklard tartkawakib;jadhibiya tartkawakib;yabisa maa tasnifsath;qarra illatsukkan;jabal hadba sahl waha sahra wadi jazira shibhjazira tasnifsath mawqifwadi;sahra illatsukkan;mihwar hawlshams muqaranadawaran illatfusul;fusul muqaranadawaran hawlshams illatfusul;qamar illatqamar;kusuf khusuf maddjazr tartqamar;sanaqamariya tartqamar;unwankharita miftah miqyas itar ittijah anasirkharita istikhdamkharita;miqyas masafamiqyas;raqmiya istikhdamkharita;usra mujtama;huquq masuliya tasnifhuquq illatmasuliya;masuliyaraqmiya illatmasuliya;jamai fawaidjamai khutuwatjamai;awamilnajah khutuwatjamai;rihlatan muqaranarihla illatrihla;mawqishibh muqaranarihla;lughaarabiya illatrihla;baida baqiya tasnifarab;akhlaqarab tasnifarab;hanifiya tasnifarab;siyasaarab illathurub;iqtisadarab illathurub;qibla qiblatain;masajid wajibhujjaj qiblatain;athar illatathar mawqifathar;mawaqiathar baida;adam iblis illatnuh;nuh tartnuh qiyamnuh illatnuh mujiza;ululazm adam nuh ibrahim musa isa;kutub nisbanbiya;ibrahim zamzam nisbanbiya illatanbiya;musa tartmusa nisbanbiya illatanbiya kutub;isa nisbanbiya kutub;adam ibrahim;nasha tartnasha illatamin khadija;mawlid tartnasha nasab;sadiqamin illatamin tartnasha;khadija tartnasha sabiqun;wahy muqaranaisra illathabasha tarthijra;habasha illathabasha muqaranaisra;isra miraj muqaranaisra;hijra tarthijra illathijra taqwim;aamalmadina tarthijra illathijra wathiqa;muhajirun ansar tarthijra illathijra aamalmadina;badr uhud khandaq hudaybiya fathmakka tartghazawat illatghazawat;hijra masajid;mathaf mawqifathar'
});
