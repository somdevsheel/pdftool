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
$('add').onclick();
const sample=canvas.createCanvas(1200,470);
const ctx=sample.getContext('2d');
const paperTone=ctx.createLinearGradient(0,0,1200,0);
paperTone.addColorStop(0,'#ffffff');
paperTone.addColorStop(.45,'#efe9da');
paperTone.addColorStop(1,'#a89f97');
ctx.fillStyle=paperTone;
ctx.fillRect(0,0,1200,470);
ctx.fillStyle='#143585';
ctx.fillRect(140,225,900,8);
ctx.fillStyle='#151515';
ctx.fillRect(180,277,820,6);
ctx.fillStyle='#b9b5ae';
ctx.fillRect(310,180,120,3);
sample.close=()=>{};
w.createImageBitmap=async()=>sample;
await $('picture').onchange({target:{files:[{type:'image/jpeg',size:30000}]}});
assert.equal($('cleanup').hidden,false);
const pixelAt=(x,y)=>$('pad').getContext('2d').getImageData(x,y,1,1).data;
for(const x of [15,500,1160]) assert.equal(pixelAt(x,90)[3],0);
assert.equal(pixelAt(900,228)[3],255);
assert.equal(pixelAt(300,279)[3],255);
assert.ok(pixelAt(600,228)[2]>pixelAt(600,228)[0]);
const alpha=pixelAt(360,181)[3];
$('strength').value=100;
$('strength').oninput();
assert.ok(pixelAt(360,181)[3]<alpha);
$('removePaper').checked=false;
$('removePaper').onchange();
assert.equal(pixelAt(1160,90)[3],255);
$('clear').onclick();
assert.equal($('cleanup').hidden,true);
console.log('PASS shaded paper, black and blue ink, strength and original toggle');
for(let n=1;n<=4;n++){
 $('add').onclick();
 $('pad').getContext('2d').fillRect(20,20,180,50);
 $('apply').onclick();
 const paper=$('paper'),mark=paper.querySelector('.mark');
 assert.ok(!mark.classList.contains('active'));
 mark.setPointerCapture=()=>{};
 const pointer=(pointerId,clientX,clientY,target=mark)=>({target,pointerId,clientX,clientY,button:0,preventDefault(){}});
 const near=(v,expected)=>{if(Math.abs(v-expected)>0.0001)throw Error(v+' != '+expected)};
 const m=mark.mark, original={...m};
 for(const [edge,dx,dy] of [['left',-10,0],['right',10,0],['top',0,-5],['bottom',0,5]]){
   paper.onpointerdown(pointer(4,150,220));
   const tap=new w.Event('pointerup');tap.pointerId=4;paper.dispatchEvent(tap);
   assert.ok(mark.classList.contains('active'));
   const handle=mark.querySelector('[data-edge='+edge+']');
   paper.onpointerdown(pointer(5,150,220,handle));
   paper.onpointermove(pointer(5,150+dx,220+dy));
   assert.ok(m.width>original.width);
   near(Number($('size').value),m.width*100);
   near(m.ratio,original.ratio);
   if(dx) near(m.x+(dx<0?m.width:0),original.x+(dx<0?original.width:0));
   if(dy) near(m.y+(dy<0?m.width*m.ratio:0),original.y+(dy<0?original.width*m.ratio:0));
   paper.onpointermove(pointer(5,150+dx*500,220+dy*500));
   assert.ok(m.x>=0 && m.y>=0 && m.x+m.width<=1.00001 && m.y+m.width*m.ratio<=1.00001);
   paper.onpointermove(pointer(5,150-dx*500,220-dy*500));
   near(m.width,.04);
   paper.onpointermove(pointer(5,150,220));
   near(m.x,original.x);near(m.y,original.y);near(m.width,original.width);
   const end=new w.Event('pointerup');end.pointerId=5;paper.dispatchEvent(end);
   assert.ok(!mark.classList.contains('active'));
 }
 console.log('PASS four edges, anchored resize and page bounds, page',n);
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
