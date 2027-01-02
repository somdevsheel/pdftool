// Run with npm run test:sign. Exercise the bundled editor without a real document.
const assert = require('node:assert/strict');
const {PDFDocument,degrees} = require('pdf-lib');
let exported;
const {JSDOM}=require('jsdom'), fs=require('node:fs'), canvas=require('@napi-rs/canvas');
const {window:w}=new JSDOM(fs.readFileSync('signature/index.html','utf8'),{url:'http://localhost:3000/sign-pdf',pretendToBeVisual:true,runScripts:'outside-only'});
Object.assign(w,{DOMMatrix:canvas.DOMMatrix,Path2D:canvas.Path2D,ImageData:canvas.ImageData,structuredClone,TextEncoder,TextDecoder,ReadableStream,TransformStream,Response,Request,fetch,AbortController,Uint8Array,ArrayBuffer,scrollTo:()=>{},ReactNativeWebView:{postMessage:s=>{ exported = Buffer.from(s,'base64'); }}});
w.HTMLDialogElement.prototype.showModal=w.HTMLDialogElement.prototype.close=()=>{};const proto=w.HTMLCanvasElement.prototype;
proto.getContext=function(t){this.c??=canvas.createCanvas(this.width,this.height);return this.c.getContext(t)};
proto.toDataURL=function(){return this.c.toDataURL()};
proto.getBoundingClientRect=function(){return {width:400,height:540,top:0,left:0}};
const $=id=>w.document.getElementById(id);
(async()=>{
w.eval(fs.readFileSync('public/sign-editor/editor.js','utf8'));
const doc=await PDFDocument.create();
for (const angle of [0,90,180,270]) {
  const page=doc.addPage([430,580]);
  page.setCropBox(15,20,400,540);
  page.setRotation(degrees(angle));
}
const file=await doc.save();
await $('pdf').onchange({target:{files:[{name:'test.pdf',size:file.length,arrayBuffer:async()=>file}]}});
console.log($('msg').textContent,$('counter').textContent);
if($('work').hidden)throw Error('No PDF');
for(let n=1;n<=4;n++){
 $('add').onclick();
 $('pad').getContext('2d').fillRect(20,20,180,50);
 $('apply').onclick();
 const paper=$('paper'),mark=paper.querySelector('.mark');
 mark.setPointerCapture=()=>{};
 const pointer=(pointerId,clientX,clientY,target=mark)=>({target,pointerId,clientX,clientY,button:0,preventDefault(){}});
 const near=(v,expected)=>{if(Math.abs(v-expected)>0.0001)throw Error(v+' != '+expected)};
 paper.onpointerdown(pointer(1,150,220));
 paper.onpointerdown(pointer(2,250,220,$('page')));
 paper.onpointermove(pointer(2,300,220));
 near(mark.mark.width,.45);
 paper.onpointermove(pointer(2,200,220));
 near(mark.mark.width,.15);
 paper.onpointermove(pointer(2,250,220));
 near(mark.mark.width,.30);
 const up=new w.Event('pointerup');up.pointerId=2;paper.dispatchEvent(up);
 const left=mark.mark.x;
 paper.onpointermove(pointer(1,170,220));near(mark.mark.x,left+.05);
 paper.onpointermove(pointer(1,150,220));near(mark.mark.x,left);
 const cancel=new w.Event('pointercancel');cancel.pointerId=1;paper.dispatchEvent(cancel);
 paper.onpointermove(pointer(1,350,220));near(mark.mark.x,left);
 console.log('PASS pinch in/out, single drag, cancellation, page',n);
 if(n<4)await $('next').onclick();
}
await $('save').onclick();
assert.ok(exported, $('msg').textContent);
const {getDocument,OPS,Util}=await import('pdfjs-dist/legacy/build/pdf.mjs');
const result=await getDocument({data:new Uint8Array(exported),verbosity:0}).promise;
assert.equal(result.numPages,4);
for(let n=1;n<=4;n++){
 const page=await result.getPage(n);
 assert.equal(page.rotate,(n-1)*90);
 const viewport=page.getViewport({scale:1});
 const {width,height}=viewport;
 // Inspect the exported image matrix in display coordinates independently of the editor.
 const ops=await page.getOperatorList();
 let transform=viewport.transform;
 let painted=false;
 for (const [i,op] of ops.fnArray.entries()) {
   if (op===OPS.transform) transform=Util.transform(transform,ops.argsArray[i]);
   if (op===OPS.paintImageXObject) {
     const [a,b,c,d,x,y]=transform;
     const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1, 'unexpected placement on page '+n);
     close(a,width*.30);
     close(b,0);
     close(c,0);
     close(d,-width*.30*50/180);
     close(x,width*.35);
     close(y+d/2,height*w.innerHeight*.55/540);
     painted=true;
   }
 }
 assert.ok(painted,'missing signature on page '+n);
}
await result.destroy();
console.log('PASS signed PDF placement across four page rotations');
w.close();
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1});
