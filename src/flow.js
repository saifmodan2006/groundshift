import {InferenceSource} from 'firebase/ai';
import {FIXTURE,promptFor,sources,validatedAssignment} from './core.js';
export async function runPrivate(model,raw){
  if(!model) throw Error('This build has no on-device Firebase configuration. Use the manual worksheet instead.');
  const lines=sources(raw);
  const result=await model.generateContent(promptFor(lines));
  if(result.response?.inferenceSource!==InferenceSource.ON_DEVICE) throw Error('Local model execution could not be verified. Nothing was loaded.');
  return {lines,assignments:validatedAssignment(result.response.text(),lines.length),source:'Gemini Nano · On-device'};
}
// This API has no text parameter. Only the readonly built-in sample can reach
// Firebase's prefer-device model, regardless of the contents of the private page.
export async function runFictionalHybrid(model, consent){
  if(consent!==true) throw Error('Allow this fictional sample to use cloud fallback first.');
  if(!model) throw Error('The Firebase demo is not configured. No model call was made.');
  const result=await model.generateContent(promptFor(FIXTURE));
  const origin=result.response?.inferenceSource;
  if(![InferenceSource.ON_DEVICE,InferenceSource.IN_CLOUD].includes(origin)) throw Error('The SDK did not identify the inference route. No proposal was loaded.');
  return {lines:[...FIXTURE],assignments:validatedAssignment(result.response.text(),FIXTURE.length),
    source:origin===InferenceSource.ON_DEVICE?'Gemini Nano · On-device (sample)':'Firebase AI Logic · Cloud fallback (sample)'};
}
