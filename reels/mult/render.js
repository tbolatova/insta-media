// node render.js            → mult-stili.mp4 (без голоса)
// node render.js 1 5 9      → кадры-превью на этих секундах
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs');
const FPS=30,DUR=42;
(async()=>{
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>{console.error(e.message);process.exit(1)});
  await p.goto('file://'+path.join(__dirname,'styles.html'));
  await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));
  const shot=async t=>{await p.evaluate(async t=>{render(t);await Promise.all([...document.images].map(i=>i.decode()))},t);return p.screenshot({type:'jpeg',quality:92})};
  const stills=process.argv.slice(2).map(Number);
  if(stills.length){for(const t of stills)fs.writeFileSync(`still-${t}.jpg`,await shot(t));}
  else{
    const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','21',path.join(__dirname,'mult-stili.mp4')],{stdio:['pipe','inherit','inherit']});
    for(let i=0;i<DUR*FPS;i++)if(!ff.stdin.write(await shot(i/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
    ff.stdin.end();await new Promise(r=>ff.on('close',r));
  }
  await b.close();
})();
