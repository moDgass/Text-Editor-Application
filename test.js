const test=require('node:test')
const assert=require('node:assert/strict')
const tools=require('./tools')
const server=require('./app')

test('counts whitespace and Unicode code points',()=>{
  assert.deepEqual(tools.count('🎧 a\nb'),{words:3,chars:5,lines:2})
  assert.equal(tools.count('  ').words,0)
})
test('literal replacement and empty search',()=>{
  assert.deepEqual(tools.replace('a+b a+b','a+b','$&'),['$& $&',2])
  assert.deepEqual(tools.replace('x','','new'),['x',0])
})
test('safe export and size bounds',()=>{
  assert.equal(tools.name('/a:b'),'ab.txt')
  assert.equal(tools.limit(0-30),10)
  assert.equal(tools.limit(88),72)
})
test('serve the complete application and keep project files private',async t=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const base='http://127.0.0.1:'+server.address().port
  const html=await (await fetch(base)).text()
  for(const file of ['editor.js','style.css','tools.js']){
    assert.ok(html.includes('"'+file+'"'))
    assert.equal((await fetch(base+'/'+file)).status,200)
  }
  assert.equal((await fetch(base+'/package.json')).status,404)
  assert.equal((await fetch(base+'/.git/config')).status,404)
})

test('versioned rich drafts round trip and malformed options fail closed',()=>{
  const doc={title:'Page',html:'<b>One</b>',size:20,options:{
    theme:'Light',font:'Georgia',ink:'#123456',paper:'#FFFefa',padding:'10',margin:'30',align:'Left'}}
  assert.deepEqual(tools.unpack(tools.backup(doc)),doc)
  for(const bad of [{size:100},{html:42},{options:{...doc.options,font:'invalid'}},
    {options:{...doc.options,padding:'-1'}}]){
    assert.throws(()=>tools.unpack(tools.backup({...doc,...bad})))
  }
  assert.throws(()=>tools.unpack('{}'))
})
test('a stale tab may save only when the stored value already matches',()=>{
  assert.equal(tools.conflict(null,'other','mine'),true)
  assert.equal(tools.conflict('old',null,'mine'),true)
  assert.equal(tools.conflict('old','new','new'),false)
  assert.equal(tools.conflict('old','old','new'),false)
})
