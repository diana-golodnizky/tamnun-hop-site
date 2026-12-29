// Text entrances of the story, in the home page's own motion: the opening title
// letter by letter, headings word by word, copy line by line. Each chapter's words
// enter once per visit; on the way back they simply stand in place.
import {rioMotion} from '../rio-motion.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const beats=[...document.querySelectorAll('.beat')].map(root=>({root,parts:[],splits:[],tweens:[]}));
const ready=()=>dispatchEvent(new Event('words-ready'));

// One gradient runs across the whole line, also when every word moves on its own.
function light(line,pieces){
 const place=node=>{let x=0,y=0;for(;node;node=node.offsetParent){x+=node.offsetLeft;y+=node.offsetTop}return[x,y]};
 const [left,top]=place(line);
 for(const piece of pieces){
  const [x,y]=place(piece);
  piece.style.setProperty('--gw',`${line.offsetWidth}px`);piece.style.setProperty('--gh',`${line.offsetHeight}px`);
  piece.style.setProperty('--gx0',`${left-x}px`);piece.style.setProperty('--gy0',`${top-y}px`);
 }
}
function letters(line){
 const text=line.textContent,words=text.trim().split(/\s+/);
 line.replaceChildren(...words.flatMap((word,index)=>{
  const box=document.createElement('span');box.className='glyph-word';
  box.append(...[...word].map(letter=>{const mask=document.createElement('span'),glyph=document.createElement('span');mask.className='glyph';glyph.textContent=letter;mask.append(glyph);return mask}));
  return index?[' ',box]:[box];
 }));
 return {revert(){line.textContent=text}};
}
function prepare(beat){
 const {root}=beat,shift=root.style.transform;
 // Lines are measured flat, not on the wall in perspective.
 root.style.transform='none';
 for(const heading of root.querySelectorAll('h1,h2')){
  const lines=[...heading.querySelectorAll('.l>span')];
  if(heading.matches('h1'))for(const line of lines){
   beat.splits.push(letters(line));
   [...line.querySelectorAll('.glyph-word')].forEach((word,index)=>beat.parts.push([[...word.querySelectorAll('.glyph>span')],{xPercent:125,duration:1.5,ease:'expo.out',stagger:.125,delay:index*.1}]));
  }else{
   for(const line of lines)beat.splits.push(SplitText.create(line,{type:'words',mask:'words',wordsClass:'rio-word',aria:'none'}));
   beat.parts.push([[...heading.querySelectorAll('.rio-word')],rioMotion.words]);
  }
  for(const line of lines){line.classList.add('is-split');beat.splits.push({revert(){line.classList.remove('is-split')}});light(line,line.querySelectorAll('.rio-word,.glyph>span'))}
 }
 for(const copy of root.querySelectorAll('p:not(.acts)')){
  const split=SplitText.create(copy,{type:'lines',mask:'lines',linesClass:'rio-line',aria:'none'});
  beat.splits.push(split);beat.parts.push([split.lines,rioMotion.lines]);
 }
 const list=root.querySelectorAll('li .l>span');if(list.length)beat.parts.push([[...list],rioMotion.lines]);
 const facts=root.querySelectorAll('dl>div');if(facts.length)beat.parts.push([[...facts],{...rioMotion.rise,stagger:.125}]);
 const logos=root.querySelectorAll('.partner-box img');if(logos.length)beat.parts.push([[...logos],{...rioMotion.fade,stagger:.05,delay:.2}]);
 const actions=root.querySelectorAll('.acts>*');if(actions.length)beat.parts.push([[...actions],{...rioMotion.rise,delay:.35,stagger:.125,clearProps:'transform,opacity'}]);
 root.style.transform=shift;
}
function clear(beat){
 beat.tweens.forEach(tween=>tween.progress(1).kill());beat.splits.reverse().forEach(split=>split.revert());
 beat.tweens=[];beat.splits=[];beat.parts=[];
}
function play(beat){
 if(beat.played)return;
 beat.played=true;
 beat.tweens=beat.parts.map(([targets,motion])=>gsap.from(targets,{...motion}));
}
async function start(){
 if(reduce.matches)return ready();
 if(document.readyState!=='complete'&&!(window.gsap&&window.SplitText))await new Promise(done=>addEventListener('DOMContentLoaded',done,{once:true}));
 await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1500))]);
 const {gsap,SplitText}=window;if(!gsap||!SplitText)return ready();
 gsap.registerPlugin(SplitText);
 for(const beat of beats){
  prepare(beat);
  beat.root.addEventListener('beat',event=>{if(event.detail)play(beat)});
  if(beat.root.classList.contains('on'))play(beat);
 }
 let width=innerWidth,height=innerHeight,timer;
 addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{
  // A phone's address bar changes the height a little on every scroll.
  if(innerWidth===width&&Math.abs(innerHeight-height)<140)return;
  width=innerWidth;height=innerHeight;for(const beat of beats){clear(beat);prepare(beat)}
 },180)});
 ready();
}
start().catch(error=>{console.warn(error);beats.forEach(clear);ready()});
