// بنك حقائق علوم أول متوسط (الفصل الدراسي الثاني): يغطي أيضًا قارن وعرّف وصنّف ورتّب والتجربة. الفحص: node tools/banks/check.js
SC_BANKS['m1-2'] = scBankMake({
  def: true,
  a: ((module) => { /*@@include data/bank_m1b/a.js@@*/
    return module.exports; })({}),
  b: ((module) => { /*@@include data/bank_m1b/b.js@@*/
    return module.exports; })({}),
  c: ((module) => { /*@@include data/bank_m1b/c.js@@*/
    return module.exports; })({}),
  w: ((module) => { /*@@include data/bank_m1b/w.js@@*/
    return module.exports; })({}),
  num: ((module) => { /*@@include data/bank_m1b/num.js@@*/
    return module.exports; })({}),
  // أفكار يتداخل وصفها: لا تجتمع في توصيل واحد ولا في خيارات سؤال مصطلح
  conf: 'atmo tropo;atmo ozone;tropo strato meso iono;strato ozone;weather windd;humid relhum dewp;cond convh radi;windd anem corio;cloudh cumnim;press highp;precip wcycle;amass front;front cfront wfront sfront;highp lowp;thund light thunder cumnim;light thunder;torn hurr;thund torn hurr;rot revol season;phase full newm;soleg lunec;soleg newm;lunec full;au ly;inner merc venus mars;merc venus mars jup satu uran nept;aster comet meteor;sols galax milky;spec radio;refr refl radio hubble;nebula medstar whited superg bhole;galax milky const;expand galax;cellb tissue;cellb bact;memb cwall;cyto cellb;nucle dna;mito cresp;chlo photo;photo cresp;tissue organb system;muscc nervc fatc skinc;symr symb asym;animal invert;spong flag;cnid sting;flatw tape;flatw roundw annel;moll mant radula;openc closc;crop gizz;arth insec arac crust2;exosk molt;cmeta imeta;gills spir;echin tube;chord verte;ecto endo;fish bonyf jawl cartf;fish verte;bonyf swim;amph rept;amph frog;hiber estiv;rept amegg;bird contour down;contour down;mamm mglan;monot marsu place;place placen;mamm place monot marsu;ecosys biosph;ecosys commu;ecol ecosys;biot abiot;popu commu;popu pdens;limit comp;comp pred;mutu comme paras;pred paras;niche habit;produ consu decom;fchain fweb;fchain produ;natres renew nonren;renew nonren;conse reduce;pollu wpoll apoll acid;landf solidw hazw;reduce reuse recyc;recyc compost;hybrid conse;hazw pollu',
  // أفكار يكشف نص إحداها إجابة الأخرى
  hint: 'airmix co2;ozone strato;tropo strato meso iono;cond convh radi;press hilo;windd hilo corio;dewp relhum humid;cumnim thund;cloudh cloudt;wcycle precip cloudt;cfront wfront sfront front;highp lowp;light thunder;torn hurr;rot revol season;phase full newm;soleg lunec;moonr phase;merc venus inner;mars jup aster inner;satu uran nept inner;refr refl;radio hubble;spec sound;color medstar;nebula medstar whited superg bhole;galax milky;const milky;au ly;cwall chlo plan;nucle dna;mito cresp photo;chlo photo plcel;tissue organb system levels;muscc nervc fatc skinc shape;hooke cellb cthe;symr symb asym;spong flag spcn;cnid sting spcn;tape flatw;roundw flatw;moll mtype;mant radula;openc closc;crop gizz annel;exosk molt;insec arac arth;cmeta imeta;bonyf cartf jawl swim;ecto endo;hiber estiv;frog amph;amegg rept;contour down fcol bfly;monot marsu place;place placen;mglan mamm;hair mamm;teeth omni;ecosys biosph;biot abiot;sun produ;popu commu pdens;mutu comme paras pred;niche habit;produ consu decom fchain;fchain fweb eloss;renew nonren natres;watren renew;windp renew;reduce reuse recyc;hazw landf;apoll carx protect;acid pollu;conse hybrid',
});
