// node render.js            → mult-pasport-stilya.mp4 (с озвучкой из voice.mp3)
// node render.js 1 5 9      → кадры-превью на этих секундах
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
const FPS=30,DUR=41.5;
(async()=>{
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('file://'+path.join(__dirname,'scene.html'));
  await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));
  const shot=async t=>{await p.evaluate(t=>render(t),t);return p.screenshot({type:'jpeg',quality:92})};
  const stills=process.argv.slice(2).map(Number);
  if(stills.length){for(const t of stills)require('fs').writeFileSync(`still-${t}.jpg`,await shot(t));}
  else{
    const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-i',path.join(__dirname,'voice.mp3'),'-af','apad','-c:a','aac','-b:a','160k','-shortest','-c:v','libx264','-pix_fmt','yuv420p','-crf','20',path.join(__dirname,'mult-pasport-stilya.mp4')],{stdio:['pipe','inherit','inherit']});
    for(let i=0;i<DUR*FPS;i++)if(!ff.stdin.write(await shot(i/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
    ff.stdin.end();await new Promise(r=>ff.on('close',r));
  }
  await b.close();
})();
