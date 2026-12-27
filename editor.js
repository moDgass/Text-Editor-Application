'use strict'
const $=id=>document.getElementById(id)
const editor=$('editor')
const key='desk:v2'
let size=20, timer=0, active=0, previous=null, checkpoint=null
const controls=['theme','font','padding','margin','paper','ink','align']
function status(message){$('status').textContent=message}
function counts(){
  const text=editor.innerText
  const {words,lines,chars}=Desk.count(text)
  const label=(n,unit)=>n+' '+unit+(n===1?'':'s')
  $('stats').textContent=[label(words,'word'),label(chars,'character'),label(lines,'line'),Math.ceil(words/220)+' min read'].join('  ·  ')
}
function draw(){
  document.body.dataset.theme=$('theme').value
  $('size').value=size
  editor.style.fontFamily=$('font').value
  editor.style.fontSize=size+'px'
  editor.style.marginBlock=$('margin').value+'px'
  editor.style.padding='min('+$('padding').value+'px, 6vw)'
  editor.style.backgroundColor=$('paper').value
  editor.style.color=$('ink').value
}
function snapshot(){
  return {title:$('title').value,html:editor.innerHTML,size,options:Object.fromEntries(controls.map(k=>[k,$(k).value]))}
}
function persist(){
  clearTimeout(timer)
  const current=snapshot()
  if(checkpoint && JSON.stringify(current)!==JSON.stringify(checkpoint)) previous=checkpoint
  checkpoint=current
  $('restore').disabled=!previous
  try{
    localStorage.setItem(key,JSON.stringify({current,previous}))
    status('Saved in this browser')
  }catch{status('Local save unavailable. Export your text.')}
}
function change(){
  counts()
  status('Editing…')
  clearTimeout(timer)
  timer=setTimeout(persist,1500)
}
// Reconstruct supported rich text without restoring event handlers, URLs or arbitrary CSS.
function clean(node){
  if(node.nodeType===Node.TEXT_NODE) return document.createTextNode(node.textContent)
  const allowed=['B','I','U','STRONG','EM','DIV','BR','P','SPAN']
  const output=allowed.includes(node.tagName)?document.createElement(node.tagName):document.createDocumentFragment()
  if(output.style && node.style){
    const align=node.style.textAlign || node.getAttribute('align')
    if(['left','right','center','justify'].includes(align)) output.style.textAlign=align
    if(node.style.fontWeight==='bold') output.style.fontWeight='bold'
    if(node.style.fontStyle==='italic') output.style.fontStyle='italic'
    if(node.style.textDecoration==='underline') output.style.textDecoration='underline'
  }
  for(const child of node.childNodes) output.append(clean(child))
  return output
}
function load(doc){
  const template=document.createElement('template')
  template.innerHTML=doc.html
  editor.replaceChildren(clean(template.content))
  $('title').value=doc.title
  for(const name of controls) $(name).value=doc.options[name]
  size=Desk.limit(doc.size)
  draw();counts()
}
try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data?.current){load(data.current);previous=data.previous;status('Draft restored')}
}catch{status('Could not recover the saved draft.')}
checkpoint=snapshot()
$('restore').disabled=!previous
draw();counts()
$('restore').onclick=()=>{
  const target=previous
  if(target){load(target);persist()}
}
editor.oninput=change
editor.onpaste=e=>{
  e.preventDefault()
  document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))
}
editor.ondrop=e=>e.preventDefault()
window.addEventListener('pagehide',persist)
$('title').oninput=change
const palettes={Light:['#fffefa','#252e29'],Dark:['#252b33','#f0f4ff'],Sepia:['#fff7e6','#513f2c'],Ocean:['#f0fbff','#143750'],Forest:['#f7fcf0','#234831'],Neon:['#2f2549','#aaefdf']}
for(const id of controls) $(id).oninput=()=>{
  if(id==='theme') [$('paper').value,$('ink').value]=palettes[$('theme').value]
  if(id==='align'){editor.focus();document.execCommand('justify'+$('align').value)}
  draw();change()
}
for(const b of document.querySelectorAll('[data-cmd]')){
  b.onmousedown=e=>e.preventDefault()
  b.onclick=()=>{editor.focus();document.execCommand(b.dataset.cmd);change()}
}
for(const [id,delta] of [['smaller',-2],['larger',2]]){
  $(id).onclick=()=>{size=Desk.limit(size+delta);draw();change()}
}
function fresh(text,title){
  if(editor.innerText.trim() && !confirm('Replace the current draft? A single previous version is kept.')) return
  persist()
  editor.textContent=text
  $('title').value=title
  counts();persist();editor.focus()
}
$('new').onclick=()=>fresh('','')
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file) return
  e.target.value=''
  if(file.size>2*1024*1024){status('Choose a text file under 2 MB.');return}
  try{fresh(await file.text(),file.name.replace(/\.(md|txt)$/i,''))}
  catch{status('Unable to open this file.')}
}
$('save').onclick=()=>{
  persist()
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([editor.innerText],{type:'text/plain;charset=utf-8'}))
  a.download=Desk.name($('title').value)
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('print').onclick=()=>window.print()
$('focus').onclick=()=>{
  const on=document.body.classList.toggle('focused')
  $('focus').textContent=on?'Exit focus':'Focus'
  editor.focus()
}
$('find').onclick=()=>{$('replacePanel').hidden=false;$('term').focus()}
$('close').onclick=()=>{$('replacePanel').hidden=true;editor.focus()}
$('replace').onclick=()=>{
  persist()
  const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT)
  let total=0,node
  while((node=walker.nextNode())){
    const [next,n]=Desk.replace(node.data,$('term').value,$('replacement').value)
    if(n) node.data=next
    total+=n
  }
  counts();persist();status(total+' replacements within text runs')
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    $('replacePanel').hidden=true
    if(document.body.classList.contains('focused')) $('focus').click()
  }
  if((e.ctrlKey||e.metaKey)&&['s','f'].includes(e.key.toLowerCase())){
    e.preventDefault()
    $(e.key.toLowerCase()==='s'?'save':'find').click()
  }
})
function clock(){
  $('time').value=[Math.floor(active/60),active%60].map(n=>String(n).padStart(2,'0')).join(':')
}
setInterval(()=>{if(document.hasFocus()&&document.activeElement===editor){active++;clock()}},1000)
$('reset').onclick=()=>{active=0;clock()}
