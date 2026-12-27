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
  limit(n){return Math.min(72,Math.max(10,Number(n)||20))}
}
if(typeof module!=='undefined') module.exports=Desk
