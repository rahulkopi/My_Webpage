const $ = selector => document.querySelector(selector);
const menu = $('.menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('nav').classList.toggle('show'));
$('nav').onclick = () => { if ($('nav').classList.contains('show')) menu.click(); };

const dialog = $('dialog');
dialog.setAttribute('aria-labelledby','title');
$('.close').onclick = () => dialog.close();
dialog.onclick = event => {
  const r = dialog.getBoundingClientRect();
  if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
};
function show(title, description, contact = false) {
  $('#title').textContent = title;
  $('#description').textContent = description;
  $('#next').hidden = contact;
  $('form').hidden = !contact;
  if (!dialog.open) dialog.showModal();
  if(contact) $('input').focus();
}
document.querySelectorAll('.contact,#next').forEach(button => button.onclick = () =>
  show('Book a discovery call','Tell us a little about your project. We’ll reply by email to arrange a time.',true));
$('form').onsubmit = event => {
  event.preventDefault();
  const body = $('textarea').value + '\n\n' + $('input').value;
  location.href = 'mailto:hello@strata.example?subject=Discovery%20call&body=' + encodeURIComponent(body);
};
const descriptions = [
  'We map your workflows, estimate the value and effort of each idea, and review data access and risks. You leave with a ranked list of projects and a plan for testing the first one.',
  'For example, a support assistant can search your internal documentation and draft answers with links to the sources. We test it against past questions and integrate it with your help desk.',
  'For example, an invoice workflow can extract payment details, match purchase orders and flag discrepancies. Your finance team reviews exceptions before anything reaches the accounting system.'
];
document.querySelectorAll('[data-service]').forEach((button,index)=>{
  button.onclick = () => show(button.querySelector('strong').textContent,descriptions[index]);
  let shapes = '';
  for(let i=0;i<10;i++) shapes += [
    '<path transform="translate(0 '+i*3.6+')" d="M36 4 66 19 36 34 6 19Z"/>',
    '<ellipse cx="36" cy="36" rx="15" ry="31" transform="rotate('+i*18+' 36 36)"/>',
    '<rect x="5" y="5" width="37" height="37" rx="9" transform="translate('+i*2.7+' '+i*2.7+')"/>'
  ][index];
  button.querySelector('.art').innerHTML = shapes;
});

// Project a rippling torus with a twisted elliptical cross section.
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const {sin,cos,PI} = Math;
const ring = Array.from({length:540},(_,i)=>i*2*PI/540);
const tube = Array.from({length:118},(_,i)=>[cos(i*PI/59),sin(i*PI/59)]);
let seed=872;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const dust = Array.from({length:1900},()=>[random()*PI*2,random(),random()]);
function draw(t){
  const scale = canvas.width/800;
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  ctx.clearRect(-405,-350,810,700);
  ctx.translate(0,43);
  ctx.scale(.92,.92);
  ctx.rotate(-.53);
  ctx.fillStyle='rgba(23,88,255,.34)';
  for(const [a,r,s] of dust){
    const d=225+170*r;
    ctx.fillRect(d*cos(a+.04*t),.78*d*sin(a+.04*t),s*2,s*2);
  }
  for(const u of ring){
    const c=cos(u),s=sin(u),twist=1.5*u+.28*sin(t*.8)+.6;
    const a=cos(twist),b=sin(twist);
    const R=221+29*cos(3*u+t*.3);
    const bend=78*sin(2*u+.5+.32*sin(t));
    for(const [v,w] of tube){
      const r=R+130*v*a-72*w*b;
      const z=130*v*b+72*w*a+bend;
      const x=r*c, y=r*s*.69+z*.724, depth=z*.69-r*s*.724;
      const size=1.55+depth*.0026;
      ctx.fillStyle=depth>45?'#073ef5cc':depth>-80?'#145bff9e':'#448aff75';
      ctx.fillRect(x,y,size,size);
    }
  }
}
const motion = $('#motion');
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer,t=0;
function animate(){
  clearInterval(timer);
  motion.classList.toggle('paused',paused);
  motion.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if(!paused) timer=setInterval(()=>{
    if(!document.hidden && canvas.getBoundingClientRect().bottom>0)draw(t+=.05);
  },50);
}
motion.onclick=()=>{paused=!paused;animate()};
new ResizeObserver(()=>{
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=canvas.clientWidth*ratio;
  canvas.height=canvas.clientHeight*ratio;
  draw(t);
}).observe(canvas);
animate();

