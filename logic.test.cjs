const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const api = {Error, crypto:require('node:crypto').webcrypto}
vm.runInNewContext(fs.readFileSync('logic.js','utf8'),api)
const {start,vote,report} = api
const sample = require('./example.json')
const one = {models:['alpha','beta'],cases:[{prompt:'secret',answers:['red','blue']}]}
test('demo matches supplied file', () => {
  const html=fs.readFileSync('index.html','utf8')
  assert.deepEqual(JSON.parse(html.split('id="demo" type="application/json">')[1].split('</script>')[0]),sample)
  assert.equal(start(sample).rows.length,5)
})
for(const left of [0,1]) for(const pick of ['left','right','tie','skip']){
  test('left model '+left+' with '+pick, () => {
    const run=start(one,()=>left)
    vote(run,pick)
    const r=report(run)
    const expected=pick==='left'?left:pick==='right'?1-left:pick
    assert.equal(r.cases[0].decision,expected)
    assert.equal(r.wins[0],Number(expected===0))
    assert.equal(r.wins[1],Number(expected===1))
    assert.equal(r.ties,Number(pick==='tie'))
    assert.equal(r.skipped,Number(pick==='skip'))
    assert.doesNotMatch(JSON.stringify(r),/secret|red"|blue"/)
  })
}
test('counts survive undo and different assignments', () => {
  let i=0
  const run=start(sample,()=>i++%2)
  vote(run,'right')
  run.votes.pop()
  for(const v of ['left','right','skip','tie','right']) vote(run,v)
  assert.equal(report(run).wins.join(','),'2,1')
  assert.throws(()=>vote(run,'left'))
})
test('reject invalid votes and early reveal', () => {
  const run=start(one)
  assert.throws(()=>vote(run,'bad'))
  assert.throws(()=>report(run))
})
test('reject ambiguous and oversized inputs', () => {
  for(const bad of [null,{}, {...one,models:['x',' x']},{...one,cases:[]},
    {...one,cases:Array(501).fill(one.cases[0])},{...one,cases:[{prompt:'q',answers:['','a']}]},
    {...one,cases:[{prompt:'q',answers:['x'.repeat(30001),'a']}]}]) assert.throws(()=>start(bad))
})
