import { PDFDocument, degrees } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { WorkerMessageHandler } from 'pdfjs-dist/legacy/build/pdf.worker.mjs';

// Supply PDF.js locally, including on Android where a file URL cannot start a module worker.
globalThis.pdfjsWorker = { WorkerMessageHandler };
const $ = id => document.getElementById(id);
const pad = $('pad'), ink = pad.getContext('2d', {willReadFrequently:true});
const native = window.ReactNativeWebView;
if (native) $('save').textContent = 'Preview PDF';
let original, pdf, number = 1, selected, last, marks = [], busy = false;
const limit = (v, min, max) => Math.max(min, Math.min(max, v));
const message = text => { $('msg').textContent = text; if (text) window.scrollTo(0,0); };
const error = text => { $('inkError').textContent = text; };

function lock(value) {
  busy = value;
  $('bar').inert = $('paper').inert = value;
  $('prev').disabled = value || number <= 1;
  $('next').disabled = value || !pdf || number >= pdf.numPages;
  $('open').disabled = value;
}
$('open').onclick = () => $('pdf').click();
$('pdf').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file || busy) return;
  if (file.size > 20000000) return message('Choose a PDF smaller than 20 MB.');
  message('');
  lock(true);
  $('loading').hidden = false;
  try {
    original = new Uint8Array(await file.arrayBuffer());
    pdf = await getDocument({data:original.slice(), isEvalSupported:false, enableXfa:false,
      maxImageSize:24000000, disableAutoFetch:true}).promise;
    $('filename').textContent = file.name;
    $('start').hidden = true;
    $('work').hidden = false;
    await render(1);
  } catch {
    reset();
    message('Cannot open this PDF. Choose an unlocked, readable document.');
  } finally {
    $('loading').hidden = true;
    lock(false);
  }
};

function reset() {
  pdf?.destroy();
  pdf = original = selected = last = null;
  marks = [];
  number = 1;
  $('page').width = 1;
  $('work').hidden = true;
  $('filename').textContent = '';
  $('start').hidden = false;
  clearPad();
  refresh();
  message('');
}
$('reset').onclick = () => { if (!marks.length || confirm('Close this PDF and discard your edits?')) reset(); };
async function render(n) {
  const page = await pdf.getPage(n);
  const base = page.getViewport({scale:1});
  const viewport = page.getViewport({scale:Math.min(1800/base.width, 2600/base.height, 4)});
  const canvas = document.createElement('canvas');
  canvas.id = 'page';
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  $('page').replaceWith(canvas);
  number = n;
  selected = null;
  $('counter').textContent = 'Page ' + n + ' of ' + pdf.numPages;
  refresh();
  window.scrollTo(0,0);
}
async function changePage(by) {
  if (busy) return;
  lock(true);
  message('');
  try { await render(number + by); }
  catch { message('Could not display that page.'); }
  finally { lock(false); }
}
$('prev').onclick = () => changePage(-1);
$('next').onclick = () => changePage(1);

