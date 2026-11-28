import {initializeApp} from 'firebase/app';
import {getAI,getGenerativeModel,GoogleAIBackend,InferenceMode} from 'firebase/ai';
import {firebaseConfig} from './config.js';
export function deviceModel(){
  if(!firebaseConfig?.apiKey||!firebaseConfig?.projectId||!firebaseConfig?.appId) return null;
  const app=initializeApp(firebaseConfig,'groundshift-private');
  return getGenerativeModel(getAI(app,{backend:new GoogleAIBackend()}),{mode:InferenceMode.ONLY_ON_DEVICE});
}
