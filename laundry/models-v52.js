// Native details provide keyboard/assistive-technology semantics and a no-JS fallback.
// The name attribute groups each model; this handler also supports older browsers.
document.querySelectorAll('#models .model-accordion').forEach(group=>{
  const questions=[...group.querySelectorAll('.model-question')];
  questions.forEach(question=>question.addEventListener('toggle',()=>{
    if(!question.open)return;
    questions.forEach(other=>{if(other!==question)other.open=false;});
  }));
});
