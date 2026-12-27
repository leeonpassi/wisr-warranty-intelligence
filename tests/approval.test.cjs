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

test('native approval rechecks frozen aggregate, amount, supplier and current evidence',()=>{
  const {util,db,Record}=fixture();
  const id=util.detectPattern('HV Battery Coolant Pump','CP-417').pattern_sys_id;
  util._member=()=>true;
  const preview=util.previewApproval(id);
  util.createRecoveryRequests(id,preview.token);
  const request=new Record('u_wisr_recovery');
  request.get(db.u_wisr_recovery[0].sys_id);
  assert.ok(util.currentProposal(request));
  request.u_recoverable=1;
  assert.equal(util.currentProposal(request),false);
  request.get(db.u_wisr_recovery[0].sys_id);
  request.u_supplier='unknown';
  assert.equal(util.currentProposal(request),false);
  request.get(db.u_wisr_recovery[0].sys_id);
  db.u_wisr_claim.find(c=>c.u_pattern===id).u_failure_code='new';
  assert.equal(util.currentProposal(request),false);
});

test('assigned manager only, then native decision and supplier case follow the same revision',()=>{
  const {util,db,Record,run}=fixture();
  const id=util.detectPattern('HV Battery Coolant Pump','CP-417').pattern_sys_id;
  util._member=()=>true;
  const preview=util.previewApproval(id);
  util.createRecoveryRequests(id,preview.token);
  const k=db.u_wisr_recovery.find(r=>r.u_recoverable===30000);
  const request=new Record('u_wisr_recovery');
  request.get(k.sys_id);
  run('src/business-rules/WISR_Request_warranty_manager_approval.js',{current:request,previous:null});
  util._canApprove=()=>true;
  util.recoveryDetail=()=>({success:true});
  const approval=db.sysapproval_approver[0];
  approval.approver='other';
  assert.equal(util.decideRecovery(k.sys_id,'approved').success,false);
  approval.approver='fixture';
  const stored=db.u_wisr_recovery.find(r=>r.sys_id===k.sys_id);
  stored.sys_created_by='fixture';
  assert.equal(util.decideRecovery(k.sys_id,'approved').success,false);
  stored.sys_created_by='analyst';
  assert.equal(util.decideRecovery(k.sys_id,'approved').success,true);
  const a=new Record('sysapproval_approver');
  a.get(approval.sys_id);
  const current=new Proxy(a,{get:(o,key)=>{
    if(key==='approver') return {getDisplayValue:()=> 'Manager'};
    if(key==='comments') return {nil:()=>true};
    return o[key];
  }});
  const WISRUtil=function(){return util};
  run('src/business-rules/WISR_Recovery_approval_decision.js',{current,previous:null,WISRUtil});
  request.get(k.sys_id);
  assert.equal(request.u_stage,'approved');
  run('src/business-rules/WISR_Create_supplier_case_on_approval.js',{current:request,previous:null,WISRUtil});
  assert.equal(Number(db.u_wisr_supplier_case[0].u_amount_claimed),30000);
  assert.equal(util.decideRecovery(k.sys_id,'approved').success,false);
});
