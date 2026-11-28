import {FIXTURE,sources} from './core.js';
import {runPrivate} from './flow.js';
import {deviceModel} from './device.js';
import {clearReview,renderReview,status} from './review.js';

const $=id=>document.getElementById(id), notes=$('notes');
const generate=$('generate');
let model;
try {model=deviceModel();} catch {}
if(!model){
  generate.disabled=true;
  status('No Firebase project configured. Try the manual worksheet; it does not use AI.');
}
let draftVersion=0;
function changed(){
  draftVersion++;
  clearReview();
  $('count').textContent=notes.value.length+' / 3200';
}
notes.addEventListener('input',changed);
$('use-example').addEventListener('click',()=>{
  notes.value=FIXTURE.join('\n');
  changed();
  status('Fictional notes loaded locally.');
  notes.focus();
});
$('manual').addEventListener('click',()=>{
  try{
    draftVersion++;
    const lines=sources(notes.value);
    renderReview({lines,assignments:lines.map(()=> 'Unsorted'),source:'Manual worksheet · No AI'});
    status('Manual worksheet loaded. Choose categories yourself.');
  }catch(e){clearReview();status(e.message);notes.focus();}
});
generate.addEventListener('click',async()=>{
  if(!model)return;
  const raw=notes.value;
  try{sources(raw);}catch(e){clearReview();status(e.message);notes.focus();return;}
  const version=++draftVersion;
  generate.disabled=true;
  clearReview();
  status('Preparing the on-device model. First setup can take several minutes. Notes will not fall back to cloud.');
  try{
    await model.initializeDeviceModel(fraction=>{
      if(version===draftVersion)status('Preparing on-device model: '+Math.round(fraction*100)+'%.');
    });
    if(version!==draftVersion)return;
    const result=await runPrivate(model,raw);
    if(version!==draftVersion)return;
    renderReview(result);
    status('On-device proposal ready. Review its categories before downloading.');
  }catch{
    if(version===draftVersion)status('No verified on-device proposal was returned. Notes were not sent for cloud inference. Try the manual worksheet.');
  }finally{generate.disabled=false;}
});
$('clear').addEventListener('click',()=>{
  notes.value='';
  changed();
  status('Notes and active review cleared from this page.');
  notes.focus();
});
window.addEventListener('pagehide',()=>{notes.value='';changed();});
