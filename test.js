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
