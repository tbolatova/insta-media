// Тексты и маска окна: node overlay.js <папка> <папка шрифтов> "строка1|строка2" "призыв"
const {chromium}=require('playwright'),fs=require('fs');
const[,,OUT,F,TITLE,CTA]=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
const ff=['cyrillic','latin'].map(s=>`@font-face{font-family:S;font-weight:700;unicode-range:${s=='latin'?'U+0-2FF,U+2000-206F':'U+400-4FF'};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/source-serif-4-${s}-700-normal.woff2`).toString('base64')})}`).join('');
await p.setContent(`<style>${ff}body{margin:0;font-family:S;font-weight:700;color:#fff;text-align:center;letter-spacing:-.015em}div{position:absolute;left:30px;right:30px;text-shadow:0 2px 14px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.5);white-space:nowrap}
#w{left:110px;right:auto;width:860px;height:570px;top:940px;border-radius:28px;box-shadow:0 18px 60px rgba(0,0,0,.45)}#g{left:0;right:0;top:0;height:1920px;background:linear-gradient(rgba(0,0,0,.35),transparent 24%,transparent 70%,rgba(0,0,0,.62) 81%,rgba(0,0,0,.45))}</style><div id=g></div><div id=w></div><div style="top:250px;font-size:60px;line-height:68px">${TITLE.split('|').join('<br>')}</div><div style="top:1526px;font-size:40px">${CTA}</div>`);
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:OUT+'/text.png',omitBackground:true});
await p.setContent('<body style="margin:0;background:#000"><div style="width:860px;height:570px;border-radius:28px;background:#fff">');
await p.screenshot({path:OUT+'/mask.png',clip:{x:0,y:0,width:860,height:570}});
await b.close()})();
