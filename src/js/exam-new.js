/* exam-New: تحسينات واجهة فقط — لا تغيّر منطق التطبيق */
(function(){
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    // عنوان الصفحة
    var h=document.querySelector('#setup .intro h1');
    if(h){h.innerHTML='ابنِ اختبارك<u>.</u>'}
    var p=document.querySelector('#setup .intro p');
    if(p){p.innerHTML='طوبةً فوق طوبة: المرحلة والمادة، ثم الصف، ثم الوحدات. نعدّ الاختبار <b>وفق جدول المواصفات</b> المعتمد.'}
    // أسماء المراحل في الشريط
    ['st1','st2','st3'].forEach(function(id){var e=document.getElementById(id);if(e){var t=e.querySelector('span:not(:first-child)')||e.lastElementChild;e.setAttribute('data-t',t?t.textContent:'')}});
    // المرحلة ثم المادة ثم الصف: جدار المواد يتبع المرحلة، وقوائم الصفوف تُرشَّح بحسب المرحلة (والمادة في العلوم الثانوية)
    var sel=document.getElementById('subjSel');
    if(sel){
      var SEL={en:'grade',math:'mgrade',ar:'agrade',sc:'sgrade'};
      var STAGES=[['P','الابتدائية'],['M','المتوسطة'],['S','الثانوية']];
      var SUBJ={ // المواد بحسب المرحلة: [اسم, المفتاح, حرف العلوم]
        P:[['اللغة الإنجليزية','en'],['الرياضيات','math'],['لغتي','ar'],['العلوم','sc','p'],['الدراسات الاجتماعية','sc','so'],['المهارات الرقمية','sc','dg'],['الدراسات الإسلامية','sc','is']],
        M:[['اللغة الإنجليزية','en'],['الرياضيات','math'],['لغتي','ar'],['العلوم','sc','m'],['الدراسات الاجتماعية','sc','so'],['المهارات الرقمية','sc','dg'],['الدراسات الإسلامية','sc','is']],
        S:[['اللغة الإنجليزية','en'],['الرياضيات','math'],['اللغة العربية','ar'],['الأحياء','sc','b'],['الكيمياء','sc','c'],['الفيزياء','sc','x'],['علوم الأرض والفضاء','sc','e']]};
      function stageOf(sj,g){g=g||'';
        if(sj==='en')return /^(wc|tg)/.test(g)?'P':/^sg/.test(g)?'M':'S';
        if(sj==='math')return /^[pg]/.test(g)?'P':/^m[123]$/.test(g)?'M':'S';
        if(sj==='ar')return /^[pg]/.test(g)?'P':/^m/.test(g)?'M':'S';
        return /^[pg]|^(so|dg|is)[4-8]/.test(g)?'P':/^(m|so|dg|is)/.test(g)?'M':'S'}
      function lt(v){return /^(so|dg|is)/.test(v||'')?v.slice(0,2):/^[pg]/.test(v||'')?'p':(v||'')[0]} // حرف مادة محرك العلوم
      var gsel=function(sj){return document.getElementById(SEL[sj])};
      var ALL={};Object.keys(SEL).forEach(function(k){var g=gsel(k);ALL[k]=[].map.call(g.options,function(o){return[o.value,o.textContent]})});
      var cur={st:null,sc:null}; // المرحلة الحالية وحرف العلوم الثانوية
      function keep(sj,st,sc){return ALL[sj].filter(function(o){if(stageOf(sj,o[0])!==st)return false;return !(sj==='sc'&&sc&&lt(o[0])!==sc)})}
      function fill(sj,st,sc){var g=gsel(sj),v=g.value,l=keep(sj,st,sc);
        if(!l.length)return;
        var same=g.options.length===l.length&&l.every(function(o,i){return g.options[i].value===o[0]});
        if(!same){g.innerHTML='';l.forEach(function(o){var e=document.createElement('option');e.value=o[0];e.textContent=o[1];g.appendChild(e)})}
        if(!l.some(function(o){return o[0]===v})){g.value=l[0][0];return true}
        g.value=v;return false}
      // ضبط الصف برمجياً (من مكتبة محفوظة مثلاً) على قيمة خارج القائمة المرشّحة: نعيد القائمة كاملة ثم نرشّح من جديد
      Object.keys(SEL).forEach(function(sj){var g=gsel(sj),d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
        Object.defineProperty(g,'value',{configurable:true,get:function(){return d.get.call(g)},set:function(v){
          if(!ALL[sj].some(function(o){return o[0]===v})||[].some.call(g.options,function(o){return o.value===v})){d.set.call(g,v);return}
          g.innerHTML='';ALL[sj].forEach(function(o){var e=document.createElement('option');e.value=o[0];e.textContent=o[1];g.appendChild(e)});d.set.call(g,v);
          if(sel.value===sj)setTimeout(sync,0)}})});
      var seg=document.createElement('div');seg.className='seg';seg.id='stageSeg';seg.style.marginBottom='10px';
      STAGES.forEach(function(x){var b=document.createElement('button');b.type='button';b.dataset.v=x[0];b.textContent=x[1];
        b.onclick=function(){setStage(x[0])};seg.appendChild(b)});
      var wall=document.createElement('div');wall.id='brickWall';
      function fire(el){el.dispatchEvent(new Event('change',{bubbles:true}))}
      function subjOf(st,sj,sc){var l=SUBJ[st];for(var i=0;i<l.length;i++){if(l[i][1]===sj&&(!l[i][2]||l[i][2]===sc))return l[i]}return null}
      function build(){
        wall.innerHTML='';var l=SUBJ[cur.st];
        for(var i=0;i<l.length;i+=2){var r=document.createElement('div');r.className='r'+((i/2)%2?' off':'');
          l.slice(i,i+2).forEach(function(x,ci){var b=document.createElement('button');b.type='button';b.dataset.v=x[1];if(x[2])b.dataset.sc=x[2];b.textContent=x[0];
            if((i/2+ci)%2===0)b.className='w';b.onclick=function(){pick(x)};r.appendChild(b)});wall.appendChild(r)}
        paint()}
      function paint(){[].forEach.call(wall.querySelectorAll('button'),function(b){b.classList.toggle('sel',b.dataset.v===sel.value&&(!b.dataset.sc||b.dataset.sc===cur.sc))});
        [].forEach.call(seg.querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.v===cur.st)})}
      function pick(x){var sj=x[1];if(sj==='sc'&&x[2])cur.sc=x[2];
        var ch=sel.value!==sj;sel.value=sj;
        var gch=fill(sj,cur.st,cur.sc);
        if(ch)fire(sel);if(gch||ch)fire(gsel(sj));paint()}
      function setStage(st){
        cur.st=st;var sj=sel.value;
        if(!subjOf(st,sj,cur.sc)){var f=SUBJ[st].filter(function(x){return x[1]===sj})[0]||SUBJ[st][0];sj=f[1];if(f[2])cur.sc=f[2]}
        else if(sj==='sc'&&st==='S'&&!cur.sc){cur.sc=lt(gsel('sc').value||'b')}
        build();var ch=sel.value!==sj;sel.value=sj;
        var gch=fill(sj,st,cur.sc);
        if(ch)fire(sel);if(gch||ch)fire(gsel(sj));paint()}
      function sync(){ // مزامنة المرحلة والمادة مع القيم الحالية (تُحفظ/تُستعاد أو تتغير برمجياً)
        var sj=sel.value;if(!SEL[sj])return;var g=gsel(sj),v=g.value;
        var st=stageOf(sj,v),sc=sj==='sc'?lt(v):cur.sc;
        if(st!==cur.st||sc!==cur.sc){cur.st=st;cur.sc=sc;build()}
        fill(sj,cur.st,cur.sc);paint()}
      var lab=sel.closest('label');(lab||sel).insertAdjacentElement('beforebegin',seg);seg.insertAdjacentElement('afterend',wall);
      if(lab)lab.style.display='none';
      var soon=sel.querySelectorAll('option[disabled]').length;
      if(soon){var so=document.createElement('div');so.className='soon';so.textContent='مواد أخرى قريباً.';wall.insertAdjacentElement('afterend',so)}
      var hd=document.querySelector('#setup .card .ch b');if(hd&&hd.textContent==='المادة')hd.textContent='المرحلة والمادة';
      var hs=document.querySelector('#setup .card .ch small');if(hs&&/اختر المادة/.test(hs.textContent))hs.textContent='اختر المرحلة ثم المادة، ثم تحدّد الصف في الخطوة التالية.';
      sel.addEventListener('change',sync);Object.keys(SEL).forEach(function(k){gsel(k).addEventListener('change',sync)});
      sync();
      setInterval(sync,800); // مزامنة إن تغيّرت المادة أو الصف برمجياً
    }
    // نقل المتابعة والتلميح خارج الشريط الثابت حتى لا يغطي الحقول
    var cta=document.querySelector('.cta');
    if(cta){var more=document.createElement('div');more.className='cta-more';
      ['backEdit','genHint'].forEach(function(id){var e=document.getElementById(id);if(e)more.appendChild(e)});
      var bd=cta.querySelector('[dir=ltr]');if(bd)more.appendChild(bd);
      var e=document.getElementById('backEdit');if(e){e.style.display=''}
      cta.insertAdjacentElement('afterend',more)}
  });
})();
