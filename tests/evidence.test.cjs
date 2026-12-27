const {fixture}=require('./fixture.cjs');
const assert=require('node:assert/strict');
const test=require('node:test');
test('manual fallback, offsets and strict evidence contract',()=>{
  const {util}=fixture();
  assert.equal(util.inspectNote('Impeller seized').status,'manual');
  const note='🔧. Impeller seized';
  const evidence=util._evidence(note,{status:'confirmed',index:1});
  assert.equal(evidence.code,'CP-417');
  assert.equal([...note].slice(evidence.start,evidence.end).join(''),evidence.quote);
  for (const output of [null,{status:'confirmed',index:9},{status:'confirmed',index:1,amount:900},
    {status:'confirmed',index:'1'},{status:'confirmed',index:0}])
    assert.equal(util._evidence(note,output).code,null);
  for(const text of ['No impeller seizure','Pump seizure pending','Seized door lock','Pump may be seized'])
    assert.equal(util._evidence(text,{index:0,status:'confirmed'}).code,null);
});
