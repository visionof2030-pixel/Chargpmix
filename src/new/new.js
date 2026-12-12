/* exam-New: تحسينات واجهة فقط — لا تغيّر منطق التطبيق */
(function(){
  var LOGO='/*@@LOGO@@*/';
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    // الشعار
    var br=document.querySelector('.appbar .brand');
    if(br){br.innerHTML='<img alt="محك — الاختبارات" src="'+LOGO+'">'}
    document.querySelectorAll('.auth-h .stamp').forEach(function(s){var i=document.createElement('img');i.src=LOGO;i.alt='محك';i.style.height='44px';s.replaceWith(i)});
    // عنوان الصفحة
    var h=document.querySelector('#setup .intro h1');
    if(h){h.innerHTML='ابنِ اختبارك<u>.</u>'}
    var p=document.querySelector('#setup .intro p');
    if(p){p.innerHTML='طوبةً فوق طوبة: المادة، ثم الصف، ثم الوحدات. نعدّ الاختبار <b>وفق جدول المواصفات</b> المعتمد.'}
    // أسماء المراحل في الشريط
    ['st1','st2','st3'].forEach(function(id){var e=document.getElementById(id);if(e){var t=e.querySelector('span:not(:first-child)')||e.lastElementChild;e.setAttribute('data-t',t?t.textContent:'')}});
    // جدار المواد
    var sel=document.getElementById('subjSel');
    if(sel){
      var wall=document.createElement('div');wall.id='brickWall';
      var opts=[].filter.call(sel.options,function(o){return !o.disabled});
      var layout=[[0,1],[2,3]];
      function paint(){[].forEach.call(wall.querySelectorAll('button'),function(b){b.classList.toggle('sel',b.dataset.v===sel.value)})}
      layout.forEach(function(row,ri){
        var r=document.createElement('div');r.className='r'+(ri%2?' off':'');
        row.forEach(function(oi,ci){var o=opts[oi];if(!o)return;
          var b=document.createElement('button');b.type='button';b.dataset.v=o.value;b.textContent=o.textContent;
          if((ri+ci)%2===0)b.className='w';
          b.onclick=function(){sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));paint()};
          r.appendChild(b)});
        wall.appendChild(r)});
      var lab=sel.closest('label');(lab||sel).insertAdjacentElement('beforebegin',wall);
      if(lab)lab.style.display='none';
      var soon=sel.querySelectorAll('option[disabled]').length;
      if(soon){var s=document.createElement('div');s.className='soon';s.textContent='مواد أخرى قريباً: الدراسات الإسلامية والاجتماعية وغيرها.';wall.insertAdjacentElement('afterend',s)}
      sel.addEventListener('change',paint);paint();
      setInterval(paint,800); // مزامنة إن تغيّرت المادة برمجياً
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
