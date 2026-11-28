import {build} from 'esbuild';
import {copyFile,mkdir,access} from 'node:fs/promises';
const configFile=await access('src/local-config.js').then(()=> 'local-config.js').catch(()=> 'config.js');
await mkdir('dist',{recursive:true});
await Promise.all(['index.html','sample.html','styles.css','icon.svg'].map(f=>copyFile('src/'+f,'dist/'+f)));
await copyFile('src/'+configFile,'dist/config.js');
await build({
  entryPoints:{private:'src/private-entry.js',sample:'src/sample-entry.js'},bundle:true,minify:true,
  format:'esm',outdir:'dist',platform:'browser',target:'es2022',external:['./config.js'],logLevel:'info',
});
