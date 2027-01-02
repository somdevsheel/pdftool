// Both builds resolve their own pinned dependencies and bundle the same editor.
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const android = process.argv.includes('--android');
const out = path.resolve(android ? 'android/app/build/generated/signAssets/sign' : 'public/sign-editor');
fs.mkdirSync(out,{recursive:true});
const esbuild = require(require.resolve('esbuild',{paths:[root]}));
esbuild.buildSync({
  stdin: {contents: fs.readFileSync(path.join(__dirname,'editor.js'),'utf8'),resolveDir:root},
  outfile: path.join(out,'editor.js'), bundle:true, minify:true, format:'iife',
  target:'chrome100', legalComments:'eof',
});
if (android) fs.copyFileSync(path.join(__dirname,'index.html'),path.join(out,'index.html'));
