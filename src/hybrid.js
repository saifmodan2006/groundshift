import {initializeApp} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider} from 'firebase/app-check';
import {getAI,getGenerativeModel,GoogleAIBackend,InferenceMode} from 'firebase/ai';
import {firebaseConfig, appCheckSiteKey} from './config.js';
let instance;
export function hybridModel(){
  if(!firebaseConfig?.apiKey||!firebaseConfig?.projectId||!firebaseConfig?.appId||!appCheckSiteKey) return null;
  if(!instance){
    const app=initializeApp(firebaseConfig,'groundshift-fictional');
    initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(appCheckSiteKey),isTokenAutoRefreshEnabled:false});
    instance=getGenerativeModel(getAI(app,{backend:new GoogleAIBackend(),useLimitedUseAppCheckTokens:true}),{mode:InferenceMode.PREFER_ON_DEVICE,
      inCloudParams:{model:'gemini-3.5-flash-lite',generationConfig:{maxOutputTokens:512}}});
  }
  return instance;
}
