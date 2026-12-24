const form=document.querySelector('#hero-lead-form');
form.addEventListener('submit',event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 const data=new FormData(form),name=String(data.get('name')||'').trim(),phone=String(data.get('phone')||'').trim();
 form.elements.name.setCustomValidity(name.length<2?'נא להזין שם מלא':'');
 form.elements.phone.setCustomValidity(phone.replace(/\D/g,'').length<9?'נא להזין מספר טלפון תקין':'');
 if(!form.reportValidity())return;
 const message=`שלום תמנון הופ, אשמח לייעוץ ולפרטים על פתרונות לפרויקט שלי.\nשם: ${name}\nטלפון: ${phone}`;
 const url='https://wa.me/972548006030?text='+encodeURIComponent(message);
 const status=document.querySelector('#hero-form-status');
 const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.textContent='לפתיחת השיחה';
 status.replaceChildren(document.createTextNode('הפנייה מוכנה. להשלמת השליחה לחצו על שליחה ב־WhatsApp. '),link);
 window.open(url,'_blank','noopener,noreferrer');
});
for(const name of ['name','phone'])form.elements[name].addEventListener('input',()=>form.elements[name].setCustomValidity(''));
