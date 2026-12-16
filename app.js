const $=id=>document.getElementById(id);
let installPrompt; window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}});window.addEventListener('appinstalled',()=>{$('install').hidden=true});
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('status').textContent='Offline lesson cache ready.'}).catch(()=>{$('status').textContent='Offline setup unavailable. Try again online.'})}else $('status').textContent='Open through HTTPS or localhost to enable offline mode.';
const checks=[...document.querySelectorAll('#checks input')];checks.forEach(c=>c.addEventListener('change',()=>{$('checkStatus').textContent=`${checks.filter(c=>c.checked).length} of 3 ready`}));
const slider=$('fadeControl');
const decks=[...document.querySelectorAll('#practice audio')];
let mixing=false,generation=0;
function levels(){
  const b=Number(slider.value)/100;
  $('fadeValue').textContent=`A: ${100-slider.value}% · B: ${slider.value}%`;
  if(mixing){decks[0].volume=1-b;decks[1].volume=b;}
}
slider.addEventListener('input',levels);
function stop(){
  generation++;mixing=false;
  decks.forEach(deck=>{deck.pause();deck.loop=false;deck.volume=1;try{deck.currentTime=0}catch{}});
  $('mixStatus').textContent='Stopped.';
}
$('stopMix').addEventListener('click',stop);
$('playMix').addEventListener('click',async()=>{
  stop();const token=generation;mixing=true;
  decks.forEach(deck=>{deck.loop=true;});levels();
  try{
    // Start both media elements within the same click, without fetching local files.
    await Promise.all(decks.map(deck=>deck.play()));
    if(token===generation)$('mixStatus').textContent='Both loops playing. Move the crossfader.';
  }catch(error){
    if(token!==generation)return;
    stop();$('mixStatus').textContent='Audio could not start. Try again.';console.error(error);
  }
});
$('quiz').addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.target);const answers=['a','b','a'];const score=answers.filter((v,i)=>data.get(`q${i+1}`)===v).length;$('result').textContent=`Score: ${score}/3. ${score===3?'Great job!':'Review: BPM means beats per minute; cue previews privately; transition gradually.'}`});$('quiz').addEventListener('reset',()=>{$('result').textContent=''});
$('demoVideo').addEventListener('loadedmetadata',()=>{$('videoNote').hidden=true});$('demoVideo').addEventListener('error',()=>{$('videoNote').textContent='Instructional video not available yet. Add tutorial.mp4 to the assets folder.'});
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>{const menu=$('menu');if(menu.classList.contains('show'))bootstrap.Collapse.getOrCreateInstance(menu).hide()}));
