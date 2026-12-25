// بنك حقائق الدراسات الإسلامية ثالث ابتدائي (الفصل الدراسي الأول). الفحص: node tools/banks/check.js
SC_BANKS['is7-1'] = scBankMake({
  def: true, wt: true,
  a: ((module) => { /*@@include data/bank_is7a/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_is7a/b.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_is7a/w.js@@*/
    return module.exports; })({}),
  p: [],
  num: {},
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'islam7 arkanislam7;iman7 ihsan7;istinja istijmar;tahara7 najasa7;tayammum7 turabtahir;waqtmaghrib shafaq7;waqtisha shafaq7;waqtzuhr zawal;itazakah iddikhar;ramadan7 sawm7;ramadan7 tarawih7;shahadatan lailaha;shahadatan tawhid7;lailaha tawhid7;hajj7 duyuf;hajj7 mabrur;iqamsalah nida7;iqamsalah jamaa7;masajid jamaa7',
  // أفكار يكشف نص بعضها إجابة بعض
  hint: 'maratib7 islam7 iman7 ihsan7 tasnifmaratib mawqifmaratib amthilamaratib atharihsan7;arkanislam7 tartibarkan dalilarkan7 shahadatan salahazama itazakah ramadan7 hajj7 mawqifrukn aalam;lailaha dalillailaha illatibada7 tawhid7;fadlkalima lailaha;tatadamman tatbiqtaa muhammadrasul dalilrasul;amarnaha tatbiqtaa;iqamsalah rakaat tartibsalawat mathalnahr dalilsalah;itazakah mustahiq fadlzakah illatzakah dalilzakah;sawm7 mawqifsawm kutiba7;ramadan7 tarawih7 fadlsawm;hajj7 hukmhajj dalilhajj mabrur ijtimahajj;duyuf juhud;duakhala7 duamasjid7 duamanzil;rijlkhala rijlmasjid tasnifadab7;qiblahaja istitar kalamhaja tasnifadab7 dhikrkhala;amakin illatamakin tasnifadab7;istinja istijmar farqistinja mawqifistijmar;ashyatanadhuf shurutmanadil mawqifistijmar;najasa7 mawadiizala mawqiftariq aarabi dalilthiyab taharamusalla;tayammum7 turabtahir tarttayammum sifattayammum7 mawqiftayammum daliltayammum hikmattayammum halattayammum7;makanasalah hukmsalah mawqifsalah7 fadlmuhafaza salahazama;adadshurut tamyiz aql tahara7 satrawra istiqbal niyyah7 dalilzina dalilwaqt7 mawqifshurut7 mawqifwaqt7 illatshurut7;waqtfajr waqtzuhr waqtasr waqtmaghrib waqtisha shafaq7 zawal mawqifwaqt7;tahiyya7 aamalmasjid;nazafamasjid illatbasal masajid;jamaa7 hukmjamaa7 hadithaama;nida7 mawqifjamaa7',
});
