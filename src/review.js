import {CATEGORIES,handoffText} from './core.js';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{
  const n=document.createElement(tag);
  if(text) n.textContent=text;
  if(cls) n.className=cls;
  return n;
};
let rendered=null;
export function status(text){$('status').textContent=text;}
export function clearReview(){
  rendered=null;
  $('output').hidden=true;
  $('rows').replaceChildren();
  $('approved').checked=false;
  $('export').disabled=true;
}
export function renderReview(data){
  clearReview();
  const {lines,assignments,source}=data;
  rendered={lines:[...lines],assignments:[...assignments],source};
  $('source').textContent=source;
  $('rows').replaceChildren(...lines.map((text,i)=>{
    const line=el('li',null,'row');
    const note=el('div',null,'line');
    const select=el('select');
    select.setAttribute('aria-label','Category for line '+(i+1));
    CATEGORIES.forEach(category=>{const opt=el('option',category);opt.value=category;select.append(opt);});
    select.value=assignments[i];
    select.addEventListener('change',()=>{
      rendered.assignments[i]=select.value;
      $('approved').checked=false;
      $('export').disabled=true;
      status('Category changed. Review again before downloading.');
    });
    note.append(el('span','L'+String(i+1).padStart(2,'0'),'num'),el('p',text));
    line.append(note,select);
    return line;
  }));
  $('output').hidden=false;
  $('output-heading').focus();
}
$('approved').addEventListener('change',()=>{
  $('export').disabled=!rendered||!$('approved').checked;
});
$('export').addEventListener('click',()=>{
  if(!rendered||!$('approved').checked) return;
  const blob=new Blob([handoffText(rendered.lines,rendered.assignments,rendered.source)],{type:'text/plain;charset=utf-8'});
  const href=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=href;
  a.download='groundshift-reviewed-handoff.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(href),10000);
  status('Handoff downloaded to this device. Nothing was posted or sent.');
});
