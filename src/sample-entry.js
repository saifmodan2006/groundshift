import {FIXTURE} from './core.js';
import {runFictionalHybrid} from './flow.js';
import {hybridModel} from './hybrid.js';
import {clearReview,renderReview,status} from './review.js';
const $=id=>document.getElementById(id);
const generate=$('generate'), consent=$('consent');
$('sample-notes').textContent=FIXTURE.map((line,i)=>(i+1)+'. '+line).join('\n\n');
let version=0,running=false;
function options(){generate.disabled=running||!consent.checked;}
consent.addEventListener('change',()=>{
  if(!consent.checked){version++;clearReview();status('Cloud fallback not allowed. No new sample requests will be made.');}
  else status('Only the fictional lines above are eligible for cloud fallback.');
  options();
});
generate.addEventListener('click',async()=>{
  if(!consent.checked||running)return;
  let model;
  try {model=hybridModel();}catch{}
  if(!model){status('No Firebase project and App Check provider configured. No sample was sent.');return;}
  const requestId=++version;
  running=true;
  clearReview();
  options();
  status('Checking the fictional sample. Firebase can use cloud inference if Chrome’s local model is unavailable.');
  try{
    // Call in the user gesture. Do not await model download: this is the
    // fictional fallback demo, and initial unavailability can use Firebase.
    model.initializeDeviceModel().catch(()=>{});
  }catch{}
  try{
    const data=await runFictionalHybrid(model,consent.checked);
    if(requestId!==version)return;
    renderReview(data);
    status('Sample proposal ready. The label above the notes reports the actual SDK route.');
  }catch{if(requestId===version)status('No verified model proposal was returned. Check Firebase AI Logic, App Check, and model availability.');}
  finally{running=false;options();}
});
$('manual').addEventListener('click',()=>{
  version++;
  renderReview({lines:FIXTURE,assignments:['Complete','Follow-up','Observe','Complete','Follow-up'],source:'Fictional preset · No AI'});
  status('Preset categories loaded without a model call.');
});