let photo, contrast;
function clearPad() {
  photo = contrast = null;
  $('cleanup').hidden = true;
  pad.classList.remove('photo');
  ink.clearRect(0,0,pad.width,pad.height);
  error('');
}
// Estimate the paper colour around each pixel. Interpolating tile percentiles
// follows gradual shadows without treating pen strokes as the background.
function estimateInk({data,width,height}) {
  const tile=48, cols=Math.ceil(width/tile), rows=Math.ceil(height/tile);
  const paper=new Float32Array(cols*rows*3);
  const result=new Float32Array(width*height);
  const histogram=new Uint32Array(768);
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
    histogram.fill(0);
    let count=0;
    for(let y=row*tile;y<Math.min(height,(row+1)*tile);y++) {
      for(let x=col*tile;x<Math.min(width,(col+1)*tile);x++) {
        const i=4*(y*width+x);
        if(data[i+3]<220) continue;
        for(let c=0;c<3;c++) histogram[c*256+data[i+c]]++;
        count++;
      }
    }
    for(let c=0;c<3;c++) {
      let shade=255, target=count*.22;
      while(shade>0 && target>histogram[c*256+shade]) target-=histogram[c*256+shade--];
      paper[(row*cols+col)*3+c]=Math.max(112,shade);
    }
  }
  for(let y=0;y<height;y++) {
    const v=limit((y+.5)/tile-.5,0,rows-1), top=Math.floor(v), fy=v-top;
    for(let x=0;x<width;x++) {
      const p=y*width+x;
      if (!data[4*p+3]) continue;
      const u=limit((x+.5)/tile-.5,0,cols-1), left=Math.floor(u), fx=u-left;
      const i=3*(top*cols+left), right=left+1<cols?3:0, down=top+1<rows?3*cols:0;
      for(let c=0;c<3;c++) {
        const a=i+c,b=a+down;
        const bg=(paper[a]*(1-fx)+paper[a+right]*fx)*(1-fy)+(paper[b]*(1-fx)+paper[b+right]*fx)*fy;
        result[p]=Math.max(result[p],1-data[4*p+c]/bg);
      }
    }
  }
  return result;
}
function updatePhoto() {
  if (!photo) return;
  error('');
  const remove=$('removePaper').checked;
  $('strength').disabled=!remove;
  if (!remove) return ink.putImageData(photo,0,0);
  const frame=ink.createImageData(photo.width,photo.height);
  const threshold=.015+Number($('strength').value)*.003;
  for(let p=0;p<contrast.length;p++) {
    const opacity=limit((contrast[p]-threshold)/.30,0,1);
    if (!opacity) continue;
    const i=p*4;
    for(let c=0;c<3;c++) frame.data[i+c]=photo.data[i+c];
    frame.data[i+3]=photo.data[i+3]*opacity;
  }
  ink.putImageData(frame,0,0);
}
$('strength').oninput=updatePhoto;
$('removePaper').onchange=updatePhoto;
$('add').onclick = () => {
  clearPad();
  $('reuse').hidden = !last;
  $('draw').showModal();
};
$('cancel').onclick = () => $('draw').close();
$('clear').onclick = clearPad;
$('import').onclick = () => $('picture').click();
$('picture').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!['image/png','image/jpeg'].includes(file.type) || file.size > 8000000)
    return error('Choose a PNG or JPG up to 8 MB.');
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(pad.width/image.width,pad.height/image.height);
    const w = image.width*scale, h = image.height*scale;
    clearPad();
    ink.drawImage(image,(pad.width-w)/2,(pad.height-h)/2,w,h);
    image.close();
    photo=ink.getImageData(0,0,pad.width,pad.height);
    contrast=estimateInk(photo);
    $('removePaper').checked=true;
    $('strength').value='35';
    $('cleanup').hidden=false;
    pad.classList.add('photo');
    updatePhoto();
  } catch { error('Unable to read this signature image.'); }
};
function point(e) {
  const rect = pad.getBoundingClientRect();
  return [(e.clientX-rect.left)*pad.width/rect.width,(e.clientY-rect.top)*pad.height/rect.height];
}
pad.onpointerdown = e => {
  if (!e.isPrimary || photo) return;
  error('');
  pad.setPointerCapture(e.pointerId);
  ink.strokeStyle = '#132747';
  ink.lineWidth = 7;
  ink.lineCap = ink.lineJoin = 'round';
  ink.beginPath();
  ink.moveTo(...point(e));
};
pad.onpointermove = e => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  ink.lineTo(...point(e));
  ink.stroke();
  ink.beginPath();
  ink.moveTo(...point(e));
};
$('apply').onclick = () => {
  // Crop transparent margins without changing the chosen background treatment.
  const pixels = ink.getImageData(0,0,pad.width,pad.height);
  const data = pixels.data;
  let left=pad.width, right=0, top=pad.height, bottom=0;
  for (let i=0;i<data.length;i+=4) {
    if (data[i+3]<12) continue;
    const x=(i/4)%pad.width, y=Math.floor(i/4/pad.width);
    left=Math.min(left,x); right=Math.max(right,x);
    top=Math.min(top,y); bottom=Math.max(bottom,y);
  }
  if (right<=left || bottom<=top) return error(photo ? 'No ink detected. Lower the strength or turn off background removal.' : 'Draw or import a signature first.');
  const cut = document.createElement('canvas');
  cut.width=right-left+1; cut.height=bottom-top+1;
  cut.getContext('2d').putImageData(pixels,-left,-top);
  last = {src:cut.toDataURL(),aspect:cut.height/cut.width};
  place(last);
};
$('reuse').onclick = () => place(last);
function place(image) {
  $('draw').close();
  const page = $('page');
  const ratio = image.aspect*page.width/page.height;
  const width = Math.min(.30,.45/ratio);
  const rect = page.getBoundingClientRect();
  const center = limit((innerHeight*.55-rect.top)/rect.height,0,1);
  selected = {image,number,ratio,width,x:(1-width)/2,y:center-width*ratio/2};
  marks.push(selected);
  refresh();
}
function position(el,m) {
  const h=m.width*m.ratio;
  m.x=limit(m.x,0,1-m.width);
  m.y=limit(m.y,0,1-h);
  Object.assign(el.style,{left:m.x*100+'%',top:m.y*100+'%',width:m.width*100+'%',height:h*100+'%'});
}
function select(mark) {
  selected = mark;
  $('controls').hidden = !marks.some(m=>m.number===number);
  $('controls').classList.toggle('idle',!mark);
  for (const el of document.querySelectorAll('.mark')) el.classList.toggle('active',el.mark===mark);
  if (!mark) return;
  const max = Math.min(95,95/mark.ratio);
  $('size').max = max;
  $('size').min = Math.min(4,max/4);
  $('size').step = 'any';
  $('size').value = mark.width*100;
}
// Capture both pointers on the mark even when the second finger lands on
// the page outside it. This keeps small signatures easy to enlarge.
const fingers = new Map();
let moving = null;
let resizeStart = null;
let adjusted = false;
function resizeEdge(m, start, pointer, rect) {
  // Keep the opposite edge stationary and expand equally on the other axis.
  const {edge, x, y, width, ratio} = start;
  const horizontal = edge === 'left' || edge === 'right';
  const dx = (pointer.x-start.pointerX)/rect.width;
  const dy = (pointer.y-start.pointerY)/rect.height;
  const delta = horizontal ? dx : dy/ratio;
  const reverse = edge === 'left' || edge === 'top';
  const cx = x+width/2, cy = y+width*ratio/2;
  const available = horizontal
    ? Math.min(reverse ? x+width : 1-x, 2*Math.min(cy,1-cy)/ratio)
    : Math.min((reverse ? y+width*ratio : 1-y)/ratio, 2*Math.min(cx,1-cx));
  const maximum = Math.min(available, +$('size').max/100);
  m.width = limit(width+(reverse ? -delta : delta), Math.min(maximum,+$('size').min/100), maximum);
  m.x = horizontal ? x+(reverse ? width-m.width : 0) : cx-m.width/2;
  m.y = horizontal ? cy-m.width*ratio/2 : y+(reverse ? width-m.width : 0)*ratio;
  $('size').value = m.width*100;
}
function gesture() {
  const [a,b] = fingers.values();
  if (!b) return {x:a.x,y:a.y,distance:0};
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
}
function stopGesture() {
  fingers.clear();
  moving = null;
  resizeStart = null;
  adjusted = false;
  $('paper').style.touchAction = '';
}
$('paper').onpointerdown = e => {
  if (fingers.size >= 2 || e.button !== 0) return;
  if (!moving) {
    moving = e.target.closest('.mark');
    if (!moving) { select(null); return; }
    select(moving.mark);
    const edge = e.target.dataset.edge;
    if (edge) resizeStart = {...moving.mark,edge,pointerX:e.clientX,pointerY:e.clientY};
    $('paper').style.touchAction = 'none';
  } else {
    resizeStart = null; // A second finger switches to pinch.
  }
  e.preventDefault();
  moving.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
$('paper').onpointermove = e => {
  if (!moving || !fingers.has(e.pointerId)) return;
  const before = gesture();
  const previous = fingers.get(e.pointerId);
  if (previous.x!==e.clientX || previous.y!==e.clientY) adjusted=true;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const after = gesture();
  const m = moving.mark;
  const rect = $('page').getBoundingClientRect();
  if (resizeStart) {
    resizeEdge(m,resizeStart,after,rect);
    position(moving,m);
    return;
  }
  if (before.distance > 1 && after.distance > 1) {
    const scale = after.distance / before.distance;
    const width = limit(m.width * scale, +$('size').min/100, +$('size').max/100);
    m.x += (m.width - width) / 2;
    m.y += (m.width - width) * m.ratio / 2;
    m.width = width;
    $('size').value = width * 100;
  }
  m.x += (after.x-before.x)/rect.width;
  m.y += (after.y-before.y)/rect.height;
  position(moving,m);
};
function lift(e) {
  if (fingers.delete(e.pointerId) && !fingers.size) {
    if (adjusted) select(null);
    stopGesture();
  }
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  $('paper').addEventListener(type,lift);
}
window.addEventListener('blur',stopGesture);
function refresh() {
  stopGesture();
  $('paper').querySelectorAll('.mark').forEach(el=>el.remove());
  $('save').disabled = !marks.length;
  $('hint').textContent = marks.length ? 'Drag to move. Pinch or drag a blue dot to resize.' : 'Add a signature, then drag it into place.';
  for (const m of marks.filter(mark=>mark.number===number)) {
    const el = document.createElement('div');
    el.className='mark';
    el.tabIndex=0;
    el.setAttribute('role','button');
    el.setAttribute('aria-label','Signature. Use arrow keys to move.');
    el.mark=m;
    const image = new Image();
    image.src=m.image.src;
    image.alt='';
    el.append(image);
    for (const edge of ['left','right','top','bottom']) {
      const handle = document.createElement('span');
      handle.className = 'edge';
      handle.dataset.edge = edge;
      handle.title = 'Resize from '+edge;
      el.append(handle);
    }
    position(el,m);
    $('paper').append(el);
    el.onfocus=()=>select(m);
    el.onkeydown=e=>{
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      m.x += (Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*.005;
      m.y += (Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*.005;
      position(el,m);
    };
  }
  select(null);
}
$('paper').onclick=e=>{ if(e.target===$('page')) select(null); };
$('size').oninput=e=>{
  if (!selected) return;
  selected.width=Number(e.target.value)/100;
  position(document.querySelector('.mark.active'),selected);
};
$('remove').onclick=()=>{ marks=marks.filter(m=>m!==selected); selected=null; refresh(); };
$('copy').onclick=()=>{ selected={...selected,x:selected.x+.04,y:selected.y+.06}; marks.push(selected); refresh(); };

$('save').onclick=async()=>{
  if (!marks.length || busy) return;
  lock(true);
  message('');
  $('save').textContent='Saving…';
  try {
    const output = await PDFDocument.load(original,{updateMetadata:false});
    const images = new Map();
    for (const m of marks) {
      const source = await pdf.getPage(m.number);
      const view = source.getViewport({scale:1});
      const dest = output.getPage(m.number-1);
      if (!images.has(m.image)) images.set(m.image,await output.embedPng(m.image.src));
      // Map the displayed lower-left corner into cropped, possibly rotated PDF coordinates.
      const [x,y]=view.convertToPdfPoint(m.x*view.width,(m.y+m.width*m.ratio)*view.height);
      dest.drawImage(images.get(m.image),{x,y,width:m.width*view.width/source.userUnit,
        height:m.width*m.ratio*view.height/source.userUnit,rotate:degrees(view.rotation)});
    }
    if (native) {
      native.postMessage(await output.saveAsBase64());
    } else {
      const url=URL.createObjectURL(new Blob([await output.save()],{type:'application/pdf'}));
      const a=document.createElement('a');
      a.href=url;
      a.download=$('filename').textContent.replace(/\.pdf$/i,'')+'-signed.pdf';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    }
  } catch { message('Could not save this PDF. Check that it is unlocked and try again.'); }
  finally { $('save').textContent=native?'Preview PDF':'Save PDF'; lock(false); }
};
