const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./fixture.cjs');

test('actor-bound confirmation expires, detects drift, creates only once',()=>{
  const {util,session,db}=fixture();
  const id=util.detectPattern('HV Battery Coolant Pump','CP-417').pattern_sys_id;
  assert.equal(util.previewApproval(id).success,false);
  util._member=()=>true;
  for (const change of [{actor:'other'},{expires:0}]) {
    const {token}=util.previewApproval(id);
    const key='wisr_confirmation';
    session.set(key,JSON.stringify({...JSON.parse(session.get(key)),...change}));
    assert.equal(util.createRecoveryRequests(id,token).success,false);
  }
  const old=util.previewApproval(id);
  db.u_wisr_contract[0].u_recovery_rate=79;
  assert.match(util.createRecoveryRequests(id,old.token).error,/changed/);
  const {token}=util.previewApproval(id);
  assert.equal(util.createRecoveryRequests(id,token).recovery_requests.length,2);
  assert.equal(util.createRecoveryRequests(id,token).success,false);
  assert.equal(db.u_wisr_recovery.length,2);
  assert.equal(util.createSupplierCase(db.u_wisr_recovery[0].sys_id).success,false);
});
