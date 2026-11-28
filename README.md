# GroundShift

GroundShift turns short field-maintenance notes into a proposed handoff without letting the model rewrite what the last shift observed. The model can suggest a category and a numbered source line only; the handoff displays the original notes, a human can correct every category, and the review must be confirmed before a local text download. No posting, action, or external handoff happens automatically.

**Status:** The [hosted GroundShift prototype](https://groundshift-demo.web.app/) is live on Firebase Hosting. Its fictional lab returned an actual Gemini cloud fallback after App Check. The private desk passes tests with the Chrome Prompt API mocked; live on-device Gemini Nano output is pending. The repository ships placeholder web configuration, not the deployed project settings. The Devpost entry is not submitted.

## Try it locally

With the included `dist/` folder, use Python 3 to run `python3 -m http.server 4182 --bind 127.0.0.1 --directory dist` from this project directory. On Windows, use `py -m http.server 4182 --bind 127.0.0.1 --directory dist` if needed. Open **http://127.0.0.1:4182/**. No account, npm install, or network is needed for the manual preview. Keep the local server running.

1. Click **Use fictional notes**, then **Manual worksheet**. This is explicitly non-AI.
2. Choose a category beside each numbered line. Review and confirm before downloading the text. Editing a category clears review confirmation. Editing the input invalidates the proposed handoff altogether.
3. Open **Fictional hybrid lab** in the header. The sample is fixed and cannot receive typed notes. Click **Load preset (no AI)** for the no-account preview. If you allow fallback in this default build and click **Try hybrid inference**, the missing configuration message is expected; no model call occurs.

From source only: Node.js 22 or 24, `npm ci`, `npm run build`, and then `npm start`. `npm test` runs local model-boundary tests using the installed SDK enums. With Playwright and Chromium available, `node tests/browser-smoke.cjs` runs browser checks against the local server including a synthetic Firebase application and a mocked (not real) browser Prompt API.

## What can leave the page?

| Path | Input | Inference | Downloads |
| --- | --- | --- | --- |
| Private desk | Locally entered text; no browser autosave or app storage | Uses **ONLY_ON_DEVICE**, or fails closed. The private HTML enforces `connect-src 'none'` and has no reCAPTCHA provider | Reviewed file stays on the user's device |
| Fictional lab | A built-in fictional set of five English notes; no editable note input, URL import, persistence or cross-page messaging | Only after explicit consent, **PREFER_ON_DEVICE** may send the fixed sample to the Firebase AI Logic cloud route. App Check can contact Google here | User can download the reviewed fictional sample |
| Manual worksheet / preset | Original lines only | No AI | Local download after review |

The controls are designed to prevent this app from leaking notes to a cloud inference request. They do not protect from malicious browser extensions, OS capture, a tampered app, or a user choosing to share an exported file. The browser might use network independently to download the Chrome model before it runs. App data is cleared on leaving the private page; downloaded files are not deleted. Output remains an unverified, human-reviewed note categorization, not operational or safety advice.

## Reproduce the runtime validation

Use only synthetic test data, even in an appropriately configured test project.

1. Verify the device meets [Google's hybrid Web setup requirements](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started), including supported desktop Chrome, Prompt API flags if required, sufficient resources, and available Gemini Nano model. Google currently documents Chrome 139+ and the on-device multimodal Prompt API flag. The first download can take several minutes; on-device setup starts on the user button.
2. In a Firebase test project that you own, set up a web app and enable **Firebase AI Logic** for the Gemini Developer API. Check that the chosen model and usage remain within your agreed limits. Don't enable billing to make the demo work. Use the [Firebase AI Logic App Check setup](https://firebase.google.com/docs/ai-logic/app-check) to enforce App Check; the cloud sample uses a configured [reCAPTCHA Enterprise web provider](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider) with a registered authorized site and limited-use tokens. Google also documents a local debug provider; if an owner uses it for testing, keep the generated token private and never include it in the source, screenshots, or demo. This distributed build does not include debug setup or credentials.
3. Copy `src/config.js` to the git-ignored `src/local-config.js`. Replace `firebaseConfig` with the public Firebase Web App config object for your own test project, and `appCheckSiteKey` with the public authorized reCAPTCHA site key. Never embed a service account, direct Gemini secret, login credentials or debug token. Run `npm run build`; it copies the chosen config into `dist/config.js`, so inspect generated files before sharing.
   If you apply [website restrictions to the Firebase Web key](https://docs.cloud.google.com/docs/authentication/api-keys#http-referrers), authorize only the demo origin, not a page path. The fictional lab sends at most its origin as the referrer; the private desk still sends no referrer and blocks all connections. If your host sets a global `Referrer-Policy` header, verify the effective policy on both pages.
4. Verify on real compatible Chrome that **Propose on this device** produces a report marked **Gemini Nano · On-device** using the SDK's [inferenceSource](https://firebase.google.com/docs/ai-logic/hybrid/web/configuration-options#determine-whether-on-device-or-in-cloud-inference-was-used) metadata. Check network traffic for the exact test source. If generation fails, do not relax the private connectivity rules or switch it to cloud.
5. Verify the fictional lab separately on the authorized test domain with no local model available. Review the read-only sample, consent, and check that the cloud result says **Cloud fallback (sample)** and that the request contains only the published fictional lines. Review reCAPTCHA and Firebase policies without removing the sample's allowlist or enabling private-note fallback. No real data belongs in the cloud demo.
6. The [official event rules](https://firebasehybridaihackathon.devpost.com/rules) call for actual SDK execution with Gemini Nano 4 on the Web, App Check, an original public GitHub/GitLab repository with detectable open-source license, setup instructions, and public YouTube video up to three minutes. Hosted demo URL is encouraged, not required. Confirm entrant rights and required terms personally, contribute substantive product or implementation decisions, select the license, and document actual assistance used. Do not describe the stubbed SDK test or manual worksheet as live inference. Deadline **December 1, 2026, 3:30 a.m. IST** (November 30, 2 p.m. PST).
