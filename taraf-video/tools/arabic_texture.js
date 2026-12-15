const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:2560,height:1440}});
  const font=fs.readFileSync('/home/user/Chargpmix/taraf-video/node_modules/@fontsource/aref-ruqaa/files/aref-ruqaa-arabic-700-normal.woff2').toString('base64');
  const words=["لغتي العربية","هويتي وفخري","لغة الضاد","لغة القرآن","أبجد هوز حطي","كلمن سعفص","قرشت ثخذ","ضظغ"];
  let rows=''; 
  for(let r=0;r<20;r++){ let line=''; for(let k=0;k<16;k++){ line+=words[(r*3+k)%words.length]+'  '; } rows+=`<div class="row" style="margin-left:${(r%2)*-120}px">${line}</div>`; }
  const html=`<html><style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font})}
  body{margin:0;background:transparent}
  .row{font-family:A;font-size:76px;line-height:84px;white-space:nowrap;direction:rtl;width:2560px;overflow:hidden;
   background:linear-gradient(180deg,#fffbe0 0%,#ffd86b 48%,#d9981e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
   filter:drop-shadow(0 0 5px rgba(255,210,110,.9))}</style><body>${rows}</body></html>`;
  await p.setContent(html); await p.waitForTimeout(600);
  await p.screenshot({path:'/tmp/tex/tex.png',omitBackground:true,clip:{x:0,y:0,width:2560,height:1440}});
  await b.close();
})();
