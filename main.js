// Basic coloring app using inline SVG regions.
// - Click/tap a region to fill with selected color.
// - Undo/Redo stack supports 20 steps.
// - Save exports current SVG rendered to PNG.
// - Accessibility: keyboard shortcuts U (undo), R (redo), S (save).
// Notes: Replace the inline SVG (index.html) with your traced artwork (use unique id for each region).

const DEFAULT_SWATCHES = [
  '#FF6B6B','#FFD93D','#6BCB77','#4D96FF','#9B6BFF','#FF9EC2',
  '#FFB07C','#7EDAD8','#FFD3E2','#C7F9CC','#F6C1FF','#A0A0A0'
];

const svg = document.getElementById('colorSVG');
let selectedColor = DEFAULT_SWATCHES[0];
let undoStack = [];
let redoStack = [];
const MAX_STACK = 50;

function initPalette(){
  const palette = document.getElementById('palette');
  DEFAULT_SWATCHES.forEach((c,i)=>{
    const btn = document.createElement('button');
    btn.style.background = c;
    btn.title = c;
    btn.setAttribute('aria-label','Color '+c);
    btn.addEventListener('click', ()=> {
      selectSwatch(btn,c);
    });
    if(i===0) btn.classList.add('selected');
    palette.appendChild(btn);
  });
  const picker = document.getElementById('colorPicker');
  picker.value = rgbToHex(selectedColor);
  picker.addEventListener('input', (e)=>{
    selectedColor = e.target.value;
    // clear selection highlight
    document.querySelectorAll('#palette button').forEach(b=>b.classList.remove('selected'));
  });
}

function selectSwatch(btn,color){
  selectedColor = color;
  document.querySelectorAll('#palette button').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('colorPicker').value = rgbToHex(color);
}

function rgbToHex(color){
  // color may be hex already
  if(color.startsWith('#')) return color;
  return '#000000';
}

function saveState(){
  // capture fill of each region by id
  const regions = svg.querySelectorAll('[id]');
  const state = {};
  regions.forEach(r=>{
    state[r.id] = r.getAttribute('fill') || '';
  });
  undoStack.push(state);
  if(undoStack.length>MAX_STACK) undoStack.shift();
  // clear redo
  redoStack = [];
}

function applyState(state){
  const regions = svg.querySelectorAll('[id]');
  regions.forEach(r=>{
    if(state[r.id]!==undefined){
      r.setAttribute('fill', state[r.id]);
    }
  });
}

function onRegionClick(e){
  // find nearest region with id
  const target = e.target;
  if(!target || !target.id) return;
  // save before change
  saveState();
  target.setAttribute('fill', selectedColor);
}

function undo(){
  if(undoStack.length===0) return;
  const current = {};
  svg.querySelectorAll('[id]').forEach(r=> current[r.id]=r.getAttribute('fill')||'');
  redoStack.push(current);
  const prev = undoStack.pop();
  applyState(prev);
}

function redo(){
  if(redoStack.length===0) return;
  const current = {};
  svg.querySelectorAll('[id]').forEach(r=> current[r.id]=r.getAttribute('fill')||'');
  undoStack.push(current);
  const next = redoStack.pop();
  applyState(next);
}

function reset(){
  saveState();
  svg.querySelectorAll('[id]').forEach(r=> r.setAttribute('fill',''));
}

function eraser(){
  selectedColor = '#ffffff';
  document.getElementById('colorPicker').value = '#ffffff';
  document.querySelectorAll('#palette button').forEach(b=>b.classList.remove('selected'));
}

function savePNG(){
  // Serialize SVG to image then draw to canvas
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svg);
  const canvas = document.createElement('canvas');
  const size = 1024;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = new Image();
  const blob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  img.onload = function(){
    // white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    URL.revokeObjectURL(url);
    const png = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = png;
    a.download = 'youcolor_result.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  img.onerror = function(e){
    alert('Failed to export image.');
  };
  img.src = url;
}

function setup(){
  initPalette();
  // attach click to each region
  svg.querySelectorAll('[id]').forEach(r=>{
    r.style.cursor = 'pointer';
    r.addEventListener('click', onRegionClick);
  });
  document.getElementById('undoBtn').addEventListener('click', undo);
  document.getElementById('redoBtn').addEventListener('click', redo);
  document.getElementById('resetBtn').addEventListener('click', reset);
  document.getElementById('eraserBtn').addEventListener('click', eraser);
  document.getElementById('saveBtn').addEventListener('click', savePNG);

  // keyboard shortcuts
  window.addEventListener('keydown', (e)=>{
    if(e.key==='u' || e.key==='U') undo();
    if(e.key==='r' || e.key==='R') redo();
    if(e.key==='s' || e.key==='S') { e.preventDefault(); savePNG(); }
  });

  // Save initial state
  const initial = {};
  svg.querySelectorAll('[id]').forEach(r=> initial[r.id] = r.getAttribute('fill')||'');
  undoStack.push(initial);
}

document.addEventListener('DOMContentLoaded', setup);
