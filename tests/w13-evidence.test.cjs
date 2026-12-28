const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const u = require('./fixture.cjs').fixture().util;
const source=fs.readFileSync('isolated/evidence.js','utf8');
function check(note, prediction, allowed=true, status='success') {
  let payload;
  const execute = request => {
    payload=request.executionRequests[0];
    return {status:'completed',capabilities:{W13_CAPABILITY:{status,
      response:JSON.stringify({model_output:JSON.stringify(prediction)})}}};
  };
  const inspect=vm.runInNewContext(source+'\ninspectRepair',{
    gs:{hasRole:()=>allowed,getUser:()=>({isMemberOf:()=>allowed})},
    sn_one_extend:{OneExtendUtil:{execute}}
  });
  return {result:inspect(u,note),payload};
}
test('isolated skill sends only redacted sentences and validates evidence',()=>{
  const {result,payload}=check('Email a@example.org. Coolant pump seized.',{index:1,status:'confirmed'});
  assert.equal(result.code,'CP-417');
  assert.deepEqual(JSON.parse(payload.payload.sentences),['Email [email]','Coolant pump seized.']);
  assert.equal(payload.meta.skillConfigId,'W13_SKILL_CONFIG');
});
test('isolated skill rejects unavailable, unauthorized and unsupported evidence',()=>{
  const p={index:0,status:'confirmed'};
  assert.equal(check('Pump seized.',p,false).payload,undefined);
  assert.equal(check('x'.repeat(1001),p).payload,undefined);
  assert.equal(check('Pump seized.',p,true,'error').result.status,'manual');
  assert.equal(check('No pump seizure.',p).result.status,'manual');
  assert.equal(check('Pump seized.',{...p,extra:'unexpected'}).result.status,'manual');
});
test('dealer clauses use consistent indexes and original quote offsets',()=>{
  const note='HV battery over-temperature warning during DC fast charge; DTC P0C73; impeller seized.';
  const {result,payload}=check(note,{index:2,status:'confirmed'});
  assert.equal(JSON.parse(payload.payload.sentences).length,3);
  assert.equal(result.code,'CP-417');
  assert.equal(note.slice(result.start,result.end),'impeller seized.');
});
