const form = document.querySelector('#contact-form');
const choices = [...form.querySelectorAll('[name="audience"]')];
const groups = [...form.querySelectorAll('[data-audience-fields]')];
const status = form.querySelector('#form-status');
const message = form.elements.message;
function clearStatus() {
  // Keep the response area stable when edits invalidate a prepared message.
  // Removing its height during a radio click can move the page between down/up.
  if (status.textContent) status.style.minHeight = `${status.getBoundingClientRect().height}px`;
  status.replaceChildren();
}
const prompts = {
  private: 'מה תרצו לשדרג בבית או במרפסת?',
  architect: 'ספרו על התכנון, החומרים והפתרונות שתרצו לשלב',
  contractor: 'ספרו על דרישות הביצוע ולוחות הזמנים',
  developer: 'ספרו על הפרויקט והפתרונות הדרושים למעטפת הבניין'
};

function updateAudience() {
  const selected = choices.find(choice => choice.checked).dataset.audience;
  groups.forEach(group => {
    const active = group.dataset.audienceFields === selected;
    group.hidden = !active;
    group.querySelectorAll('input, select').forEach(field => { field.disabled = !active; });
  });
  message.placeholder = prompts[selected];
  clearStatus();
}
choices.forEach(choice => choice.addEventListener('change', updateAudience));
form.addEventListener('reset', () => requestAnimationFrame(updateAudience));
window.addEventListener('pageshow', updateAudience);
updateAudience();

// Floating mobile shortcuts should not cover fields or the form's own action.
const formVisibility = new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('contact-form-visible', entry.isIntersecting);
});
formVisibility.observe(form);

for (const name of ['name', 'phone']) {
  form.elements[name].addEventListener('input', event => event.target.setCustomValidity(''));
}
form.addEventListener('input', clearStatus);
form.addEventListener('change', clearStatus);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  if (name.length < 2) {
    form.elements.name.setCustomValidity('נא להזין שם מלא');
    form.elements.name.reportValidity();
    return;
  }
  const phone = String(data.get('phone')).trim();
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    form.elements.phone.setCustomValidity('נא להזין מספר טלפון תקין הכולל 9 עד 15 ספרות');
    form.elements.phone.reportValidity();
    return;
  }
  const lines = [
    `שלום תמנון הופ, אשמח לשוחח על ${data.get('subject')}.`,
    `סוג הפונה: ${data.get('audience')}`,
    `שם: ${name}`,
    `טלפון: ${phone}`
  ];
  if (data.get('email')) lines.push(`אימייל: ${String(data.get('email')).trim()}`);
  groups.filter(group => !group.hidden).forEach(group => {
    group.querySelectorAll('input, select').forEach(field => {
      const value = String(data.get(field.name) || '').trim();
      if (value) lines.push(`${field.dataset.messageLabel}: ${value}`);
    });
  });
  if (String(data.get('message')).trim()) lines.push(`פרטי הפרויקט: ${String(data.get('message')).trim()}`);
  const url = 'https://wa.me/972548006030?text=' + encodeURIComponent(lines.join('\n'));
  status.replaceChildren(document.createTextNode('ההודעה מוכנה. יש לשלוח אותה בחלון WhatsApp שנפתח. '));
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'לפתיחת השיחה';
  status.append(link);
  window.open(url, '_blank', 'noopener,noreferrer');
});
