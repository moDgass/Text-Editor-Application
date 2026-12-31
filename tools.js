'use strict'
const Desk = {
  count(text){
    const words = text.trim().split(/\s+/u).filter(Boolean).length
    return {words,chars:[...text].length,lines:text.split(/\r\n?|\n/).length}
  },
  name(text){
    return (text.replace(/[<>:"/\\|?*\x00-\x1f]/g,'').trim().slice(0,80)||'Untitled')+'.txt'
  },
  replace(text,term,replacement){
    if(!term) return [text,0]
    const parts=text.split(term)
    return [parts.join(replacement),parts.length-1]
  },
  backup(doc){
    return JSON.stringify({format:'desk-v1',document:doc})
  },
  unpack(text){
    const {format,document:doc}=JSON.parse(text)
    const o=doc?.options
    const validRange=(n,a,b)=>typeof n==='string' && /^\d+$/.test(n) && +n>=a && +n<=b
    const color=x=>typeof x==='string' && /^#[0-9a-f]{6}$/i.test(x)
    if(format!=='desk-v1'||typeof doc?.html!=='string'||typeof doc.title!=='string'||
       doc.title.length>80||!Number.isFinite(doc.size)||doc.size<10||doc.size>72||
       !o||!['Left','Right','Center','Full'].includes(o.align)||
       !['Light','Dark','Sepia','Ocean','Forest','Neon'].includes(o.theme)||
       !['Georgia','Arial','Verdana','Times New Roman','Courier New','Trebuchet MS'].includes(o.font)||
       !color(o.ink)||!color(o.paper)||!validRange(o.margin,0,140)||!validRange(o.padding,8,90)){
      throw Error('Invalid Desk backup')
    }
    return doc
  },
  conflict(lastRead, stored, candidate){
    return stored!==lastRead && stored!==candidate
  },
  limit(n){return Math.min(72,Math.max(10,Number(n)||20))}
}
if(typeof module!=='undefined') module.exports=Desk
