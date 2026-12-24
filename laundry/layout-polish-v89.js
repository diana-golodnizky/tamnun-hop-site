// Use measured intrinsic sizes: the enquiry can wrap when fonts or viewport change.
const hero=document.querySelector('.hero-photo');
const form=hero?.querySelector('.hero-enquiry');
const hours=document.querySelector('.footer-hours-group');
const firstRow=hours?.querySelector('.footer-hours>div');
let scheduled=false;
function measure(){
  scheduled=false;
  if(hero&&form){
    const half=form.getBoundingClientRect().height/2;
    if(half>0)hero.style.setProperty('--hero-form-half',`${half.toFixed(3)}px`);
    const link=hero.querySelector('.hero-model-link');
    if(link&&matchMedia('(min-width:901px)').matches){
      const previous=parseFloat(hero.style.getPropertyValue('--hero-copy-lift'))||0;
      const clearance=form.getBoundingClientRect().top-link.getBoundingClientRect().bottom;
      hero.style.setProperty('--hero-copy-lift',`${Math.max(0,previous+24-clearance).toFixed(3)}px`);
    }
  }
  if(hours&&firstRow){const height=firstRow.getBoundingClientRect().height;if(height>0)hours.style.setProperty('--hours-first-row-height',`${height.toFixed(3)}px`);}
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(measure);}
const observer=new ResizeObserver(schedule);
if(form)observer.observe(form);
if(firstRow)observer.observe(firstRow);
window.addEventListener('resize',schedule,{passive:true});
document.fonts.ready.then(schedule);
schedule();
