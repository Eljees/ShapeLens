const test = require('node:test')
const assert = require('node:assert/strict')
const compare = require('./engine')
const {spawnSync} = require('node:child_process')
for (const [name,a,b,expected] of [
  ['ignore values',{x:2},{x:4},[]],
  ['nested removal',{x:[{id:1}]},{x:[{}]},['Breaking']],
  ['nullable',1,null,['Breaking']],
  ['empty array',[],[1],['Review']],
  ['reordering',[1,'a'],['b',2],[]],
  ['union narrowing',[1,false],[1],['Review']],
  ['union widening',[1],[1,false],['Breaking']],
  ['new field',{}, {x:1},['Added']],
  ['prototype key', JSON.parse('{"__proto__":1}'),{},['Breaking']]
]) test(name,()=>assert.deepEqual(compare(a,b).map(c=>c.risk),expected))
test('quoted paths',()=>assert.equal(compare({}, {'a.b':1})[0].path,'$["a.b"]'))
test('depth limit',()=>assert.throws(()=>compare(JSON.parse('['.repeat(151)+'0'+']'.repeat(151)),[])))
test('CLI exit codes',()=>{
  const run = file=>spawnSync(process.execPath,['cli.js','examples/v1.json',file]).status
  assert.equal(run('examples/v1.json'),0)
  assert.equal(run('examples/v2.json'),1)
  assert.equal(run('cli.js'),2)
})
